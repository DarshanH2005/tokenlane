# Text inference in USD

Standard short-context text rates checked 2026-12-19. Each cache line belongs to the model above it. Ordinary misses cost the input rate unless a write premium applies. A zero batch discount means the calculator assumes no credit. Where a cache price is unavailable, the ordinary input rate is shown for budgeting. Confirm availability and contractual terms before switching.

## OpenAI

- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-19
- Prompt caching: write $10 / read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-19
- Batch discount modeled for GPT-6.3 Astra is 50%. Minimum modeled prefix is 1024 tokens.

- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-19
- Prompt caching: write $2.5 / read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-19
- Batch discount modeled for GPT-6.2 Sol is 50%. Minimum modeled prefix is 1024 tokens.

- GPT-6.1 Terra: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-19
- Prompt caching: write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-19
- Batch discount modeled for GPT-6.1 Terra is 50%. Minimum modeled prefix is 1024 tokens.

- GPT-6 Luna: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-19
- Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-19
- Batch discount modeled for GPT-6 Luna is 50%. Minimum modeled prefix is 1024 tokens.

[Cache rules](https://developers.openai.com/api/docs/guides/prompt-caching) — Uses the 30-minute write option.

## Anthropic

- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- Prompt caching: write $10 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- Batch discount modeled for Claude Fable 5.2 is 50%. Minimum modeled prefix is 512 tokens.

- Claude Opus 5.5: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- Prompt caching: write $5 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- Batch discount modeled for Claude Opus 5.5 is 50%. Minimum modeled prefix is 512 tokens.

- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- Prompt caching: write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- Batch discount modeled for Claude Sonnet 5.5 is 50%. Minimum modeled prefix is 512 tokens.

- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-19
- Batch discount modeled for Claude Haiku 5.5 is 50%. Minimum modeled prefix is 512 tokens.

[Cache rules](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) — Uses five-minute writes.

## Google

- Gemini 4 Carbon: input $4 / output $20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-19
- Prompt caching: write $4 / read $0.2 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-19
- Batch discount modeled for Gemini 4 Carbon is 50%. Minimum modeled prefix is 4096 tokens.

- Gemini 4 Neon: input $3 / output $15 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-19
- Prompt caching: write $3 / read $0.15 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-19
- Batch discount modeled for Gemini 4 Neon is 50%. Minimum modeled prefix is 4096 tokens.

- Gemini 4 Hydrogen: input $1.5 / output $7.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-19
- Prompt caching: write $1.5 / read $0.075 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-19
- Batch discount modeled for Gemini 4 Hydrogen is 50%. Minimum modeled prefix is 4096 tokens.

- Gemini 3.5 Flash-Lite: input $0.3 / output $2.5 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-19
- Prompt caching: write $0.3 / read $0.03 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-19
- Batch discount modeled for Gemini 3.5 Flash-Lite is 50%. Cache credit disabled.

[Cache rules](https://ai.google.dev/gemini-api/docs/caching) — Uses implicit caching on Gemini 4. Excludes the future January 2027 write premium. Flash-Lite explicit caching needs a storage duration to price its $1 per million tokens per hour.

## Mistral

- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-19
- Prompt caching: write $0.7 / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-19
- Batch discount modeled for Mistral Large 4 is 50%. Minimum modeled prefix is 64 tokens.

- Mistral Small 4: input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-19
- Prompt caching: write $0.15 / read $0.15 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-19
- Batch discount modeled for Mistral Small 4 is 50%. Cache credit disabled.

- Mistral 5 Flash (preview): input $0.21 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-19
- Prompt caching: write $0.21 / read $0.025 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-19
- Batch discount modeled for Mistral 5 Flash (preview) is 0%. Minimum modeled prefix is 64 tokens.

- Mistral 5 Nano (preview): input $0.105 / output $0.3 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-19
- Prompt caching: write $0.105 / read $0.0125 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-19
- Batch discount modeled for Mistral 5 Nano (preview) is 0%. Minimum modeled prefix is 64 tokens.

- Ministral 3 3B: input $0.1 / output $0.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-19
- Prompt caching: write $0.1 / read $0.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-19
- Batch discount modeled for Ministral 3 3B is 50%. Cache credit disabled.

[Cache rules](https://docs.mistral.ai/inference/conversations/advanced/prompt-caching) — Round down to 64-token blocks. Use the [Large 4 card](https://docs.mistral.ai/models/mistral-large-4) and API pricing table for the $0.70 input rate. Exclude unconfirmed preview discounts. Apply [batch pricing](https://docs.mistral.ai/inference/batch-processing) separately from cache savings.

## DeepSeek

- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-19
- Prompt caching: write $1.32 / read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-19
- Batch discount modeled for DeepSeek V4 Pro is 0%. Assumes an eligible prefix.

- DeepSeek V4.1 Flash: input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-19
- Prompt caching: write $0.3 / read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-19
- Batch discount modeled for DeepSeek V4.1 Flash is 0%. Assumes an eligible prefix.

- DeepSeek V4.1 Flash 1017 (via Mistral): input $0.3 / output $1.2 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-19
- Prompt caching: write $0.3 / read $0.007 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-19
- Batch discount modeled for DeepSeek V4.1 Flash 1017 (via Mistral) is 50%. Minimum modeled prefix is 64 tokens.

[Cache rules](https://api-docs.deepseek.com/guides/kv_cache) — Use peak rates on direct requests. Weekday peak windows are 01–04 and 06–10 UTC excluding Chinese public holidays. Off-peak rates halve the token bill. The [direct catalog](https://api-docs.deepseek.com/quick_start/pricing) lists two options. The third entry is a [Mistral-hosted snapshot](https://docs.mistral.ai/models/deepseek-v4-flash-1017) with separate pricing and Mistral cache rules. Retired aliases are excluded.

## Groq

- GPT OSS 120B: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-19
- Prompt caching: write $0.33 / read $0.165 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-19
- Batch discount modeled for GPT OSS 120B is 50%. Assumes an eligible prefix.

- Qwen3.8 27B (preview): input $0.8 / output $4 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-19
- Prompt caching: write $0.8 / read $0.8 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-19
- Batch discount modeled for Qwen3.8 27B (preview) is 0%. Cache credit disabled.

- GPT OSS 20B: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-19
- Prompt caching: write $0.17 / read $0.085 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-19
- Batch discount modeled for GPT OSS 20B is 50%. Assumes an eligible prefix.

[Cache rules](https://console.groq.com/docs/prompt-caching) — Apply cache savings to synchronous GPT OSS traffic only. [Batch jobs](https://console.groq.com/docs/batch) use the undiscounted base.

The scenario assumes nine warm reads per complete ten requests. Remaining requests are misses. Only repeated input pays any write premium. Groq and direct DeepSeek assume the supplied share already qualifies for reuse. A one-token internal threshold enables that scenario without asserting a vendor minimum.
