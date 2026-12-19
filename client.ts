const canMail =
  !EDGE || !!document.querySelector('[name="mail-enabled"][content="true"]');
declare const EDGE: boolean;
declare const DEMO: boolean;
import {
  createIcons,
  Plus,
  Trash2,
  Sparkles,
  ArrowRight,
  SlidersHorizontal,
  Link2,
  ArrowLeft,
  RotateCcw,
  Copy,
} from "lucide";
import { models } from "./catalog.ts";
import { intake, lines, report, tasks, quality, type Line } from "./engine.ts";
const $ = (id: string) => document.querySelector(id) as HTMLElement;
const main = $("main");
const money = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n > 10000 ? 0 : 2,
    minimumFractionDigits: n > 10000 ? 0 : 2,
  });
const icon = (name: string) => '<i data-lucide="' + name + '"></i>';
function paint(html: string) {
  main.innerHTML = html;
  createIcons({
    icons: {
      Plus,
      Trash2,
      Sparkles,
      ArrowRight,
      SlidersHorizontal,
      Link2,
      ArrowLeft,
      RotateCcw,
      Copy,
    },
  });
}
function modal(content: string) {
  $("article").innerHTML = content;
  document.querySelector("dialog")!.showModal();
}
$("#prices").onclick = () =>
  modal(
    "<h2>Model pricing</h2><p>USD per million tokens · input / output / cache read. Select a model for its source. Direct DeepSeek has two models. Its third listed option runs on Mistral.</p>" +
      models
        .map(
          (m) =>
            `<p>${m.host ?? m.provider} · <a target="_blank" rel="noopener" href="${m.url}">${m.name}</a> — $${m.input} / $${m.output} / ${m.minPrefix ? "$" + m.read : "no credit"}</p>`,
        )
        .join(""),
  );
const method = `<p>We compare standard text rates against the cheapest eligible model after discounts. Task tiers are estimates. Run your own evals before switching. Direct DeepSeek uses peak rates. The separately labeled 1017 release uses Mistral hosting and pricing.</p><p>We price the selected model first. We assume nine hits per ten requests on an identical, warm prefix. Minimums are 1,024 tokens for OpenAI, 512 for Claude and 4,096 for Gemini 4. Flash-Lite receives no credit because explicit storage time is unknown. Eligible Mistral prefixes use full 64-token blocks. For Groq and DeepSeek we model the entered share as reusable when hits occur. Check actual hit counts before budgeting. Then we halve eligible delayed spend where supported. We exclude batch traffic from cache savings for Groq and Mistral. Elsewhere we assume cache hits persist in batches.</p><p>The optional pilot keeps 80% on the current model and routes 20% to a lower-cost model meeting the same task tier. We assume one in five requests is routine to limit migration risk. Both models must qualify. Agents and strict frontier tasks use the full comparison. A pilot replaces the full switch in the totals.</p><p>Finally, we assume Meterline can discount the remaining bill by 20%. This hypothetical offer requires a commitment. Estimates exclude tools, storage, taxes and retries.</p>`;
$("#help").onclick = () => modal("<h2>How it works</h2>" + method);
const art =
  '<svg aria-hidden="true" viewBox="0 0 360 160" fill="none">' +
  Array.from(
    { length: 31 },
    (_, i) =>
      `<path d="M0 ${57 + i * 2.3} C90 ${-45 + i * 4}, 150 ${200 - i * 4},220 ${86 + i * 1.9} S310 ${i * 5 - 45},360 ${25 + i * 2.7}" stroke="#f75c23" opacity="${0.27 + i * 0.02}" stroke-width="1.2"/>`,
  ).join("") +
  "</svg>";
const sample: Line = {
  model: models[1].name,
  task: "Chat",
  quality: quality[1],
  requests: 100000,
  input: 2400,
  output: 500,
  prefix: 30,
  batch: 10,
};
let ls = [{ ...sample }],
  flags: string[][] = [],
  ai = false,
  description = "";
