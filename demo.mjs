import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
const size = { width: 1360, height: 960 };
const p = await b.newPage({
  viewport: size,
  recordVideo: { dir: "records", size },
});
p.setDefaultTimeout(5000);
p.on("pageerror", console.error);
await p.goto("http://localhost:4173");
await p.waitForSelector("#add");
await p.evaluate(() => document.fonts.ready);
const shot = (name) =>
  p.screenshot({ path: "docs/" + name + ".png", fullPage: true });
await shot("entry");
await p.waitForTimeout(1600);
await p.selectOption("[data-k=model]", "GPT-6.3 Astra");
await p.fill("[data-k=input]", "12000");
await p.locator("[data-k=prefix]").fill("60");
await p.waitForTimeout(1300);
await p.click("#add");
await p
  .locator("[data-k=task]")
  .last()
  .selectOption("Classification / extraction");
await p.waitForTimeout(1400);
await p.reload();
assert.equal(await p.locator("[data-k=model]").count(), 2);
await p.click("main .primary");
await p.waitForSelector("#share");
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
await p.click("#edit");
await p.click("#ai");
await p.fill("textarea", "10000 monthly chats");
await p.click("#parse");
await p.waitForSelector("#manual.active");
await p.close();
await p.video().saveAs("docs/demo.webm");
await b.close();
