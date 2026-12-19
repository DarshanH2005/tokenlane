# Build log

Session record from Codex. Confirm the release date before assigning the official day number. Elapsed tool time excludes candidate effort.

## Day 1 — 2026-12-18
**Hours worked:** Candidate time unconfirmed
**Shipped today:** Local calculator, intake and mail integrations, report storage, share cards, CI workflow, tests, demo and documentation.
**Learned:** Groq disallows stacking batch and cache discounts. DeepSeek lists two direct options.
**Stuck on:** Initially lacked live provider keys and a public deployment.
**Tomorrow:** Verify provider integrations and compare one report against an actual invoice.


Deployment update (2026-12-18) — Published the Pages fallback and the production Worker on the Free plan. Installed the D1 schema and tested the deployed report, PNG, private lead storage and Workers AI extraction. The first HTTPS check failed while the new subdomain provisioned, then passed. Removed the test lead. Email delivery remains unconfigured.

## Day 2 — 2026-12-19
**Hours worked:** Candidate time unconfirmed
**Shipped today:** Documented Brevo as the production email provider and updated the system diagram to reflect the deployed Worker and D1 database.
**Learned:** A free test sender can still prevent reviewers from receiving reports. Brevo supports an individual sender without a custom domain, with the trade-off that it may rewrite the sender address. The provider comparison is in ARCHITECTURE.md.
**Stuck on:** Production email was disabled at the time of this check. The automated tests simulate provider responses.
**Tomorrow:** Verify delivery to a controlled inbox and confirm that the link opens the intended report.


**Delivery verification (2026-12-19)** The first live test saved the report but failed before Brevo received a request. A minimal local Workers test reproduced the unsupported redirect mode. Switched to manual redirect handling and kept the non-2xx rejection check so the API key is never forwarded to a redirect target. The production retry reached the test Gmail inbox. The email button opened the matching report over HTTPS.
