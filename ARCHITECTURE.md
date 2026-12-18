# Architecture

```mermaid
flowchart LR
  Browser -->|optional text| Express
  Express -->|bounded structured request| OpenAI
  OpenAI --> Zod --> Review
  Browser -->|manual| Review
  Review -->|confirmed lines| Express
  Express --> SQLite
  SQLite -->|public lines| Engine
  Engine --> Browser
  Engine --> Sharp
  Browser -->|optional lead| Express
  Express --> Resend
```

## Production

The Worker serves the static client and handles API calls on the same origin. D1 stores validated report lines, private leads and quota windows. The client rereads stored inputs by UUID and recomputes costs with the same engine that creates social previews. A build-time font atlas and native compression generate PNG responses without a server-side graphics service.

Production uses Workers AI with Llama 3.3 70B Instruct FP8 Fast. No OpenAI key is deployed. Input is limited to 1,200 characters, output to 1,600 tokens and response time to 15 seconds. Atomic counters allow 20 attempts globally per UTC day, including failures, and six per IP per hour. The Workers Free plan enforces its own account-wide [AI allowance](https://developers.cloudflare.com/workers-ai/platform/pricing/). Users can continue manually if either limit is reached. Contact requests have a separate six-per-hour limit. Report creation allows sixty per hour. Quotas use a hash of the client IP and expired entries are cleaned up during report creation. Public routes read only reports. No contact lookup endpoint exists.

## Local Express implementation
Vanilla TypeScript keeps a two-view form simple. Esbuild produces static assets. Zod supplies a single schema to the API and browser. Node 24 runs the same arithmetic for previews and the UI. Express serves crawler tags directly. SQLite WAL holds reports, lead details and quota counters on one persistent disk. Reports store validated lines only. A catalog update reprices existing links.

Intake receives up to 1,200 UTF-16 units. The server reserves an attempt before contacting OpenAI, waits up to 12 seconds and requests at most 1,800 output tokens. The schema permits eight lines. A timeout or invalid response preserves manual entry. Extracted fields remain editable before calculation. No tools or retries. A dedicated key and one shared persistent database are essential. At the catalog Luna rates, even 20,000 input tokens plus 1,800 output cost $0.0029. At 500 attempts per UTC day this is $1.45. The bounded text, schema and prompt fit comfortably within that input allowance. Recheck before changing model or schema. Failed calls consume quota.

Atomic SQLite upserts limit leads and intake separately to six attempts per IP per clock hour and reports to sixty. Request bodies stop at 16 KB. Contact strings are limited to 80 characters and email to 254. Configure trusted proxy hops only behind an enforced ingress. Never expose a second direct path with forwarded headers enabled.

At 10,000 reports/day move quotas to shared atomic counters, archive expired IP windows, store versioned price snapshots and reports in Postgres, queue email with idempotency keys and cache PNGs by report and catalog version. Add retention controls and a deletion mechanism before collecting production leads.
