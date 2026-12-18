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