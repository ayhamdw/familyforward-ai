# Costs and pricing

Prices read from the providers' public pages on **December 25, 2026**. Prices change; read the pages again before quoting them.

**Every token count and cost below is an estimate.** No Claude API key exists for this project, so no request was sent, no tokens were counted by the API and no bill was seen. Character counts are measured from the code; the conversion to tokens is an assumption.

## 1. Claude API price

Source: [Anthropic pricing page](https://platform.claude.com/docs/en/about-claude/pricing), read 2026-12-25. US dollars per million tokens.

| Model | API id | Input | Output |
|---|---|---|---|
| Claude Haiku 5.5 (prompts up to 100,000 tokens) | `claude-haiku-5-5` | $0.10 | $0.50 |
| Claude Sonnet 5.6 | `claude-sonnet-5-6` | $2 | $10 |
| Claude Opus 5.6 | `claude-opus-5-6` | $4 | $20 |

No model has been chosen: `ANTHROPIC_MODEL` is empty. Prompt caching and batch discounts are not used by the code and are not assumed here.

## 2. Tokens per plan (estimate)

**Measured:** the prompt that `buildPrompt` produces for the 30 evaluation profiles (instructions plus request) is about 6,000 to 6,700 characters. The library plan the mock generator returns is about 1,900 to 4,700 characters, depending on days and language. An AI-written plan could be longer or shorter.

**Assumed:** characters per token.

| Case | English, Spanish and JSON | Arabic letters |
|---|---|---|
| Low | 4 | 3 |
| Middle | 3.5 | 2 |
| High | 3 | 1.2 |

**Estimated tokens, middle case** (low to high in brackets):

| Plan | Input | Output |
|---|---|---|
| English, 3 days | 1,810 (1,590 to 2,110) | 850 (740 to 990) |
| English, 5 days | 1,820 (1,600 to 2,130) | 1,190 (1,050 to 1,390) |
| Spanish, 5 days | 1,840 (1,610 to 2,150) | 1,280 (1,120 to 1,490) |
| Arabic, 3 days | 1,900 (1,590 to 2,410) | 1,010 (740 to 1,520) |
| Arabic, 5 days | 1,930 (1,610 to 2,440) | 1,440 (1,050 to 2,160) |
| Average over the 30 profiles | 1,840 (1,590 to 2,210) | 990 (820 to 1,260) |

**Not included:** thinking tokens. See the warning in section 4.

## 3. Cost per plan (estimate)

One API call, average profile (the largest 5-day plan in brackets):

| Model | Low | Middle | High |
|---|---|---|---|
| Haiku 5.5 | $0.0006 ($0.0008) | $0.0007 ($0.0010) | $0.0009 ($0.0014) |
| Sonnet 5.6 | $0.011 ($0.015) | $0.014 ($0.019) | $0.017 ($0.028) |
| Opus 5.6 | $0.023 ($0.030) | $0.027 ($0.038) | $0.034 ($0.056) |

The service retries once after a bad answer, so a plan can cost up to two calls, and it pays for both even when the parent ends up with the ready-made plan.

### Per month (estimate)

Assumptions, none measured: 1.5 children per family, one plan per child per week (6.5 plans per family per month), 1.2 calls per plan, middle token case.

| Families | Plans a month | Haiku 5.5 | Sonnet 5.6 | Opus 5.6 |
|---|---|---|---|---|
| 1 | 6.5 | $0.005 | $0.11 | $0.21 |
| 100 | 650 | $0.53 | $10.57 | $21.14 |
| 500 | 3,250 | $2.65 | $52.85 | $105.70 |
| 1,000 | 6,500 | $5.30 | $105.70 | $211.40 |

With `LLM_PROVIDER=mock` (the default) the AI cost is $0, and the plans are not AI-written.

The daily limit (`PLAN_DAILY_LIMIT`, default 5 per parent) caps misuse per account. It does not cap the total bill. Set a spending limit in the Anthropic console before turning AI on.

## 4. Check these before turning AI on

These come from reading the code against the providers' pages. None has been tested with a real model.

1. **Thinking tokens.** The current Haiku, Sonnet and Opus models [think by default](https://platform.claude.com/docs/en/build-with-claude/thinking) when a request does not say otherwise, and thinking is billed as output. The code does not set it. Real costs can be well above the tables.
2. **Output cap.** Thinking also counts against `max_tokens`, which the code sets to 4,000. The plan alone may need up to about 2,300 tokens (high case). If thinking uses the rest, the answer is cut off and the parent gets the ready-made plan, and the call is still billed.
3. **Time limits.** The API allows 20 seconds per call and may call twice. The app gives up after 30 seconds and builds its own ready-made plan, while the server may still save a plan.

## 5. Hosting

Read 2026-12-25.

| Service | Free plan | First paid step | Source |
|---|---|---|---|
| Render (API) | $0, 512 MB RAM. [Sleeps after 15 minutes without traffic](https://render.com/docs/free) and takes about a minute to wake | $7 a month (512 MB); next $25 (2 GB) | [render.com/pricing](https://render.com/pricing) |
| MongoDB Atlas (database) | $0, 512 MB storage | Flex, $0.01 an hour, up to $30 a month, 5 GB | [mongodb.com/pricing](https://www.mongodb.com/pricing) |
| Resend (sign-in email) | $0, 3,000 emails a month, 100 a day | Pro, $20 a month, 50,000 emails | [resend.com/pricing](https://resend.com/pricing) |
| Expo (app builds) | $0, up to 15 Android builds as build credit | Starter, $19 a month plus usage | [expo.dev/pricing](https://expo.dev/pricing) |

Not priced here: a domain for the email sender, a Google Play developer account, staff time, translation review and professional review. The last three are likely to cost far more than hosting.

### What this means (estimate)

- **Free plans are enough to try the app**, but not good for a pilot: after a quiet spell the server takes about a minute to wake, longer than the app waits, so the first parent gets the plan built on the phone.
- **Small pilot:** Render at $7 a month, other services free. About **$7 a month** plus any AI cost.
- **About 1,000 families:** Render $25, Atlas Flex up to $30 and Resend Pro $20 gives up to about **$75 a month** plus AI cost. No load test has been run, so these sizes are a guess.
- **Email limit:** 100 a day on the free plan. Signing up more families than that on one day needs the paid plan.
- **Storage:** roughly 0.5 MB per family per year (about 6 KB per plan, assumed). Old plans are never removed automatically, so the free 512 MB holds on the order of 1,000 family-years.

## 6. Pricing for organizations

**No price has been set, and none has been discussed with any organization.** Families never pay.

As a floor for a future price, the estimated AI cost per family per **year** (same assumptions as section 3) is about $0.06 with Haiku 5.5, $1.27 with Sonnet 5.6 and $2.54 with Opus 5.6, before thinking tokens. A price also has to cover hosting, support, content review and translation, which this project has not costed.
