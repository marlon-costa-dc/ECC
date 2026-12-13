---
name: ito-market-intelligence
description: Research prediction-market events, venues, underliers, liquidity, and news context for Itô basket workflows. Use for read-only market intelligence, API-gated Itô exploration, and source-grounded prediction-market briefings without investment advice or live trading.
---

# Itô Market Intelligence

Use this skill for event discovery, venue comparison, basket theme exploration,
or an Itô API-backed market brief.

## Required workflow

Read the [read-client contract](references/summary.md) before gathering data or
running the bundled client. It defines authentication, timeouts, rate limits,
source freshness, and the output contract. Use the
[response examples](references/code-examples.md) when access is unavailable.

1. Clarify the market theme, venue, geography, and time horizon.
2. Gather cited public sources. Call Itô only when the user requests Itô data
   and a scoped key is already available through the approved secret provider.
3. Run the documented GET-only client from this skill directory. Keep credentials
   out of arguments, logs, reports, and chat.
4. Normalize observations and separate facts, market signals, and interpretation.
5. Return a compact brief with source links, retrieval time, source timestamps,
   missing evidence, and open questions. Report failures instead of inventing data.

Do not place or simulate orders, start compute login, or give investment advice.
