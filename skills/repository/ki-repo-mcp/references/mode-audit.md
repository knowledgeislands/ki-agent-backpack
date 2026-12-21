---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode AUDIT — check a repository against the MCP standard

_On-demand procedure for ki-repo-mcp's AUDIT mode. The rules it checks are in [`SKILL.md`](../SKILL.md) and the [standard](standard-mcp-servers.md); this file is the procedure only._

Auditing all the `mcp-*` servers at once is a set audit: **bound the context** (the set-audit discipline in [`ki-skills`](../../../keystone/ki-skills/SKILL.md)' enforcement framework §5). Walk the servers **one at a time**, running each server's full audit (the common `engineering` layer, then the MCP delta below) and releasing it before the next, in any order.

1. **Identify the target.** Confirm the repo path (default: the cwd repo) and note its `<app>` prefix and tool groups. The repository must declare the prerequisite [`ki-engineering`](../../ki-engineering/SKILL.md), which the host audits before the MCP delta.
2. **Run the hosted mechanical audit.** `ki repo audit --repo <repo-path>` runs every declared skill: `ki-engineering` for the shared toolchain and `ki-repo-mcp` for the **MCP delta** (`src/` layers, `main`/`bin`/`exports`, shared `utils/`, tool names and, when the repo selects Vitest, MCP coverage exclusions). The repository is clean only when every declared skill passes.
3. **Do the semantic pass the native audit cannot** — walk [Audit Rubric](rubric.md) and judge:
   - **Config injection**: grep for top-level `process.env` reads outside `config/index.ts`; confirm `main/`/`utils/` take config as the first arg.
   - **Layer purity**: logic that lives only in a `tools/*` handler or in `cli.ts` (should be in `main/`); `console.*` in `main/` (CLI/stderr only).
   - **Tool naming**: `grep -rn registerTool src/tools` — every name matches `<app>_<resource>_<action>` with correct plurality.
   - **Access gate**: every tool sets a real `annotations` preset that follows its [tool class](standard-mcp-servers.md#441-tool-classes), so anything that cannot be undone, sending in the operator's name included, is destructive; nothing bypasses `makeAccessGatedRegister`; destructive tools default `dry_run: true`, and every dry run, including an optional CLI's `--dry-run` flag, is side-effect-free across the complete operation; 401 recovery hints name only a path reachable at the configured access tier.
   - **Security invariants** ([4.6](standard-mcp-servers.md#46-security-invariants)): path containment, `execFile`/argv not shell strings, bounded + `--no-optional-locks` git, depth-limited walks, tightened identifier regexes (not bare `z.string()`), `.strict()` zod with bounded numerics, no secrets in audit logs or error messages.
   - **Docs**: `AGENTS.md` (imported by `CLAUDE.md`) and `README.md` present and not drifted from the code, for example an `orchestrator/` section after the move to `cli/` + `main/`.
   - **Longevity**: volatile external facts (targeted spec version or date, upstream API versions, third-party URLs, model IDs) are not scattered hard-coded literals: each resolves at runtime or is pinned in one refreshable place. See the rubric's _Longevity & staleness_ section.
4. **Run external checks explicitly.** Execute `bun run test`, and `bun run ki:test:smoke` when defined, outside the hosted audit, which reports these commands but never launches repository code.
5. **Report.** Group findings on the unified severity ladder: a security invariant or gate bypass is a **FAIL**, layout/naming/tooling divergence a **WARN**, and documentation or consistency advice **INFO**. Cite `file:line`, give the fix, and call out intentional per-repository divergences so they are not re-flagged.
