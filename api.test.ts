import { test } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
test("isolated HTTP workflow, provider failures and rate limit", async (t) => {
  Object.assign(process.env, {
    PORT: "0",
    DB_PATH: ":memory:",
    OPENAI_API_KEY: "test",
    RESEND_API_KEY: "test",
    EMAIL_FROM: "test@example.org",
    PUBLIC_URL: "http://localhost",
  });
  const { server } = await import("./server.ts");
  t.after(() => server.close());
  if (!server.listening) await new Promise((r) => server.once("listening", r));
  const url = "http://localhost:" + (server.address() as AddressInfo).port;
  const send = globalThis.fetch;
  const post = (path: string, data: unknown) =>
    send(url + "/api/" + path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    });
  const l = {
    model: "GPT-6 Luna",
    task: "Chat",
    quality: "Good enough is fine",
    input: 1000,
    output: 500,
    requests: 100,
    prefix: 0,
    batch: 50,
  };
  let valid = true,
    mail = "";
  t.mock.method(
    globalThis,
    "fetch",
    async (path: string, options: RequestInit) => {
      if (path.includes("resend")) {
        mail = String(options.body);
        return Response.json({ id: "ok" });
      }
      return Response.json({
        status: "completed",
        output: [
          {
            type: "message",
            content: [
              {
                text: valid
                  ? JSON.stringify({ lines: [{ ...l, inferred: ["prefix"] }] })
                  : "{}",
              },
            ],
          },
        ],
      });
    },
  );
  assert.equal((await post("intake", { text: "100 chats" })).status, 200);
  valid = false;
  assert.equal((await post("intake", { text: "100 chats" })).status, 503);
  const { id } = await (await post("reports", [l])).json();
  assert.ok(id);
  const lead = {
    email: "tester@example.org",
    company: "PRIVATE",
    alerts: false,
    call: false,
    id,
  };
  assert.equal((await (await post("lead", lead)).json()).sent, true);
  assert.ok(mail.includes("/r/" + id));
  assert.deepEqual(await (await send(url + "/api/reports/" + id)).json(), [l]);
  for (let j = 0; j < 5; j++) await post("lead", {});
  assert.equal((await post("lead", lead)).status, 429);
});
