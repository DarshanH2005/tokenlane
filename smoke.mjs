import assert from "node:assert/strict";
import sharp from "sharp";
const base = process.argv[2];
if (!base) throw Error("Provide the deployed origin");
async function request(path, body, expected = 200) {
  const res = await fetch(
    base + path,
    body
      ? {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  if (res.status !== expected)
    throw Error(
      path + " " + res.status + " " + (await res.text()).slice(0, 120),
    );
  return res;
}
const sample = [
  {
    model: "GPT-6.2 Sol",
    task: "Chat",
    quality: "Good enough is fine",
    requests: 100000,
    input: 2400,
    output: 500,
    batch: 10,
    prefix: 30,
  },
];
assert.match(await (await request("/")).text(), /Tokenlane/);
await request(
  "/api/reports",
  [{ ...sample[0], email: "private@example.invalid" }],
  400,
);
const { id } = await (await request("/api/reports", sample)).json();
console.log("Saved", id);
assert.deepEqual(await (await request("/api/reports/" + id)).json(), sample);
const html = await (await request("/r/" + id)).text();
assert.ok(html.includes(base + "/card/" + id));
const img = Buffer.from(await (await request("/card/" + id)).arrayBuffer());
const info = await sharp(img).metadata();
assert.equal(info.width, 600);
assert.equal(info.format, "png");
console.log("Public report and social preview passed");
if (process.argv.includes("--test-lead")) {
  const result = await (
    await request("/api/lead", {
      id,
      email: "smoke@example.invalid",
      company: "TEST ONLY",
      alerts: false,
      call: false,
    })
  ).json();
  assert.equal(result.sent, false);
  assert.deepEqual(await (await request("/api/reports/" + id)).json(), sample);
  console.log("Private contact test passed");
}
if (process.argv.includes("--ai"))
  console.log(
    await (
      await request("/api/intake", {
        text: "We run 40k support chats each month on GPT-6.2 Sol, 2000 input tokens and 500 output tokens per request.",
      })
    ).json(),
  );
