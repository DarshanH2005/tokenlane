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
const workload = line.extend({ pilot: z.boolean().optional() });
export const lines = z.array(workload).min(1).max(8);
export const intake = z.strictObject({
  lines: z
    .array(line.extend({ inferred: z.array(line.keyof()) }))
    .min(1)
    .max(8),
});
export type Line = z.infer<typeof workload>;
type Model = (typeof models)[number];
export function estimate(l: Line) {
  const current = models.find((m) => m.name === l.model)!;
  const floor = quality.indexOf(l.quality) + 1;
  function price(m: Model) {
    const n = l.requests / 1e6;
    const base = n * (l.input * m.input + l.output * m.output);
    const repeated =
      Math.floor((l.input * l.prefix) / (100 * m.block)) * m.block;
    const hits = Math.floor(l.requests / 10) * 9;
    const warm =
      !m.minPrefix || repeated < m.minPrefix
        ? 0
        : Math.max(
            0,
            (repeated / 1e6) *
              (hits * (m.input - m.read) -
                (l.requests - hits) * (m.write - m.input)),
          );
    const separate = ["Groq", "Mistral"].includes(m.host ?? m.provider);
    const cache = separate ? warm * (1 - l.batch / 100) : warm;
    const batch =
      (((separate ? base : base - cache) * l.batch) / 100) * m.batch;
    return {
      model: m.name,
      inputRate: m.input,
      provider: m.host ?? m.provider,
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
  // A partial migration is an alternative to a full switch, never an extra discount.
  const eligible = start.tier >= floor;
  const easy = options.find(
    (p) => p.inputRate <= 0.3 && p.model !== start.model,
  );
  const pilotAllowed =
    eligible && floor < 3 && l.task !== "Agentic / multi-step";
  const route =
    pilotAllowed && easy ? 0.2 * Math.max(0, start.total - easy.total) : 0;
  const routed = !!l.pilot && route > 0;
  const target =
    (l.pilot && pilotAllowed) || (eligible && start.total <= best.total)
      ? start
      : best;
  const below = !eligible && best.total * 0.8 > start.base;
  const routing = routed ? route : 0;
  // When the current budget cannot buy the requested tier, quote the gap separately.
  const net = below ? start.base : target.total - routing;
  const final = below ? start.base : net * 0.8;
  const levers = below
    ? [0, 0, 0, 0, 0]
    : [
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
    final,
    saved: start.base - final,
    below,
    pilotAllowed,
  };
}
export function report(ls: Line[]) {
  const rows = ls.map(estimate);
  const sum = (fn: (r: (typeof rows)[number]) => number) =>
    rows.reduce((a, r) => a + fn(r), 0);
  return {
    rows,
    current: sum((r) => r.start.base),
    net: sum((r) => r.net),
    final: sum((r) => r.final),
    saved: sum((r) => r.saved),
    levers: rows[0].levers.map((_, i) => sum((r) => r.levers[i])),
  };
}
