# Configure Everything Claude Code (ECC)

An interactive, step-by-step installation wizard for the Everything Claude Code project. Uses `AskUserQuestion` to guide users through selective installation of skills and rules, then verifies correctness and offers optimization.

## When to Activate

- User says "configure ecc", "install ecc", "setup everything claude code", or similar
- User wants to selectively install skills or rules from this project
- User wants to verify or fix an existing ECC installation
- User wants to optimize installed skills or rules for their project

## Prerequisites

This skill must be accessible to Claude Code before activation. Two ways to bootstrap:
1. **Via Plugin**: `/plugin install ecc@ecc` — the plugin loads this skill automatically
2. **Manual**: Copy only this skill to `~/.claude/skills/configure-ecc/SKILL.md`, then activate by saying "configure ecc"

---

## Step 0: Inventory the supported installation

Use the current harness route from the skill entrypoint. Inspect the existing installation before choosing a native plugin or standalone selective install:

[See code example 1 in `code-examples.md`]

The installer resolves its own package root. Retain `ECC_ROOT` only as a description of that source, never as a fixed temporary path.

If inventory fails, report the owner error and preserve the installation. Do not fall back to untracked file copies.

---

## Step 1: Reuse the selected scope

For the managed Claude plugin, reuse the single scope choice from the wizard. For a separate standalone selective install, establish its supported target explicitly:

[See code example 2 in `code-examples.md`]

The existing selection vocabulary describes these destinations; let the installer plan their actual paths:
- User-level: `TARGET=~/.claude`
- Project-level: `TARGET=.claude` (relative to current project root)
- Mixed layout: user and project components require separate reviewed plans; do not install the same managed plugin into multiple scopes.

Ask the installer for a dry-run plan; do not create target directories manually:

[See code example 3 in `code-examples.md`]

---

## Step 2: Select & Install Skills

### 2a: Choose Scope (Core vs Niche)

Default to **Core (recommended for new users)** — select `.agents/skills/*` plus `skills/search-first/` through the installer for research-first workflows. This bundle covers engineering, evals, verification, security, strategic compaction, frontend design, and Anthropic cross-functional skills (article-writing, content-engine, market-research, frontend-slides).

Use `AskUserQuestion` (single select):

[See code example 4 in `code-examples.md`]

If the user chooses niche or core + niche, continue to category selection below and only include those niche skills they pick.

### 2b: Choose Skill Categories

There are 7 selectable category groups below. The detailed confirmation lists that follow cover 45 skills across 8 categories, plus 1 standalone template. Use `AskUserQuestion` with `multiSelect: true`:

[See code example 5 in `code-examples.md`]

### 2c: Confirm Individual Skills

For each selected category, print the full list of skills below and ask the user to confirm or deselect specific ones. If the list exceeds 4 items, print the list as text and use `AskUserQuestion` with an "Install all listed" option plus "Other" for the user to paste specific names.

**Category: Framework & Language (25 skills)**

---

Continue with the catalogs and report linked from the skill entrypoint. Native plugin setup uses the separate Claude/provider references; these selection notes do not replace that workflow.
