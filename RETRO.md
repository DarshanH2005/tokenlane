# Retrospective evidence — candidate draft pending

## 1. Hardest bug

The initial formula applied batch pricing after cache savings on every provider. Reviewing Groq’s prompt caching FAQ revealed that batch traffic already gets its discount. The fix limits Groq cache credits to synchronous traffic and computes the batch reduction on the original delayed slice. The regression test sets batch to 100% and requires zero cache savings. The reconciliation test alone could miss this error because a mathematically balanced estimate can still use an invalid commercial assumption.

## 2. Decision reversed

The implementation began with a uniform discount order. The Groq exception required a provider-specific rule. Describe any further decisions you personally revisit during testing.

## 3. Prompt evolution

Current fixture to try live: “40k chats a month on Sol, plus 200k tickets tagged nightly.” Check whether the extractor multiplies the monthly volume by 30 or carries the model incorrectly. No live prompt failure has been observed yet. Keep the original response before revising.

## 4. AI assistance

OpenAI Codex read the assignment, researched provider documentation, wrote the application, tests and documentation drafts, and recorded the browser demonstration. Codex initially stacked Groq discounts incorrectly and corrected this after checking provider documentation. The integration test simulates provider responses. Personal verification and any additional corrections should be documented here.

## 5. Self-assessment

Candidate to score discipline, code quality, design sense, problem-solving and product thinking with evidence. Expand all five sections to 150–400 words each after completing the work.