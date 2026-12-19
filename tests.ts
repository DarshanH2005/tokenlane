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
      close(row.levers[1], row.below ? 0 : row.target.cache);
      close(row.levers[4], row.below ? 0 : row.net * 0.2);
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
import { intakeSchema, reviewIntake, volumeHints } from "./intake.ts";
import { tasks, quality } from "./engine.ts";
const example =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";
test("two volume mentions require two jobs, not one partial extraction", () => {
  assert.deepEqual(volumeHints(example), ["40k chats", "200k tickets"]);
  assert.equal(
    (intakeSchema(example).properties!.lines as { minItems: number }).minItems,
    2,
  );
  assert.throws(() =>
    reviewIntake(example, { lines: [{ ...l, inferred: [] }] }),
  );
});
test("a proxy model must remain marked even when AI misses the flag", () => {
  const first = { ...l, requests: 40000, inferred: [] };
  const second = { ...l, requests: 200000, task: tasks[1], inferred: [] };
  const result = reviewIntake(example, { lines: [first, second] });
  assert.deepEqual(
    result.lines.map((x) => x.requests),
    [40000, 200000],
  );
  assert.ok(result.lines.every((x) => x.inferred.includes("model")));
  assert.equal(
    volumeHints("100k requests, 2000 input tokens and 400 output tokens")
      .length,
    1,
  );
});
test("do not route code to a model rated only for extraction", () => {
  const row = estimate({
    ...l,
    model: "GPT OSS 120B",
    task: tasks[3],
    quality: quality[1],
    pilot: true,
    input: 2400,
    output: 500,
    batch: 10,
    prefix: 30,
  });
  assert.notEqual(row.easy?.model, "GPT-6 Luna");
  assert.ok(!row.routed || row.easy!.tier >= 2);
});
test("pilot is a weighted alternative with a single commitment", () => {
  const row = estimate({
    ...l,
    task: tasks[1],
    quality: quality[1],
    pilot: true,
  });
  assert.ok(row.routed);
  close(row.final, 0.8 * (0.8 * row.start.total + 0.2 * row.easy!.total));
  assert.equal(row.levers[0], 0);
});
test("unaffordable quality upgrade receives no invented savings", () => {
  const row = estimate({
    ...l,
    model: "Ministral 3 3B",
    task: "Code generation",
    prefix: 0,
    batch: 0,
  });
  assert.equal(row.below, true);
  assert.equal(row.saved, 0);
  assert.equal(row.target.tier, 3);
});
test("catalog, task and quality combinations reconcile with or without a pilot", () => {
  for (const m of models)
    for (const task of tasks)
      for (const q of quality)
        for (const pilot of [true, false]) {
          const row = estimate({
            ...l,
            model: m.name,
            task,
            quality: q,
            pilot,
          });
          const floor = quality.indexOf(q) + 1;
          assert.ok(row.target.tier >= floor);
          assert.ok(
            row.options.length === 3 &&
              row.options.every((o) => o.tier >= floor),
          );
          assert.ok(row.saved >= 0);
          if (row.routed)
            assert.ok(
              row.start.tier >= floor && row.easy!.tier >= floor && pilot,
            );
          close(
            row.saved,
            row.levers.reduce((a, b) => a + b, 0),
          );
        }
});
test("cache thresholds depend on provider and block boundaries", () => {
  for (const [model, min] of [
    ["GPT-6.3 Astra", 1024],
    ["Claude Opus 5.5", 512],
    ["Gemini 4 Carbon", 4096],
    ["Mistral Large 4", 64],
  ] as const) {
    const cache = (input: number) =>
      estimate({ ...l, model, input, prefix: 100, batch: 0 }).start.cache;
    assert.equal(cache(min - 1), 0);
    assert.ok(cache(min) > 0);
    if (min === 64) close(cache(127), cache(64));
  }
  assert.equal(estimate({ ...l, model: "Mistral Small 4" }).start.cache, 0);
});
test("Mistral Large 4 standard and cache rates", () => {
  const row = estimate({
    ...l,
    requests: 1e6,
    model: "Mistral Large 4",
    input: 128,
    output: 10,
    prefix: 100,
    batch: 0,
  });
  close(row.start.base, 128 * 0.7 + 10 * 2.1);
  close(row.start.cache, 128 * 0.9 * (0.7 - 0.07));
});
test("nightly timing stays on the offline job and token defaults stay visible", () => {
  const first = { ...l, requests: 40000, batch: 100, inferred: [] };
  const result = reviewIntake(example, {
    lines: [first, { ...first, requests: 200000, task: tasks[1] }],
  });
  assert.deepEqual(
    result.lines.map((x) => x.batch),
    [0, 100],
  );
  assert.ok(result.lines[0].inferred.includes("input"));
  assert.ok(result.lines[0].inferred.includes("output"));
});
