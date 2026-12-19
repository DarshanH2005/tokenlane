# Retrospective

Draft prepared by Codex from the repository and deployment checks. The candidate should review the account and replace the provisional ratings with a personal assessment.

## 1. Hardest bug

The report page could save a visitor’s details and still fail to deliver the email. The original automated tests passed because they replaced the network call with a simulated provider response. That made it tempting to investigate sender verification first. The better clue was that the failed live attempt had left a saved report and no corresponding request at Brevo. That narrowed the search to the code between persistence and dispatch.

A small local Worker reproduced the exception while constructing the outbound request. The redirect mode used by the client was unsupported in this runtime. Simply following redirects would have created another problem because the request carries a provider credential. The correction sets redirect handling to manual and treats every response outside the successful range as a failure. This keeps the key on the original request.

The production retry appeared in the controlled Gmail inbox. Clicking its button opened the same saved report over HTTPS. The distinction matters for future tests. A provider acceptance response proves a handoff, while the inbox and destination check verify what the customer actually experiences.

## 2. Decision reversed

The first routing design treated twenty percent of a workload as easy extraction work. It sounded plausible for a support application where some requests are just labels. The calculator, however, only knows the task the buyer selected. It has no evidence that a fifth of a coding workload consists of classification requests.

A concrete counterexample came from 100,000 code requests on GPT OSS 120B with a balanced quality requirement. The original filter admitted GPT-6 Luna because its extraction rating was two. Its coding rating was one. The report could therefore recommend a route that broke the buyer’s stated constraint even though the arithmetic reconciled perfectly.

The revised design lets a buyer opt into a limited migration. Both sides must meet the floor for the actual task. The pilot keeps eighty percent on the current model and prices the rest on an eligible alternative. A buyer comparing a full switch sees that separately. For frontier requirements and multi-step agents the pilot is unavailable. A regression test preserves the coding example. The remaining question for a real buyer is whether the proposed model passes a replay of their own traffic.

## 3. Prompt evolution

The first instructions asked the extractor to return one line per distinct job. The assignment’s support example was a better test than a list of already structured workloads. It mixed a model family, a monthly chat count, a description of the system prompt and a nightly ticket tagger in one sentence. The live response contained the 40,000 chats but lost the 200,000 tickets. It also presented GPT-6.2 Sol as if the buyer had named that specific model.

The next version enumerated jobs in source order, included a two-job example and supplied detected workload counts separately. That recovered the missing volume. A second error then became visible. The extractor had assigned both jobs a hundred percent delayed traffic. That would produce a convincing savings figure for making live support customers wait overnight.

The final version separates scheduling from volume frequency and checks chat timing during review. The deployed response kept chat at zero percent delayed and classification at a hundred percent. It flagged both model choices. The second volume remains editable because a nightly process could handle a monthly backlog or a fresh batch every night. PROMPTS.md preserves the actual test and result.

## 4. AI assistance and mistakes

OpenAI Codex read the brief, researched rates, implemented the browser interface and backend, wrote the tests, prepared the documentation and operated deployment and browser checks. The candidate handled account access and sender verification. Workers AI has a different role inside the product. It translates a description into editable inputs. The arithmetic, eligibility rules and public report validation run in TypeScript.

One Codex mistake was applying cache savings before batch discounts across every provider. The totals still balanced because the same mistaken assumption appeared throughout the calculation. Checking Groq’s caching guidance exposed the issue. The regression case now sends all traffic to batch and requires zero cache savings on that traffic. A second mistake was trusting an extraction rating when evaluating code generation. The test suite now crosses all six tasks with every model, quality setting and pilot state.

Those checks verify internal consistency. They cannot establish that a cheaper model delivers acceptable answers for a particular buyer. The catalog therefore links the capability evidence separately from prices and describes the scores as hypotheses. Customer interviews and a benchmark using representative requests remain outstanding.

## 5. Self-assessment

Provisional reviewer scores for candidate confirmation.

**Discipline — 5/10.** The repository records dated releases and repeatable checks. The short commit history and missing time records leave the daily process poorly evidenced. A dated log at the end of each working session would make reconstruction unnecessary.

**Code quality — 8/10.** One cost engine serves the interface and share cards. Strict validation and the combination tests protect important invariants. The email incident shows where simulated network tests still leave a runtime gap.

**Design sense — 7/10.** Editable assumptions appear before the report, and the narrow viewport check catches horizontal overflow. The interface still asks visitors to understand token lengths and repeated prefixes. A usability session should test whether they can estimate those values unaided.

**Problem-solving — 8/10.** Isolating the Worker request failure and replaying the original two-job example produced observable fixes. The count heuristic still risks rejecting descriptions that repeat a volume.

**Product thinking — 6/10.** A limited routing trial gives buyers a practical way to compare migration risk with savings. The commitment assumption and conversion model still need evidence from real buyers. Three interviews would help identify which objections deserve priority.
