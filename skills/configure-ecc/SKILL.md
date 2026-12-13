---
name: configure-ecc
description: "Run the conversational ECC setup wizard inside the current harness: inventory the install, collect scope (user/project/local) and hook mode (off/minimal/standard/strict) in Claude Code, use Codex's native plugin lifecycle, or install the project surface under ./.kimi-code, then preview, apply, and verify. Use when installing, updating, reconfiguring, or repairing an ECC installation, changing hook profiles, or moving ECC between install scopes."
metadata:
  origin: ECC
---

# Configure ECC

Inventory the current harness, preview supported changes, confirm once, apply
the explicit choices, and verify before reporting success. Use `ecc setup` or
`npx ecc-universal setup` in a human terminal.

## Required workflow

- **Claude Code:** Read [inventory and preview](references/claude-wizard.md),
  then [apply and verification](references/claude-verification.md). Ask exactly
  one scope question and one hook-mode question. Preserve existing installations
  until the owner reports a valid migration plan.
- **Codex or Kimi:** Read [provider setup](references/provider-setup.md). Use
  the provider's supported lifecycle and report its actual hook capabilities.
- Never invoke an interactive wizard through a non-TTY harness shell. Use the
  documented explicit arguments and JSON results.
- Show the welcome only after the installed state matches the confirmed plan.

## Selective installations and source catalog

For standalone selection requests, read the [selection guide](references/summary.md)
and [selection examples](references/code-examples.md). The
[framework catalog](references/summary-1.md) and
[content/API catalog](references/summary-2.md) retain the available skill groups.
Use the [installation report](references/summary-3.md) after verification.

The installer owns source and destination paths. Core sources live under
`$ECC_ROOT/.agents/skills/<skill-name>`; niche sources live under
`$ECC_ROOT/skills/<skill-name>`. Do not clone a fixed temporary directory or
copy plugin components by hand.
