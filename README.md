# Tokenlane

Tokenlane helps engineers and founders compare monthly LLM bills across 23 options from six providers. It models changes to token pricing, traffic mix and committed spend, with an editable AI-assisted intake and shareable reports.

[Production](https://tokenlane.tokenlane.workers.dev) · [Local app](http://localhost:4173) · [Demo recording](docs/demo.webm) · [Live portfolio demo](https://darshanh2005.github.io/tokenlane/)

![Entry](docs/entry.png)
![Review the two extracted jobs](docs/review.png)
![Results](docs/report.png)
![Mobile](docs/mobile.png)

## Production on Cloudflare

[Open Tokenlane](https://tokenlane.tokenlane.workers.dev) to use the Worker, D1 storage and Workers AI. The GitHub Pages link above is a browser-only fallback. Production reports contain public workload inputs. Anyone with the link can read those numbers. Email delivery requires the sender secrets described below. The contact form stores details in a separate table.

Use Node 24, npm ci and npx wrangler login. To provision a separate installation, create a database with npx wrangler d1 create tokenlane-db and replace the database identifier in wrangler.jsonc. Apply the schema with npx wrangler d1 execute tokenlane-db --remote --file schema.sql. Run npm run deploy to build the static files, generate the share-card font and upload the Worker. GitHub pushes publish only the Pages demo. Re-run npm run deploy after backend changes.

For local Worker development run npm run edge, npx wrangler d1 execute tokenlane-db --local --file schema.sql and npx wrangler dev. The AI binding may use the account quota even during development.

## Local Node server

Use Node 24. From the repository root run npm ci, npm run build and npm start. Open http://localhost:4173. Run npm run lint, npm run check and npm test before committing.

Deploy to a single Node web service with a persistent disk. Build with npm ci && npm run build and start with npm start. Configure environment variables in the host or process environment. Local .env files are not loaded automatically.

|Variable|Purpose|
|---|---|
|PORT|Defaults to 4173|
|DB_PATH|Writable persistent file, e.g. /data/tokenlane.db|
|PUBLIC_URL|Canonical HTTPS origin for cards and email|
|PROXY_HOPS|Trusted ingress count, defaults to no proxy|
|OPENAI_API_KEY|Dedicated server key for optional intake|
|RESEND_API_KEY and EMAIL_FROM|Transactional email key and verified sender|

Without credentials the calculator works, saves links and records requests locally. Email status indicates when delivery is unavailable. Call requests and alerts are opt-ins only. No automatic outreach runs.

## Decisions

1. Show example numbers immediately so users can try the calculator without an invoice.
2. Keep prices and tier decisions in one catalog so reviewers can inspect every rate.
3. Compare routing with replacement to avoid claiming savings twice.
4. Separate the commitment from technical savings so buyers can evaluate the contract.
5. Store contact data separately from public workload lines to keep shared URLs free of personal fields.

See [architecture](ARCHITECTURE.md), [pricing](PRICING_SOURCES.md), [task ratings](MODEL_TIERS.md) and [verification](TESTS.md). The [mobile Lighthouse run](docs/lighthouse.json) scored 96 for performance, 100 for accessibility and 96 for best practices. [CI history](https://github.com/DarshanH2005/tokenlane/actions) records the automated checks.

The GitHub Pages demo runs entirely in the browser. URLs contain readable workload data. Server-only features (AI, database, dynamic previews and email) require the Worker or Node deployment.

## Report email

The production Worker uses Brevo for transactional report links. Its free plan supports a verified individual sender without buying a domain. This differs from the providers named in the brief. See [the provider comparison and trade-offs](ARCHITECTURE.md#why-brevo-for-report-email). The local Express server retains the original Resend integration.

Production delivery was verified on 2026-12-19 through a Gmail inbox and a working report link. For a fresh deployment, in the Worker settings store BREVO_API_KEY and EMAIL_FROM as secrets. EMAIL_FROM must be a verified bare sender address. The report page enables delivery automatically when both are present. A verified Resend configuration is also supported as an alternative. Never commit provider credentials.

The Worker sends only the fixed report link and standard message to the address entered. D1 limits requests to six per IP per hour, three send attempts per recipient per UTC day and 90 total attempts per UTC day. Failures count towards the limit. The UI reports provider acceptance separately from saving the contact. The link remains available if delivery fails.
