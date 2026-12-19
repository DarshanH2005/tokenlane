# Architecture

```mermaid
flowchart LR
  Browser -->|optional description| Worker
  Worker --> AI[Workers AI]
  AI --> Zod --> Review
  Browser -->|manual entry| Review
  Review -->|confirmed lines| Worker
  Worker -->|reports, private leads and quotas| D1
  D1 -->|public inputs only| Worker
  Worker -->|report inputs| Browser
  Browser --> Costs[Shared cost engine]
  Worker --> Costs --> PNG[Social preview]
  Browser -->|request report email| Worker
  Worker -->|when configured and within quota| Brevo
```

## Production

The Worker serves the static client and handles API calls on the same origin. D1 stores validated report lines, private leads and quota windows. The client rereads stored inputs by UUID and recomputes costs with the same engine that creates social previews. A build-time font atlas and native compression generate PNG responses without a server-side graphics service.

Production uses Workers AI with Llama 3.3 70B Instruct FP8 Fast. No OpenAI key is deployed. Input is limited to 1,200 characters, output to 1,600 tokens and response time to 15 seconds. Atomic counters allow 20 attempts globally per UTC day, including failures, and six per IP per hour. The Workers Free plan enforces its own account-wide [AI allowance](https://developers.cloudflare.com/workers-ai/platform/pricing/). Users can continue manually if either limit is reached. Contact requests have a separate six-per-hour limit. Report creation allows sixty per hour. Quotas use a hash of the client IP and expired entries are cleaned up during report creation. Public routes read only reports. No contact lookup endpoint exists.

## Why Brevo for report email

A reviewer should be able to enter their own address and receive a link without registering as a test recipient. The project has no custom domain and a zero hosting budget. Brevo is a documented departure from the three providers listed in feature 5 of the brief.

- [Resend](https://resend.com/docs/api-reference/errors) restricts its test sender to the account owner's address until a domain is verified.
- [Postmark](https://postmarkapp.com/blog/why-cant-i-use-gmail-address) does not accept public mailbox domains such as Gmail for signup.
- [Amazon SES](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html) restricts sandbox recipients. Production access requires approval, and [AWS retired the previous SES free allowance for new customers](https://aws.amazon.com/blogs/messaging-and-targeting/introducing-amazon-simple-email-service-ses-pricing-plans/).

[Brevo Free](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan) includes 300 sends a day. With a verified individual sender, [Brevo may rewrite the From address](https://help.brevo.com/hc/en-us/articles/14925263522578-Comply-with-Gmail-Yahoo-and-Microsoft-s-requirements-for-email-senders) to a provider-managed domain. That sacrifices a branded sender address. For a public launch, authenticate a dedicated sending domain and check deliverability.

The Worker saves the lead in D1 before attempting delivery. On explicit request it sends the recipient address and a standard message containing the report URL to Brevo. Company, role and spend band stay in D1. Anyone with the URL can see the report. The quota is three attempts per recipient and 90 attempts across the app per UTC day, including failures. If credentials are absent or delivery fails, visitors can still copy the report URL. A provider message ID confirms acceptance only. A real inbox check is needed to confirm delivery.

## Local Express implementation
Vanilla TypeScript keeps a two-view form simple. Esbuild produces static assets. Zod supplies a single schema to the API and browser. Node 24 runs the same arithmetic for previews and the UI. Express serves crawler tags directly. SQLite WAL holds reports, lead details and quota counters on one persistent disk. Reports store validated lines only. A catalog update reprices existing links.

Intake receives up to 1,200 UTF-16 units. The server reserves an attempt before contacting OpenAI, waits up to 12 seconds and requests at most 1,800 output tokens. The schema permits eight lines. A timeout or invalid response preserves manual entry. Extracted fields remain editable before calculation. No tools or retries. A dedicated key and one shared persistent database are essential. At the catalog Luna rates, even 20,000 input tokens plus 1,800 output cost $0.0029. At 500 attempts per UTC day this is $1.45. The bounded text, schema and prompt fit comfortably within that input allowance. Recheck before changing model or schema. Failed calls consume quota.

Atomic SQLite upserts limit leads and intake separately to six attempts per IP per clock hour and reports to sixty. Request bodies stop at 16 KB. Contact strings are limited to 80 characters and email to 254. Configure trusted proxy hops only behind an enforced ingress. Never expose a second direct path with forwarded headers enabled.

At 10,000 reports/day move quotas to shared atomic counters, archive expired IP windows, store versioned price snapshots and reports in Postgres, queue email with idempotency keys and cache PNGs by report and catalog version. Add retention controls and a deletion mechanism before collecting production leads.


## Intake and cost calculations

Both servers pass volume mentions alongside the description. The response schema requires at least one line per detected volume and at most eight lines. The review step validates the result again, adds missing inference flags and checks interactive chat timing. See [prompt history](PROMPTS.md) for a live failure and the remaining ambiguity.

The engine prices each candidate independently and ranks qualifying models by monthly cost after cache and batch adjustments. Groq and Mistral price delayed traffic separately. Other providers apply batch to remaining spend. See [pricing assumptions](PRICING_SOURCES.md).

A pilot keeps 80% of current traffic and assigns 20% to the lowest-cost qualifying alternative with an input rate up to $0.30 per million. Both sides must meet the same task floor. Agents and frontier requirements exclude pilots. The engine credits only a positive difference and never adds a full migration to the pilot. The assumed 20% commitment discount applies once. When the current model misses the floor and even the cheapest eligible committed option exceeds the original budget, the report flags the shortfall and credits zero savings.