try {
  const saved = JSON.parse(localStorage.tokenlane);
  ls = lines.parse(saved.ls);
  flags = saved.flags || [];
} catch {}
function save() {
  try {
    localStorage.tokenlane = JSON.stringify({ ls, flags });
  } catch {}
}
function options(a: readonly string[], v: string) {
  return a
    .map((s) => `<option ${s === v ? "selected" : ""}>${s}</option>`)
    .join("");
}
function card(l: Line, i: number) {
  const provider = models.find((m) => m.name === l.model)!.provider;
  function field(
    k: keyof Line | "provider",
    title: string,
    values?: readonly string[],
    wide = false,
  ) {
    const v = k === "provider" ? provider : l[k],
      range = k === "prefix" || k === "batch";
    const attr = `data-i="${i}" data-k="${k}"`;
    return `<label class="${wide ? "wide" : ""}">${title} ${flags[i]?.includes(k === "provider" ? "model" : k) ? "<em>Inferred</em>" : ""}${values ? `<select ${attr}>${options(values, String(v))}</select>` : range ? `<output>${v}%</output><input type="range" ${attr} value="${v}">` : `<input required type="number" min="1" max="${k === "requests" ? 1e9 : k === "input" ? 96000 : 16000}" ${attr} value="${v || ""}">`}</label>`;
  }
  return `<section class="card"><div class="row"><span class="num">0${i + 1}</span><h2>Workload ${i + 1}</h2><button type="button" style="margin-left:auto" data-copy="${i}" aria-label="Duplicate workload ${i + 1}" ${ls.length === 8 ? "disabled" : ""}>${icon("copy")}</button>${ls.length > 1 ? `<button type="button" data-remove="${i}" aria-label="Remove workload ${i + 1}">${icon("trash-2")}</button>` : ""}</div><div class="grid">
${field("provider", "Provider / model family", [...new Set(models.map((m) => m.provider))], true)}
${field(
  "model",
  "Current model",
  models.filter((m) => m.provider === provider).map((m) => m.name),
  true,
)}
${field("requests", "Requests / month")}${field("input", "Avg. input tokens / request")}${field("output", "Avg. output tokens / request")}
${field("task", "Task type", tasks, true)}${field("quality", "Quality requirement", quality, true)}</div>
<div class="grid ranges">${field("prefix", "Repeated input prefix", undefined, true)}${field("batch", "Requests that can wait 24h", undefined, true)}</div><label class="check"><input type="checkbox" data-k="pilot" data-i="${i}" ${l.pilot ? "checked" : ""}> Limit model changes to a 20% routing pilot when eligible</label></section>`;
}
async function api(path: string, body: unknown) {
  const r = await fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data;
}
function form(message = "") {
  paint(`<div class="hero">${art}<div class="tag">LLM cost optimizer</div><h1>Find your LLM savings.</h1><p>Compare models, caching and batch pricing across six providers.</p></div>
<div class="row between"><div class="tabs"><button id="manual" class="${ai ? "" : "active"}">${icon("sliders-horizontal")} Manual entry</button><button id="ai" class="${ai ? "active" : ""}">${icon("sparkles")} Describe with AI</button></div><button class="link" id="reset">${icon("rotate-ccw")} Reset</button></div>
<p role="status" class="warn"></p>
${ai ? `<section class="card"><h2>Describe your workload</h2><p>Include models, volumes and typical prompts. Exclude private data. ${EDGE ? "Cloudflare Workers AI" : "OpenAI"} processes the text and the draft replaces your entries after extraction.</p><textarea maxlength="1200" aria-label="Workload description" placeholder="We handle 40k support chats on GPT-6.2 Sol and tag 200k tickets overnight…"></textarea><button class="primary" id="parse">${icon("sparkles")} Fill in workloads</button></section>` : `<form>${ls.map(card).join("")}<div class="row between bottom"><button type="button" id="add" ${ls.length === 8 ? "disabled" : ""}>${icon("plus")} Add workload</button><button class="primary">Calculate savings ${icon("arrow-right")}</button></div><p class="muted">Creates a report anyone with the link can view. No email required.</p></form>`}`);
  $(".warn").textContent = message;
  $("#manual").onclick = () => {
    ai = false;
    form();
  };
  if (DEMO) $("#ai").remove();
  else
    $("#ai").onclick = () => {
      ai = true;
      form();
    };
  $("#reset").onclick = () => {
    ls = [{ ...sample }];
    flags = [];
    description = "";
    ai = false;
    save();
    form();
  };
  if (ai) {
    const area = document.querySelector("textarea")!;
    area.value = description;
    area.oninput = () => (description = area.value);
    $("#parse").onclick = async () => {
      const b = $("#parse") as HTMLButtonElement;
      b.disabled = true;
      b.textContent = "Reading…";
      try {
        const data = intake.parse(await api("intake", { text: description }));
        if (!b.isConnected) return;
        flags = data.lines.map((x) => x.inferred);
        ls = data.lines.map(({ inferred, ...l }) => l);
        save();
        ai = false;
        form(
          "Review each job and monthly count. An inferred model is a pricing proxy. Confirm it before calculating.",
        );
      } catch (e) {
        if (b.isConnected) {
          ai = false;
          form(String(e));
        }
      }
    };
    return;
  }
  $("#add").onclick = () => {
    ls.push({ ...sample });
    save();
    form();
    $("#add").scrollIntoView();
  };
  main
    .querySelectorAll<HTMLButtonElement>("[data-copy],[data-remove]")
    .forEach((b) => {
      b.onclick = () => {
        if (b.dataset.copy) {
          const i = Number(b.dataset.copy);
          flags[ls.length] = [...(flags[i] || [])];
          ls.push({ ...ls[i] });
        } else {
          const i = Number(b.dataset.remove);
          ls.splice(i, 1);
          flags.splice(i, 1);
        }
        save();
        form();
      };
    });
  main
    .querySelectorAll<HTMLInputElement | HTMLSelectElement>("[data-k]")
    .forEach((el) => {
      el.oninput = () => {
        const i = Number(el.dataset.i),
          k = el.dataset.k!,
          l = ls[i];
        flags[i] =
          flags[i]?.filter(
            (f) => f !== k && !(k === "provider" && f === "model"),
          ) || [];
        el.parentElement?.querySelector("em")?.remove();
        if (k === "model")
          main
            .querySelector('[data-k="provider"][data-i="' + i + '"]')
            ?.parentElement?.querySelector("em")
            ?.remove();
        if (k === "provider") {
          l.model = models.find((m) => m.provider === el.value)!.name;
          save();
          form();
          return;
        }
        Object.assign(l, {
          [k]:
            el.type === "checkbox"
              ? (el as HTMLInputElement).checked
              : el.tagName === "SELECT"
                ? el.value
                : Number(el.value),
        });
        if (el.type === "range")
          el.previousElementSibling!.textContent = el.value + "%";
        save();
      };
    });
  main.querySelector("form")!.onsubmit = async (e) => {
    e.preventDefault();
    const b = $("main .primary") as HTMLButtonElement;
    b.disabled = true;
    const snapshot = structuredClone(ls);
    try {
      if (DEMO) {
        location.hash = "report=" + btoa(JSON.stringify(lines.parse(snapshot)));
        return;
      }
      const { id } = await api("reports", snapshot);
      if (b.isConnected) location.href = "/r/" + id;
    } catch {
      if (b.isConnected) results(snapshot, "");
    }
  };
}
function results(input: Line[], id: string) {
  const r = report(input),
    low = r.saved < 50 || r.current - r.net < 0.01,
    high = r.saved > 1000;
  paint(`<div class="row between bottom"><button id="edit">${icon("arrow-left")} Edit workloads</button>${id ? `<button id="share">${icon("link-2")} Copy report link</button>` : "Offline estimate · sharing unavailable"}</div>
<div class="hero">${art}<div class="tag">Cost report · ${input.length} workload${input.length > 1 ? "s" : ""}</div><h1>${r.saved < 0.005 ? "No material savings found" : "Save " + money(r.saved) + " a month"}</h1><p>Potential savings including a 20% Meterline commitment.</p></div>
<section class="card stats">${["Current / month", "Optimized / month", "Annual savings"].map((t, i) => `<div><small>${t}</small><b>${money([r.current, r.final, r.saved * 12][i])}</b></div>`).join("")}</section>
${low ? '<p class="note">Limited gains. Compare the savings with migration effort before changing your stack.</p>' : ""}
${high && id && !DEMO ? '<section class="card cta"><h2>Explore committed capacity with Meterline</h2><p>Review volume and contract terms before budgeting for the discount.</p><a href="#lead">Request a call ↓</a></section>' : ""}
<section class="card"><h2>Monthly savings by lever</h2><div class="chart">${["Model change", "Prompt caching", "Batch processing", "Routing", "Meterline commitment"].map((label, i) => `<div class="row between"><span>${label}</span><b>${money(r.levers[i])}</b></div><div class="bar"><div style="width:${Math.min(100, (Math.abs(r.levers[i]) / Math.max(0.01, ...r.levers.map(Math.abs))) * 100)}%;background:${r.levers[i] < 0 ? "#5c697e" : "#e94c1d"}"></div></div>`).join("")}</div><p>Without a commitment, estimated spend is ${money(r.net)} per month.</p><details><summary>Assumptions and calculation order</summary>${method}</details></section>
${r.rows
  .map(
    (
      row,
      i,
    ) => `<section class="card"><div class="tag">0${i + 1} · ${input[i].task}</div><h2>${row.start.model} → ${row.below ? "Budget gap" : row.routed ? "80% current + 20% " + row.easy?.model : row.target.model}</h2><p>${input[i].requests.toLocaleString()} requests · ${input[i].input} in / ${input[i].output} out · ${input[i].quality} · ${input[i].prefix}% repeated · ${input[i].batch}% delayed</p><h3>${money(row.start.base)} → ${money(row.final)} · Save ${money(row.saved)} / month</h3>
<p>${row.below ? "Your current model falls below the selected tier. The lowest qualifying plan costs " + money(row.target.total * 0.8) + "/month even with commitment. We hold the baseline unchanged and claim no savings." : row.routed ? "The pilot moves one in five requests to a cheaper model that meets your task tier." : input[i].pilot && row.pilotAllowed ? "No qualifying pilot reduces the bill. The current model stays in place." : "This model has the lowest estimated cost for your task and quality floor."}</p>
<small>On your current stack alone, cache saves ${money(row.start.cache)}, then batch saves ${money(row.start.batch)}. ${row.route > 0 ? "A 20% pilot with " + row.easy?.model + " saves " + money(row.route) + " beyond these discounts. " + (row.routed ? "Included above." : "Alternative only.") : "No eligible routing savings."}</small>
<h3 class="note">Top options before commitment</h3>${row.options.map((o) => `<div class="row option"><span>${o.provider} · ${o.model}</span><span>${["", "Basic · verify edge cases", "Balanced · test complex inputs", "Frontier · higher capability"][o.tier]}</span><b>${money(o.total)}/mo</b></div>`).join("")}</section>`,
  )
  .join("")}
${
  id && !DEMO
    ? `<form class="card" id="lead"><h2>${low ? "Get price drop alerts" : !canMail ? "Save your contact details" : "Email this report"}</h2><p>${!canMail ? "Email delivery is off. Copy the report link to keep it. " : ""}Contact details stay off the public report. Anyone with the link can view workload numbers.</p><label>Work email<input required type="email" name="email" maxlength="254"></label><details><summary>Company details (optional)</summary><div class="grid"><label>Company<input name="company" maxlength="80"></label><label>Role<input name="role" maxlength="80"></label><label>Monthly spend<select name="band"><option value="">Choose band</option><option>Under $1k</option><option>$1k–10k</option><option>Over $10k</option></select></label></div></details>
<label class="check"><input type="checkbox" name="alerts" ${low ? "checked" : ""}> Notify me when prices drop for my stack</label>${high ? '<label class="check"><input type="checkbox" name="call"> Request a call with Meterline</label>' : ""}
<button class="primary">${!canMail ? "Save details" : "Save and email report"}</button><p role="status"></p></form>`
    : ""
}`);
  $("#edit").onclick = () => {
    ls = input;
    flags = [];
    save();
    location.href = DEMO ? location.pathname : "/";
  };
  if (!id) return;
  $("#share").onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      $("#share").textContent = "Link copied";
    } catch {
      prompt("Copy report URL", location.href);
    }
  };
  if (DEMO) return;
  document.querySelector<HTMLFormElement>("#lead")!.onsubmit = async (e) => {
    e.preventDefault();
    const f = new FormData(e.target as HTMLFormElement),
      msg = $("#lead p[role]"),
      btn = $("#lead button") as HTMLButtonElement;
    btn.disabled = true;
    try {
      const data = await api("lead", {
        ...Object.fromEntries(f),
        ...(EDGE ? { deliver: canMail } : {}),
        id,
        alerts: f.has("alerts"),
        call: f.has("call"),
      });
      msg.textContent = data.sent
        ? "Saved. Email queued."
        : "Saved. Email unavailable. Copy the report link above.";
    } catch (err) {
      msg.textContent = String(err);
      btn.disabled = false;
    }
  };
}
const id = location.pathname.split("/")[2];
if (DEMO) {
  const show = () => {
    if (location.hash.startsWith("#report=")) {
      try {
        results(lines.parse(JSON.parse(atob(location.hash.slice(8)))), "demo");
      } catch {
        form("Invalid report link.");
      }
    } else form();
    scrollTo(0, 0);
  };
  window.onhashchange = show;
  show();
} else if (id)
  fetch("/api/reports/" + id)
    .then((r) => r.json())
    .then((ls) => results(lines.parse(ls), id))
    .catch(() =>
      paint('<p>Report unavailable. <a href="/">Start over</a></p>'),
    );
else form();
