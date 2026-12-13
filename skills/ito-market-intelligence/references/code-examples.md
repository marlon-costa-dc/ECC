# Output Contract and Examples

## Output Contract

Default to a compact brief containing `retrieved_at`, source links,
source-provided timestamps, freshness caveats, facts, market-implied signals,
interpretation, and actionable open questions. End with:

```text
This is market intelligence, not investment or trading advice.
```

If access is missing, say:

```text
Itô live basket/API data requires gated access. Request an ITO_API_KEY before
using Itô-backed reads.
```

Source: [ECC hardened read client contract](https://github.com/affaan-m/ECC/commit/b844a9edb85b5adf440f202c725588de279ecba6).

## Example 1

```text
This is market intelligence, not investment or trading advice.
```

## Example 2

```text
Itô live basket/API data requires gated access. Request an ITO_API_KEY before
using Itô-backed reads.
```
