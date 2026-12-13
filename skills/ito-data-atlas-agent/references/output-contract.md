# Data Atlas output contract

## Structured output contract

Return JSON-compatible data with stable top-level fields:

```yaml
status: ready | partial | blocked
objective: <normalized research objective>
sources:
  - id: <stable identifier>
    url: <source URL when available>
    publisher: <publisher>
    retrieved_at: <ISO-8601 timestamp>
    supports: [<claim ids>]
    caveats: [<freshness, conflict, or quality caveats>]
    access_mode: anonymous | authenticated | local
    response_contract: <contract version or SDK response type>
access_gates:
  public_sources: ready | partial | blocked
  ito_read: ready | blocked
candidate_spec:
  underliers: []
  parameters: {}
  facts: []
  inferences: []
  conflicts: []
  missing_evidence: []
approval_required: []
errors:
  - code: <stable non-secret code>
    message: <redacted explanation>
    retryable: true | false
next_safe_action: <one read-only or human-review step>
```

Use `blocked` when the requested result depends on unavailable authentication,
an undocumented interface, or missing required evidence. Use `partial` only
when the returned claims remain useful and each omission is explicit.

Sources: [Itô public API](https://compute.itomarkets.com/docs/public-api) and [ito-markets SDK](https://pypi.org/project/ito-markets/).
