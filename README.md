# Tokenlane

Tokenlane helps engineers and founders compare monthly LLM bills across six providers. It models changes to token pricing, traffic mix and committed spend, with an editable AI-assisted intake and shareable reports.

[Production](https://tokenlane.tokenlane.workers.dev) · [Local app](http://localhost:4173) · [Demo recording](docs/demo.webm) · [Live portfolio demo](https://darshanh2005.github.io/tokenlane/)

![Entry](docs/entry.png)
![Results](docs/report.png)
![Mobile](docs/mobile.png)

## Production on Cloudflare

[Open Tokenlane](https://tokenlane.tokenlane.workers.dev) to use the Worker, D1 storage and Workers AI. The GitHub Pages link above is a browser-only fallback. Production reports contain public workload inputs. Anyone with the link can read those numbers. Email delivery is disabled. The contact form stores details in a separate table.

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

See ARCHITECTURE.md for limits and TESTS.md for verification. Before submission confirm email delivery, mobile Lighthouse, hosted CI, evidence from real interviews, personal retrospective and multi-day history.
The GitHub Pages demo runs entirely in the browser. URLs contain readable workload data. Server-only features (AI, database, dynamic previews and email) require the Worker or Node deployment.


