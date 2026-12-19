import test from "node:test";
import assert from "node:assert/strict";
import { sendReport } from "./email.ts";
const settings = {
  BREVO_API_KEY: "mock-key",
  EMAIL_FROM: "sender@example.org",
};
const id = crypto.randomUUID();
const to = "visitor@example.org";
test("Brevo receives a fixed report link and a single recipient", async (t) => {
  let request: any;
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    request = {
      redirect: init.redirect,
      url,
      body: JSON.parse(String(init.body)),
      headers: init.headers,
    };
    return Response.json({ messageId: "accepted" });
  });
  assert.equal(await sendReport(settings, id, to, async () => true), true);
  assert.equal(request.redirect, "manual");
  assert.equal(request.url, "https://api.brevo.com/v3/smtp/email");
  assert.deepEqual(request.body.to, [{ email: to }]);
  assert.ok(
    request.body.textContent.includes("/r/" + id) &&
      request.body.htmlContent.includes("/r/" + id),
  );
  assert.ok(!JSON.stringify(request.body).includes("mock-key"));
});
test("disabled mail and exhausted quotas skip dispatch", async (t) => {
  const mock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ messageId: "accepted" }),
  );
  assert.equal(await sendReport({}, id, to, async () => true), false);
  for (const limit of [3, 90])
    assert.equal(
      await sendReport(settings, id, to, async (_, n) => n !== limit),
      false,
    );
  assert.equal(mock.mock.callCount(), 0);
});
test("provider rejection cannot appear as queued", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 403 }),
  );
  assert.equal(await sendReport(settings, id, to, async () => true), false);
});
