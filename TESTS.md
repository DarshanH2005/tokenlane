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

api.test.ts runs an isolated in-memory HTTP workflow with simulated OpenAI and Resend responses. It checks success, malformed output, email link, private lead separation and a seventh blocked request.

Optional demo.mjs exercises Chrome locally. Start the app without credentials, install Playwright ffmpeg with npx playwright install ffmpeg and run node demo.mjs. It overwrites the screenshots and recording and verifies reload, PNG response, narrow viewport and manual fallback.
Run node smoke.mjs http://127.0.0.1:8787 --test-lead against a local Worker with the schema installed. It writes a sample report, rejects a report containing an email, verifies the retrieval API, checks social tags and PNG dimensions, and confirms that a synthetic lead stays private. Use --test-lead only with outbound email disabled. Optional --ai requests one live extraction against the configured quota. The smoke test writes persistent sample records.

email.test.ts runs with npm test. Three isolated cases check the Brevo recipient and link, no dispatch without configuration or quota, and honest results after provider rejection. All network calls in these tests are mocked.

## Production email check (2026-12-19)

Submitted the sample report through the live form with alerts and callbacks off. Confirmed the queued state, Gmail inbox delivery and the HTML button’s final HTTP 200 response at the matching report URL. The automated tests use mocks and do not send email. Repeat the inbox check after rotating the sender or key.
