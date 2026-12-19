import { intakeInput, intakeSchema, reviewIntake } from "./intake.ts";
import express from "express";
import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { z } from "zod";
import { lines, report } from "./engine.ts";
const app = express(),
  env = process.env,
  port = Number(env.PORT || 4173);
const origin = new URL(env.PUBLIC_URL || "http://localhost:" + port).origin;
const db = new DatabaseSync(env.DB_PATH || "tokenlane.db");
db.exec(
  "PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS reports(id TEXT PRIMARY KEY,data TEXT); CREATE TABLE IF NOT EXISTS leads(id TEXT,email TEXT,details TEXT); CREATE TABLE IF NOT EXISTS usage(key TEXT PRIMARY KEY,n INTEGER)",
);
if (env.PROXY_HOPS) app.set("trust proxy", Number(env.PROXY_HOPS));
app.use(express.json({ limit: "16kb" }));
app.use(express.static("public", { index: false }));
function reserve(key: string, max: number) {
  return !!db
    .prepare(
      "INSERT INTO usage VALUES (?,1) ON CONFLICT(key) DO UPDATE SET n=n+1 WHERE n<? RETURNING n",
    )
    .get(key, max);
}
app.post("/api/:action", async (req, res) => {
  const a = req.params.action;
  const fail = (msg: string, status = 400) =>
    res.status(status).json({ error: msg });
  if (
    !reserve(
      [a, req.ip, Math.floor(Date.now() / 3600000)].join("/"),
      a === "reports" ? 60 : 6,
    )
  )
    return fail("Hourly limit reached. Try again later.", 429);
  if (a === "reports") {
    const parsed = lines.safeParse(req.body);
    if (!parsed.success) return fail("Check all values and try again.");
    const id = randomUUID();
    db.prepare("INSERT INTO reports VALUES (?,?)").run(
      id,
      JSON.stringify(parsed.data),
    );
    return res.json({ id });
  }
  if (a === "intake") {
    const input = z.string().trim().min(3).max(1200).safeParse(req.body?.text);
    if (!input.success) return fail("Enter 3 to 1,200 characters.");
    if (!env.OPENAI_API_KEY)
      return fail("AI intake is off. Enter your numbers below.");
    if (!reserve(new Date().toISOString().slice(0, 10), 500))
      return fail("Daily AI budget reached. Use manual entry.", 429);
    try {
      const result = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + env.OPENAI_API_KEY,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          model: "gpt-6-luna",
          store: false,
          instructions: readFileSync("prompt.txt", "utf8"),
          input: intakeInput(input.data),
          max_output_tokens: 1800,
          text: {
            format: {
              type: "json_schema",
              name: "workloads",
              strict: true,
              schema: intakeSchema(input.data),
            },
          },
        }),
      });
      const data = await result.json();
      if (!result.ok || data.status !== "completed") throw Error();
      return res.json(
        reviewIntake(
          input.data,
          JSON.parse(
            data.output.find((x: { type: string }) => x.type === "message")
              .content[0].text,
          ),
        ),
      );
    } catch {
      return fail(
        "AI could not read this reliably. Please use manual entry.",
        503,
      );
    }
  }
  if (a !== "lead") return fail("Unknown operation");
  const field = z.string().max(80).optional();
  const lead = z
    .strictObject({
      email: z.email().max(254),
      id: z.uuid(),
      company: field,
      role: field,
      band: field,
      alerts: z.boolean(),
      call: z.boolean(),
    })
    .safeParse(req.body);
  if (!lead.success) return fail("Check your email and report.");
  const { id, email, ...details } = lead.data;
  if (!lookup(id)) return fail("Report unavailable.");
  db.prepare("INSERT INTO leads VALUES (?,?,?)").run(
    id,
    email,
    JSON.stringify(details),
  );
  let sent = false;
  if (env.RESEND_API_KEY && env.EMAIL_FROM && env.PUBLIC_URL) {
    try {
      sent = (
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          signal: AbortSignal.timeout(8000),
          headers: {
            Authorization: "Bearer " + env.RESEND_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: env.EMAIL_FROM,
            to: [email],
            subject: "Your Tokenlane report",
            text: "View your estimate at " + origin + "/r/" + id,
          }),
        })
      ).ok;
    } catch {}
  }
  return res.json({ sent });
});
function lookup(id: string) {
  const row = db.prepare("SELECT data FROM reports WHERE id=?").get(id);
  return row ? lines.parse(JSON.parse(String(row.data))) : null;
}
app.get("/api/reports/:id", (req, res) => res.json(lookup(req.params.id)));
app.get("/card/:id", async (req, res) => {
  const ls = lookup(req.params.id);
  if (!ls) return res.sendStatus(404);
  const amount = Math.round(report(ls).saved * 12).toLocaleString("en-US");
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="100%" height="100%" fill="#172537"/><g font-family="sans-serif" fill="white" x="70"><text x="70" y="115" font-size="48">Tokenlane / Meterline</text><text x="70" y="365" font-size="100" fill="#ff9368">$' +
    amount +
    '</text><text x="70" y="470" font-size="52">potential annual LLM savings</text></g></svg>';
  res.type("png").send(await sharp(Buffer.from(svg)).png().toBuffer());
});
const html = readFileSync("public/index.html", "utf8");
app.get("/", (_, res) => res.send(html));
app.get("/r/:id", (req, res) => {
  const ls = lookup(req.params.id);
  if (!ls) return res.sendStatus(404);
  const title =
    "$" +
    (report(ls).saved * 12).toFixed(2) +
    " potential annual savings | Tokenlane";
  const img = origin + "/card/" + req.params.id;
  res.send(
    html.replace(
      "</head>",
      `<meta property="og:type" content="website"><meta property="og:url" content="${origin}/r/${req.params.id}"><meta property="og:title" content="${title}"><meta property="og:image" content="${img}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:image" content="${img}"></head>`,
    ),
  );
});
export const server = app.listen(port, () => console.log(origin));
