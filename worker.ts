import type { D1Database } from "@cloudflare/workers-types";
import { z } from "zod";
import { lines, intake, report } from "./engine.ts";
import { card } from "./card.ts";
import prompt from "./prompt.txt";
interface Env {
  DB: D1Database;
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  AI: {
    run: (name: string, inputs: unknown) => Promise<{ response: unknown }>;
  };
  RESEND_API_KEY?: string;
  EMAIL_FROM?: string;
}
const field = z.string().max(80).optional();
const contact = z.strictObject({
  id: z.uuid(),
  email: z.email().max(254),
  company: field,
  role: field,
  band: field,
  call: z.boolean(),
  alerts: z.boolean(),
});
const fail = (error: string, status = 400) =>
  Response.json({ error }, { status });
async function serve(req: Request, env: Env) {
  const { pathname, origin } = new URL(req.url);
  const sql = (s: string, ...params: unknown[]) =>
    env.DB.prepare(s).bind(...params);
  if (req.method === "POST") {
    if (!["/api/lead", "/api/reports", "/api/intake"].includes(pathname))
      return fail("Unknown action", 404);
    if (
      !req.headers.get("content-type")?.startsWith("application/json") ||
      Number(req.headers.get("content-length") ?? Infinity) > 16384
    )
      return fail("Use JSON under 16 KB.", 413);
    const now = Math.floor(Date.now() / 1000);
    const reserve = (key: string, max: number, expires: number) =>
      sql(
        "INSERT INTO usage VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET n=n+1 WHERE n<? RETURNING n",
        key,
        expires,
        max,
      ).first();
    const hash = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(req.headers.get("cf-connecting-ip") || "local"),
    );
    const hour = Math.floor(now / 3600);
    if (
      !(await reserve(
        pathname + "/" + hour + "/" + new Uint32Array(hash).join("-"),
        pathname === "/api/reports" ? 60 : 6,
        (hour + 1) * 3600,
      ))
    )
      return fail("Hourly limit reached. Try again later.", 429);
    const body = await req.json().catch(() => null);
    if (pathname === "/api/reports") {
      const data = lines.safeParse(body);
      if (!data.success) return fail("Check all workload values.");
      const id = crypto.randomUUID();
      await env.DB.batch([
        sql(
          "INSERT INTO reports(id,data) VALUES (?,?)",
          id,
          JSON.stringify(data.data),
        ),
        sql(
          "DELETE FROM usage WHERE key IN (SELECT key FROM usage WHERE expires<? LIMIT 25)",
          now,
        ),
      ]);
      return Response.json({ id });
    }
    if (pathname === "/api/intake") {
      const input = z
        .strictObject({ text: z.string().trim().min(3).max(1200) })
        .safeParse(body);
      if (!input.success) return fail("Enter 3 to 1,200 characters.");
      const day = Math.floor(now / 86400);
      if (!(await reserve("ai/" + day, 20, (day + 1) * 86400)))
        return fail("Daily AI limit reached. Enter your numbers below.", 429);
      let timeout: ReturnType<typeof setTimeout> | undefined;
      try {
        const schema = z.toJSONSchema(intake);
        const result = await Promise.race([
          env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
            messages: [
              {
                role: "system",
                content:
                  prompt +
                  " Return JSON matching this schema: " +
                  JSON.stringify(schema),
              },
              { role: "user", content: input.data.text },
            ],
            max_tokens: 1600,
            temperature: 0,
            response_format: { type: "json_schema", json_schema: schema },
          }),
          new Promise<never>((_, reject) => {
            timeout = setTimeout(() => reject(Error()), 15000);
          }),
        ]);
        return Response.json(
          intake.parse(
            typeof result.response === "string"
              ? JSON.parse(result.response)
              : result.response,
          ),
        );
      } catch {
        return fail(
          "AI could not read this reliably. Please use manual entry.",
          503,
        );
      } finally {
        clearTimeout(timeout);
      }
    }
    const lead = contact.safeParse(body);
    if (!lead.success) return fail("Check your email and report.");
    const { id, email, ...details } = lead.data;
    if (!(await sql("SELECT id FROM reports WHERE id=?", id).first()))
      return fail("Report unavailable.", 404);
    await sql(
      "INSERT INTO leads(id,email,details) VALUES (?,?,?)",
      id,
      email,
      JSON.stringify(details),
    ).run();
    let sent = false;
    if (env.RESEND_API_KEY && env.EMAIL_FROM) {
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
    return Response.json({ sent });
  }
  const match = pathname.match(/^\/(api\/reports|r|card)\/([0-9a-f-]{36})$/);
  if (!match || !z.uuid().safeParse(match[2]).success)
    return fail("Report unavailable.", 404);
  const [, route, id] = match;
  const row = await sql("SELECT data FROM reports WHERE id=?", id).first<{
    data: string;
  }>();
  if (!row) return fail("Report unavailable.", 404);
  const ls = lines.parse(JSON.parse(row.data));
  if (route === "api/reports") return Response.json(ls);
  const annual = report(ls).saved * 12;
  if (route === "card") return card(annual);
  const html = await (await env.ASSETS.fetch(new Request(origin + "/"))).text();
  const title =
    "$" + annual.toFixed(2) + " potential annual savings | Tokenlane";
  const img = origin + "/card/" + id;
  return new Response(
    html.replace(
      "</head>",
      `<meta name="robots" content="noindex"><meta property="og:type" content="website"><meta property="og:url" content="${origin}/r/${id}"><meta property="og:title" content="${title}"><meta property="og:image" content="${img}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:image" content="${img}"></head>`,
    ),
    {
      headers: {
        "content-type": "text/html;charset=utf-8",
        "referrer-policy": "no-referrer",
      },
    },
  );
}
export default {
  async fetch(req: Request, env: Env) {
    try {
      return await serve(req, env);
    } catch {
      return fail("Service temporarily unavailable.", 503);
    }
  },
};
