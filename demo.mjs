import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
const size = { width: 1360, height: 960 };
const p = await b.newPage({
  viewport: size,
  recordVideo: { dir: "records", size },
});
p.setDefaultTimeout(20000);
p.on("pageerror", console.error);
await p.goto(
  process.env.DEMO_URL || "https://tokenlane.tokenlane.workers.dev/",
);
await p.waitForSelector("#add");
await p.evaluate(() => document.fonts.ready);
const shot = (name) =>
  p.screenshot({ path: "docs/" + name + ".png", fullPage: true });
await shot("entry");
await p.waitForTimeout(1600);
await p.click("#ai");
await p.fill(
  "textarea",
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.",
);
await p.waitForTimeout(1500);
await p.click("#parse");
await p.waitForSelector('[data-i="1"][data-k="model"]');
assert.deepEqual(
  await p
    .locator("[data-k=requests]")
    .evaluateAll((xs) => xs.map((x) => x.value)),
  ["40000", "200000"],
);
assert.deepEqual(
  await p.locator("[data-k=batch]").evaluateAll((xs) => xs.map((x) => x.value)),
  ["0", "100"],
);
assert.equal(await p.locator("label:has([data-k=model]) em").count(), 2);
await shot("review");
await p.waitForTimeout(1400);
await p.locator("[data-k=model]").first().selectOption("GPT-6.3 Astra");
await p.locator("[data-k=input]").first().fill("12000");
await p.locator("[data-k=prefix]").first().fill("60");
await p.waitForTimeout(1300);
await p.locator("[data-k=pilot]").last().check();
await p.reload();
await p.waitForSelector("#add");
assert.equal(await p.locator("[data-k=model]").count(), 2);
assert.ok(await p.locator("[data-k=pilot]").last().isChecked());
await p.locator("[data-k=pilot]").last().scrollIntoViewIfNeeded();
await p.waitForTimeout(1500);
await p.click("main .primary");
await p.waitForSelector("#share");
console.log("Saved", p.url());
await p.reload();
await p.waitForSelector("#share");
assert.ok((await p.locator("main").innerText()).includes("80% current"));
await shot("report");
await p.waitForTimeout(2400);
await p.locator(".chart").scrollIntoViewIfNeeded();
await p.click("summary");
await p.waitForTimeout(1700);
await p.locator("#lead").scrollIntoViewIfNeeded();
await p.waitForTimeout(1900);
await p.evaluate(() => scrollTo(0, 0));
await p.waitForTimeout(1100);
const card = await p.getAttribute('meta[property="og:image"]', "content");
assert.equal(
  (await p.request.get(card)).headers()["content-type"],
  "image/png",
);
await p.setViewportSize({ width: 390, height: 844 });
await shot("mobile");
assert(await p.evaluate(() => document.documentElement.scrollWidth <= 390));
await p.close();
await p.video().saveAs("docs/demo.webm");
await b.close();
