import test from "node:test";
import assert from "node:assert/strict";
import { estimate, report, intake, lines, type Line } from "./engine.ts";
import { models } from "./catalog.ts";
const l: Line = {
  model: "GPT-6.3 Astra",
  input: 10000,
  output: 1000,
  requests: 1000,
  prefix: 50,
  batch: 50,
  quality: "Must stay frontier",
  task: "Chat",
};
const close = (x: number, y: number) => assert.ok(Math.abs(x - y) < 1e-7);
test("standard input and output", () => close(estimate(l).start.base, 120));
test("nine warm reads and one premium write", () =>
  close(estimate(l).start.cache, 33.2));
test("short prefix misses", () =>
  assert.equal(estimate({ ...l, prefix: 10 }).start.cache, 0));
test("delayed traffic uses remaining bill", () =>
  close(estimate(l).start.batch, 21.7));
test("Groq batch excludes cache hits", () =>
  close(estimate({ ...l, model: "GPT OSS 120B", batch: 100 }).start.cache, 0));
test("strict quality blocks routing", () => assert.equal(estimate(l).route, 0));
test("no double counting across catalog", () => {
  for (const m of models)
    for (const quality of [
      "Must stay frontier",
      "Good enough is fine",
      "Cheapest that works",
    ] as const) {
      const row = estimate({ ...l, model: m.name, quality });
      close(row.start.base, row.final + row.levers.reduce((x, y) => x + y));
      close(row.levers[1], row.target.cache);
      close(row.levers[4], row.net * 0.2);
      assert.ok(!row.routed || row.start.model === row.target.model);
    }
});
test("aggregation", () => close(report([l, l]).saved, 2 * estimate(l).saved));
const parse = (patch: object) =>
  intake.safeParse({ lines: [{ ...l, inferred: ["prefix"], ...patch }] })
    .success;
test("accept inferred fields", () => assert.ok(parse({})));
test("reject unknown model", () => assert.ok(!parse({ model: "cheap" })));
test("reject invalid percentage", () => assert.ok(!parse({ batch: 101 })));
test("reject invented inference key", () =>
  assert.ok(!parse({ inferred: ["secret"] })));
test("reject public metadata", () =>
  assert.ok(!lines.safeParse([{ ...l, email: "person@example.com" }]).success));
