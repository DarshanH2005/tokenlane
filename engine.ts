import { models } from "./catalog.ts";
import { z } from "zod";
export const tasks = [
  "Chat",
  "Classification / extraction",
  "Summarisation",
  "Code generation",
  "RAG / Q&A",
  "Agentic / multi-step",
] as const;
export const quality = [
  "Cheapest that works",
  "Good enough is fine",
  "Must stay frontier",
] as const;
const count = z.int().min(1);
const pct = z.int().min(0).max(100);
export const line = z.strictObject({
  model: z.enum(models.map((m) => m.name)),
  requests: count.max(1e9),
  input: count.max(96000),
  output: count.max(16000),
  task: z.enum(tasks),
  quality: z.enum(quality),
  prefix: pct,
  batch: pct,
});
export const lines = z.array(line).min(1).max(8);
export const intake = z.strictObject({
  lines: z
    .array(line.extend({ inferred: z.array(line.keyof()) }))
    .min(1)
    .max(8),
});
export type Line = z.infer<typeof line>;
type Model = (typeof models)[number];
export function estimate(l: Line) {
  const current = models.find((m) => m.name === l.model)!;
  const floor = quality.indexOf(l.quality) + 1;
  function price(m: Model) {
    const n = l.requests / 1e6;
    const base = n * (l.input * m.input + l.output * m.output);
    const repeated = Math.floor((l.input * l.prefix) / 100);
    const hits = Math.floor(l.requests / 10) * 9;
    const warm =
      repeated < 4096
        ? 0
        : Math.max(
            0,
            (repeated / 1e6) *
              (hits * (m.input - m.read) -
                (l.requests - hits) * (m.write - m.input)),
          );
    const separate = m.provider === "Groq";
    const cache = separate ? warm * (1 - l.batch / 100) : warm;
    const batch =
      (((separate ? base : base - cache) * l.batch) / 100) * m.batch;
    return {
      model: m.name,
      provider: m.provider,
      tier: Number(m.tiers[tasks.indexOf(l.task)]),
      base,
      cache,
      batch,
      total: base - cache - batch,
    };
  }
  const start = price(current);
  const options = models
    .map(price)
    .filter((p) => p.tier >= floor)
    .sort((a, b) => a.total - b.total);
  const best = options[0];
  const replace = best.total < start.total;
  const chosen = replace ? best : start;
  const easy = models
    .filter((m) => m.tiers[1] === "2" && m.input <= 0.3)
    .map(price)
    .sort((a, b) => a.total - b.total)[0];
  const split =
    floor === 2 && start.tier >= floor && l.task !== "Agentic / multi-step"
      ? 0.2
      : 0;
  const route = split * Math.max(0, start.total - easy.total);
  const routed = start.total - route < chosen.total;
  const target = routed ? start : chosen;
  const routing = routed ? route : 0;
  const net = target.total - routing;
  const levers = [
    start.base - target.base,
    target.cache,
    target.batch,
    routing,
    net * 0.2,
  ];
  return {
    start,
    target,
    easy,
    options: options.slice(0, 3),
    route,
    routed,
    levers,
    net,
    final: net * 0.8,
    saved: start.base - net * 0.8,
    below: target.tier < floor,
  };
}
export function report(ls: Line[]) {
  const rows = ls.map(estimate);
  const sum = (fn: (r: (typeof rows)[number]) => number) =>
    rows.reduce((a, r) => a + fn(r), 0);
  return {
    rows,
    current: sum((r) => r.start.base),
    final: sum((r) => r.final),
    saved: sum((r) => r.saved),
    levers: rows[0].levers.map((_, i) => sum((r) => r.levers[i])),
  };
}
