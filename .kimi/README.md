# ECC for Kimi Code CLI

> Kimi Code CLI support for ECC (Enhanced Cognitive Controller).

The managed ECC adapter is verified against Kimi Code 0.31.x;
newer provider releases are outside this adapter's verified range.
It does not configure or map provider lifecycle hooks. This scope describes the
ECC adapter, not a claim that every Kimi release lacks hooks.

This fork also retains `kimi.plugin.json`, the optional local hooks installer,
and skill wrappers. Those are separate, operator-selected integrations.
The provider's current plugin and hook APIs require their own verification.

## Overview

This directory contains Kimi Code CLI-specific configuration and tools for ECC:

- **`kimi.plugin.json`** (root) — Plugin manifest for Kimi Code CLI
- **`.kimi/install-hooks.mjs`** — Script to install ECC hooks into `~/.kimi-code/config.toml`
- **`.kimi/MIGRATION.md`** — Guide for migrating from Claude Code to Kimi Code CLI

## Installation

### Managed project adapter

Use the existing ECC installer for the verified project surface:

```bash
bash ./install.sh --target kimi --profile minimal
npx ecc-universal doctor --target kimi
```

It installs instructions, skills, and supporting content under `./.kimi-code/`.
The project installer does not edit `~/.kimi-code/config.toml` or install the
optional hooks below. Native skill discovery and provider configuration remain
owned by Kimi.


### Option 1: Optional fork plugin from the repository

```bash
# Clone ECC
git clone https://github.com/marlon-costa-dc/ECC.git
cd ECC

# Open Kimi from this checkout
kimi
```

Inside Kimi's interactive session, use the documented plugin commands:

```text
/plugins install .
/plugins info ecc
/reload
```

A remote ZIP can be selected with
`/plugins install https://github.com/marlon-costa-dc/ECC/archive/refs/heads/main.zip`.
These are TUI commands, not arguments to the shell executable.
The provider installs a managed copy; reinstall after changing the source.
The manifest remains `kimi.plugin.json`; do not substitute the unrelated
`plugin.json` tool format documented by older Kimi CLI distributions.

### Option 2: Optional fork hooks installer

The separate installer writes hook scripts and an ECC-marked block in
`~/.kimi-code/config.toml`. Review that user-level change and confirm provider
compatibility before running it; it is not part of the managed project adapter:

```bash
node .kimi/install-hooks.mjs
```

This installs hooks into `~/.kimi-code/config.toml`:

- **Session Start**: Print the project `AGENTS.md` excerpt and ECC status
- **PreToolUse (Bash)**: Block the explicitly listed dangerous command patterns
- **PostToolUse (Edit)**: Warn about `console.log` in selected source files
- **Stop**: Print a reminder to use the continuous learning skill
- **PreCompact**: Print a compaction notification

The local scripts do not provide a complete shell security parser, persist a
session summary, or save compaction state. Check the actual event payload and
result in the installed provider before treating an integration as active.

### Option 3: Install Rules to Project

For project-level rules (applied to current project only):

```bash
# Append ECC rules to AGENTS.md (preserves existing content)
echo -e "\n\n# ECC Rules\n" >> AGENTS.md
cat rules/common/coding-style.md rules/common/testing.md rules/common/security.md >> AGENTS.md

# Add language-specific rules
cat rules/typescript/*.md >> AGENTS.md
```

## Usage

After installation, start Kimi Code CLI:

```bash
kimi
```

ECC skills are available via `/skill:` commands:

| Skill | Purpose |
|-------|---------|
| `/skill:ecc-plan` | Create implementation plans |
| `/skill:ecc-code-review` | Review code for quality and security |
| `/skill:ecc-security-scan` | Run security review |
| `/skill:ecc-build-fix` | Fix build and type errors |
| `/skill:tdd-workflow` | Test-driven development |
| `/skill:security-review` | Security checklist |
| `/skill:verification-loop` | Continuous verification |
| `/skill:frontend-patterns` | React/Next.js patterns |
| `/skill:backend-patterns` | API/database patterns |
| `/skill:e2e-testing` | Playwright E2E patterns |

### Agent Delegation

Kimi Code CLI has three built-in subagents. ECC maps its agent workflows to them:

| ECC Agent | Kimi Subagent | Use For |
|-----------|--------------|---------|
| planner | `plan` | Implementation planning, architecture |
| code-reviewer | `explore` | Code review (read-only) |
| security-reviewer | `explore` | Read-only security analysis |
| build-error-resolver | `coder` | Fix build/type errors |
| tdd-guide | `coder` | TDD workflow |
| e2e-runner | `coder` | E2E testing |
| docs-lookup | `explore` | Codebase exploration |

