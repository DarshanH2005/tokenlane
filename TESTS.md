# Verification

Run npm ci then npm test on Node 24. No credentials required.

tests.ts covers each case separately.

1. Standard input and output cost
2. Nine reads and a premium write
3. Short prefix rejection
4. Batch on remaining spend
5. Groq batch exclusion
6. Strict quality blocks routing
7. All catalog entries and quality floors reconcile without double counting, including commitment and route exclusivity
8. Two-line aggregation
9. Valid inferred fields
10. Unknown model rejection
11. Percentage overflow rejection
12. Invalid inference key rejection
13. Public metadata rejection
14. Reject incomplete multi-job extraction
15. Flag an unmentioned proxy model
16. Enforce the coding floor on the pilot route
17. Weight pilot traffic and apply the commitment once
18. Report zero savings on unaffordable upgrades
19. Reconcile 828 combinations of 23 options, six tasks, three floors and two pilot states
20. Exercise provider thresholds and block rounding
21. Verify Large 4 rates
22. Isolate overnight timing and mark default token estimates

api.test.ts runs an isolated in-memory HTTP workflow with simulated OpenAI and Resend responses. It checks success, malformed output, email link, private lead separation and a seventh blocked request.

## Production browser check

Install Chrome and run npx playwright install ffmpeg followed by node demo.mjs. This overwrites four screenshots and the recording, uses one live AI request and saves a synthetic public report. Override DEMO_URL to target a different deployment with AI enabled.

On 19 December 2026 the example returned two jobs and two proxy flags. The routing pilot persisted after reload, the [saved report](https://tokenlane.tokenlane.workers.dev/r/7230df8c-169e-4a7c-9a3c-946e25148679) reopened, the social image returned PNG and the report fit a 390-pixel viewport. The [mobile Lighthouse summary](docs/lighthouse.json) records one production homepage run. Scores may vary with network and device conditions.

## Worker smoke test

Run node smoke.mjs http://127.0.0.1:8787 --test-lead against a local Worker with the schema installed. It writes a sample report, rejects a report containing an email, verifies the retrieval API, checks social tags and PNG dimensions, and confirms that a synthetic lead stays private. Use --test-lead only with outbound email disabled. Optional --ai requests one live extraction against the configured quota. The smoke test writes persistent sample records.

email.test.ts runs with npm test. Three isolated cases check the Brevo recipient and link, no dispatch without configuration or quota, and honest results after provider rejection. All network calls in these tests are mocked.

## Production email check (2026-12-19)

Submitted the sample report through the live form with alerts and callbacks off. Confirmed the queued state, Gmail inbox delivery and the HTML button’s final HTTP 200 response at the matching report URL. The automated tests use mocks and do not send email. Repeat the inbox check after rotating the sender or key.
