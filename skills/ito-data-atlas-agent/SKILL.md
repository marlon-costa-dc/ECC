---
name: ito-data-atlas-agent
description: Design source-grounded Data Atlas style agents for Itô basket research, market discovery, parameter drafting, and human-in-the-loop editing. Use for architecture and read-only workflow planning, not live order execution.
metadata:
  origin: ECC
---

# Itô Data Atlas Agent

Design a background research agent that discovers data sources, drafts a basket,
and returns editable parameters with evidence to a human editor. Never execute
orders or treat a draft as authorization.

## Discovery

Trigger examples: "discover data sources", "draft a basket", and
"background research agent". Exclude trading, provisioning, publication, and outreach.

## Required workflow

1. Read the [access contract](references/access-contract.md) before selecting
   an API, SDK, credential, or authentication flow. It separates market-data
   reads from compute credentials. Read [authentication and recovery](references/authentication.md)
   before any credential handoff or retry.
2. Read the [research contract](references/research-contract.md) before collecting
   data or returning a result. Preserve provenance, privacy, source uncertainty,
   structured output, and human confirmation for later state changes.
3. Use a research collector, basket drafter, risk reviewer, and human editor.
   Return to the originating agent with one next safe action.

Report unavailable access or undocumented behavior explicitly. Never invent an
endpoint, successful response, or execution capability.
