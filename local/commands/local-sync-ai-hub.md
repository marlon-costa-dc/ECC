---
name: local-sync-ai-hub
description: Preview and apply the canonical AI Hub deployment, then verify MCP runtime and client discovery.
---

# /local-sync-ai-hub

Use the AI Hub deployment service to regenerate and apply the configured agent surfaces in one transaction. The deployment reads the workspace's agent catalog; do not duplicate client paths or maintain a list of per-client generator scripts here.

## Usage

```text
/local-sync-ai-hub
```

## Steps

1. Preview the configured deployment with `ai-hub deploy --scope all --dry-run`.
2. Review the preview before applying it. Deployment can also admit the runtime and activate configured services; it changes the configured host.
3. When host deployment is authorized, run `ai-hub deploy --scope all`. From the governed AI Hub checkout, `make deploy` invokes the same owner.
4. Run `ai-hub mcp --action doctor` to verify the installed runtime, dependencies, routes, and bridge.
5. Run `ai-hub validate-agent-mcp-detection` to verify the clients' real MCP discovery.
6. Run `node tests/local/ai-hub-schema.test.js` for the repository schema contract.

## Verification

Both MCP commands must exit successfully. Review the doctor's `checked` and `unavailable` route counts: a report with zero checked routes does not prove live connectivity.

`npm run test:ai-hub` runs the two MCP diagnostics on demand. Run it on a configured host. The generic repository CI validates code and schemas without deploying agent configuration onto the runner.

## Source and revision

- Owner: [AI Hub deployment service](https://github.com/datacosmos-br/ai-hub/blob/8f810c9c45ad8f3fa2c8ab58d322d234df2f79c1/src/ai_hub/services/deploy_agents.py).
- Revision: 1.1, 2026-12-13.
- Author: Marlon Costa <marlon.costa@datacosmos.com.br>.
