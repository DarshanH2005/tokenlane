# Build log

The six dates below cover December 16–21 after the December 15 notice. All timestamps use IST. Commit windows show when changes landed. Active working time was not tracked.

## Day 1 — 2026-12-16

No project records available. Hours and activity unknown.

## Day 2 — 2026-12-17

No project records available. Hours and activity unknown.

## Day 3 — 2026-12-18
**Hours worked:** Unrecorded. Nine commits between 15:37 and 18:14.

**Shipped today:** Local calculator, intake and mail integrations, report storage, share cards, CI workflow, tests, demo and documentation.
**Learned:** Groq disallows stacking batch and cache discounts. DeepSeek lists two direct options.
**Stuck on:** Initially lacked live provider keys and a public deployment.
**Tomorrow:** Verify provider integrations and compare one report against an actual invoice.


Deployment update (2026-12-18) — Published the Pages fallback and the production Worker on the Free plan. Installed the D1 schema and tested the deployed report, PNG, private lead storage and Workers AI extraction. The first HTTPS check failed while the new subdomain provisioned, then passed. Removed the test lead. Email was still pending at the end of this session.

## Day 4 — 2026-12-19
**Hours worked:** Unrecorded. Four commits between 18:20 and 19:01.

**Shipped today:** Connected Brevo, verified the Gmail report link and redeployed the Worker. Fixed incomplete intake, proxy flags, schedule leakage, task-specific quality filtering and budget handling. Updated the catalog, documentation, screenshots and recording. All 26 tests passed.

**Learned:** The first revised prompt recovered the second job but applied the overnight schedule to live chats. Checking individual fields exposed a pricing error that counting lines alone missed.

**Stuck on:** The first Brevo attempt stopped before reaching the provider. A local Worker reproduced the unsupported redirect mode. Manual redirect handling with rejection of non-success responses fixed delivery without forwarding credentials.

**Tomorrow:** Prioritize buyer interviews, compare a report with a real bill and review the provisional retrospective against personal notes.

## Day 5 — 2026-12-20

No project records available. Hours and activity unknown.

## Day 6 — 2026-12-21

**Hours worked:** Unrecorded.

**Shipped today:** Rechecked all 26 automated tests and verified report creation, retrieval and the social preview against the live Worker. Updated the build record using the repository timestamps.

**Learned:** The live report path worked on a fresh synthetic example. The smoke test excludes email delivery, which was verified separately on December 19.

**Stuck on:** Buyer interviews remain undocumented. Commit timestamps alone cannot establish hours worked.

**Tomorrow:** If the project continues after the deadline, compare estimated savings with a buyer’s invoice and measure how often the AI intake needs corrections.
