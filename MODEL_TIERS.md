# Task fit hypotheses

1 means basic, 2 balanced and 3 frontier. Read left to right as chat, extraction, summary, code, retrieval QA and agent. These are editorial screening decisions using provider positioning and capability descriptions. They are not measured accuracy or a guarantee of equivalence.

|Model and source|Chat|Extract|Summary|Code|QA|Agent|Judgment|
|---|---|---|---|---|---|---|---|
|[GPT-6.3 Astra](https://developers.openai.com/api/docs/models/gpt-6.3-astra)|3|3|3|3|3|3|Flagship baseline for ambiguous work|
|[GPT-6.2 Sol](https://developers.openai.com/api/docs/models/gpt-6.2-sol)|2|3|3|2|3|2|Structured and bounded tasks only at the highest tier|
|[GPT-6.1 Terra](https://developers.openai.com/api/docs/models/gpt-6.1-terra)|2|2|2|2|2|2|General work with human review|
|[GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna)|1|2|1|1|1|1|Narrow labels over multi-turn reasoning|
|[Claude Opus 5.5](https://platform.claude.com/docs/en/about-claude/pricing)|3|3|3|3|3|3|Long-running coding and tool use|
|[Claude Sonnet 5.5](https://platform.claude.com/docs/en/about-claude/pricing)|2|3|3|3|3|2|Strong code and retrieval with agent supervision|
|[Claude Haiku 5.5](https://platform.claude.com/docs/en/about-claude/pricing)|1|2|2|1|1|1|High throughput labels and short summaries|
|[Gemini 4 Carbon](https://aistudio.google.com/docs/models/gemini-4-carbon)|3|3|3|3|3|3|Top generalist in the Carbon family comparison|
|[Gemini 4 Neon](https://aistudio.google.com/docs/models/gemini-4-neon)|2|3|3|2|3|2|Reserve highest rating for constrained text and retrieval|
|[Gemini 4 Hydrogen](https://aistudio.google.com/docs/models/gemini-4-hydrogen)|2|2|2|1|2|2|Prefer bounded context over novel code|
|[Mistral Large 4](https://mistral.ai/pricing)|2|2|3|2|2|2|Document synthesis with review on actions|
|[Mistral Small 4](https://docs.mistral.ai/models/mistral-small-4-0-26-03)|1|2|2|1|2|1|Document Q&A and summaries with references|
|[Ministral 3 3B](https://docs.mistral.ai/models/ministral-3-3b-25-12)|1|1|1|1|1|1|Small footprint for low-risk tasks|
|[DeepSeek V4 Pro](https://api-docs.deepseek.com/quick_start/pricing)|2|2|2|3|2|2|Reasoning for code, evaluate agent loops separately|
|[DeepSeek V4.1 Flash](https://api-docs.deepseek.com/quick_start/pricing)|1|2|2|1|2|2|Improved agent handling with supervision|
|[GPT OSS 120B](https://console.groq.com/docs/models)|2|2|2|2|2|2|Larger open model for bounded general work|
|[Qwen3.8 27B (preview)](https://console.groq.com/docs/models)|1|2|2|1|2|1|Preview risk limits deployment confidence|
|[GPT OSS 20B](https://console.groq.com/docs/models)|1|2|1|1|1|1|Small open model for simple extraction|

Where evidence is thin, especially for cross-provider ranking, require a holdout set. Compare exact matches for extraction, grounded citations for QA, passing tests for code, completion and unwanted actions for agents, and blinded preference for chat and summaries. Include p95 latency and retries before approving a change.