The provider documents `coder` as able to write files and execute commands.
Use `explore` when the task must remain read-only.

Example:

```text
Use plan agent to design the authentication system
Use explore agent to find all files related to user management
Use explore agent to review my recent changes without editing
```

## Hook Runtime Controls

The shared ECC hook runtime uses these environment variables. The separate
`.kimi/install-hooks.mjs` inline scripts do not read them; setting them does not
change those local scripts' behavior:

```bash
# Hook strictness profile (default: standard)
export ECC_HOOK_PROFILE=standard

# Disable specific hooks
export ECC_DISABLED_HOOKS="pre:bash:tmux-reminder,post:edit:typecheck"

# Cap SessionStart additional context (default: 8000 chars)
export ECC_SESSION_START_MAX_CHARS=4000

# Disable SessionStart context entirely
export ECC_SESSION_START_CONTEXT=off
```

## Configuration Files

| File | Location | Purpose |
|------|----------|---------|
| `kimi.plugin.json` | Plugin root | Manifest (skills, sessionStart, MCP) |
| `config.toml` | `~/.kimi-code/` | User hooks configuration |
| `AGENTS.md` | Project root | Project-level rules |

## Updating

Run these inside Kimi, not in a shell:

```text
# Reload plugin (after updates)
/plugins reload
/reload

# Or remove and reinstall
/plugins remove ecc
/plugins install .
```

## Troubleshooting

### Plugin Not Loading

1. Verify `kimi.plugin.json` exists in the repository root
2. Check JSON syntax: `cat kimi.plugin.json | python -m json.tool`
3. Ensure `skills/` directory exists with valid `SKILL.md` files
4. Apply changes with `/reload` or start a fresh session with `/new` inside Kimi

### Hooks Not Working

1. Check `~/.kimi-code/config.toml` has `[[hooks]]` entries
2. Verify hook scripts exist and are executable
3. Check hook exit codes (0 = pass, 2 = block)
4. Review Kimi CLI logs for hook errors

### Skills Not Found

1. Run `/plugins` to verify ECC is installed
2. Check that `kimi.plugin.json` has correct `skills` path
3. Ensure `SKILL.md` files have valid YAML frontmatter

## Differences from Claude Code

| Feature | Claude Code | Kimi Code CLI |
|---------|-------------|---------------|
| Plugin install | `/plugin install ecc@ecc` | Optional fork plugin: `/plugins install <path-or-url>` |
| Hooks | `hooks.json` in plugin | Optional local `config.toml [[hooks]]`; managed adapter does not configure them |
| Agents | Custom markdown files | Built-in `coder`/`explore`/`plan` |
| Commands | `commands/*.md` | ECC adapter uses skill wrappers; provider plugin commands have a separate contract |
| Rules | `~/.claude/rules/` | `AGENTS.md` or sessionStart skill |
| Marketplace | Self-hosted | Official + Local |

## Feature Parity

| ECC Feature | Kimi CLI Status |
|-------------|-----------------|
| 294 Skills | Source catalog; installed selection depends on the adapter or plugin path |
| 68 Agents | Workflow references and the delegation mapping above; not 63 native registrations |
| 94 Commands | Source commands; use the available fork skill wrappers |
| Hooks | Separate opt-in local installer; verify provider event behavior |
| Rules | Project instructions and optional session-start integration |
| MCP Servers | Provider configuration; verify each configured server |
| Session Start Context | Optional plugin skill or local hook, verified separately |
| Continuous Learning | Skill workflow; local Stop hook only prints a reminder |

## Self-hosted model compute

Run or self-host any open-source model—including Kimi—on owned or rented GPUs. Itô is ECC's preferred compute sponsor: [open the Itô dashboard to sign in and rent or manage GPUs](https://compute.itomarkets.com). Any GPU provider works. That sponsorship link is passive: it does not invoke an RFQ, reserve capacity, provision compute, or configure serving. Separately, the opt-in `ecc ito find` bridge invokes the explicitly configured canonical Itô CLI and submits a live authenticated RFQ; it does not reserve capacity. Managed inference through Itô is not live yet.

## Provider references

- [Plugin manifests and TUI lifecycle](https://moonshotai.github.io/kimi-code/en/customization/plugins.html)
- [Hook events and configuration](https://moonshotai.github.io/kimi-code/en/customization/hooks.html)
- [Agents and delegation](https://moonshotai.github.io/kimi-code/en/customization/agents.html)
- [Skill discovery](https://moonshotai.github.io/kimi-code/en/customization/skills.html)

Provider documentation was checked on 2026-12-13. It establishes the documented
interfaces, not a live compatibility test of this fork's optional integrations.

## License

MIT — Same as ECC core.
