import { intake } from "./engine.ts";
import { z } from "zod";

// Count explicit job volumes, never token counts or version numbers.
export function volumeHints(text: string) {
  const pattern =
    /\b(\d[\d,]*(?:\.\d+)?)\s*(k|m|thousand|million)?\s+(?:(?:monthly|daily|nightly|support|customer|api|chat|batch|incoming)\s+){0,3}(chats?|calls?|requests?|tickets?|documents?|messages?|summaries|receipts?|reviews?|emails?|conversations?|classifications?|queries|records?|prompts?)\b/gi;
  return [...text.matchAll(pattern)].map((m) => m[0]);
}
export function intakeSchema(text: string) {
  const minimum = Math.max(1, volumeHints(text).length);
  if (minimum > 8) throw Error("Too many workloads");
  return z.toJSONSchema(
    intake.extend({ lines: intake.shape.lines.min(minimum) }),
  );
}
export function intakeInput(text: string) {
  return JSON.stringify({
    description: text,
    volumeMentions: volumeHints(text),
  });
}
const normal = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export function reviewIntake(text: string, data: unknown) {
  const parsed = intake.parse(data);
  if (parsed.lines.length < volumeHints(text).length)
    throw Error("Incomplete workload extraction");
  const jobs = text
    .split(/(?:;|\n|\b(?:and|plus)\b)\s*/i)
    .filter((part) => volumeHints(part).length > 0);
  for (const [index, l] of parsed.lines.entries()) {
    const context =
      jobs.length === parsed.lines.length && jobs.length > 1
        ? jobs[index]
        : text;
    const inferred = new Set(l.inferred);
    if (!normal(context).includes(normal(l.model))) inferred.add("model");
    if (!context.toLowerCase().includes(l.quality.toLowerCase()))
      inferred.add("quality");
    if (
      !/\b(?:monthly|per month|a month|each month|\/mo)\b/i.test(context) ||
      !context.replaceAll(",", "").includes(String(l.requests))
    )
      inferred.add("requests");
    if (!/\b(?:batch|delay|wait)\b/i.test(context)) inferred.add("batch");
    if (!/\b(?:repeat\w*|prefix|cache\w*)\b/i.test(context))
      inferred.add("prefix");
    // Discount assumptions from another job must not spill into an interactive turn.
    if (
      l.task === "Chat" &&
      inferred.has("batch") &&
      !/overnight|offline|nightly|asynchronous|batch|delay|wait/i.test(context)
    )
      l.batch = 0;
    for (const key of ["input", "output"] as const) {
      if (!context.replaceAll(",", "").includes(String(l[key])))
        inferred.add(key);
    }
    l.inferred = [...inferred];
  }
  return parsed;
}
