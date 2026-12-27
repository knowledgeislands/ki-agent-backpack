# AGENTS.md — Knowledge Islands Agent Backpack

**This is the common, runtime-neutral orientation** for any agent working in this repo — the [open agents.md standard](https://agents.md/), read directly by Codex and imported by `CLAUDE.md` for Claude Code. Put shared guidance here; keep only genuinely runtime-specific notes in per-runtime files.

The README is the entry point; the website-owned [skills-by-outcome guide](https://knowledgeislands.info/guidance/skills/by-outcome/), generated [capability catalogue](skills/_index.md#generated-capability-catalogue), and [roadmap](ROADMAP.md) supply detail. This file is the short anchor.

## What this repo is

The canonical home for reusable Knowledge Islands agentic capabilities. The [README](README.md) owns the four-part source layout and current repository status; the website-owned [skills-by-outcome guide](https://knowledgeislands.info/guidance/skills/by-outcome/) owns task-oriented selection, while the generated [capability catalogue](skills/_index.md#generated-capability-catalogue) publishes exact membership and declared dependencies.

## How skills relate

The `ki-skills` skill owns the dependency, optional-augmentation, shared-module, and repository-variation contracts. Do not restate or fork those contracts here.

## Working here

- **Skill work** → use `ki-skills` for `SKILL.md`, rubric, dependency, collision, and cross-skill consistency concerns.
- **Markdown and TOML** → use `ki-authoring` for formatting, authored shape, and knowledge placement.
- **TypeScript and Bun** → use `ki-engineering` for code, tests, package scripts, and toolchain configuration.
- **Git** → use `ki-git` for portable commit and hygiene policy, which also sets this repository's linked-worktree edits. This repository's local delta is a solo direct-to-`main` workflow with no PR gate: direct pushes reach the protected `main` through the admin bypass, and pushing follows [`ki-git`'s estate push rule](skills/repository/ki-git/references/standard-git.md#431-the-estate-push-rule). Its check-only pre-commit hook and CI audit follow `ki-repo-backpack`'s commit gate. The type check and the `ki-skills` audit belong to the verification below; the focused `ki-diagrams` audit and CI also check working-file receipts.
- **Verification** → run `bun run test`, `bunx tsc --noEmit`, and the relevant focused `ki repo audit --skill <skill>` sequentially. Run Bun tests from the repository root, focused ones as `bun test <path>`: the root `bunfig.toml` preload that keeps each test off inherited runtime variables is not read from a subfolder. Record fleet findings separately from failures in the contract under change. A declared audit or hook that cannot run is unknown, not a pass: stop and report the activation step it needs rather than committing with `--no-verify`. In a linked worktree, audit under the `ki-delegation` [worktree audit](skills/agentic-ecosystems/ki-delegation/references/standard-background-runs.md#48-coordination) recipe.

## Vendored Tessera tokens

`ki-diagrams` paints its KI-theme exports from Tessera's tokens, vendored under `ki-repo-packages`' vendoring contract. Its token module carries the values, since an installed skill has no `packages/` folder, and its drift test holds them level with the vendored copy.

> Each `packages/tessera*/` folder is a vendored copy of one package of `packages-tessera`, at the release in its `<package>-lock.json`. Never edit one here. Change it upstream first, in `packages-tessera` where your brief allows or by asking its owner, then re-vendor with `bun run self:<package>:sync`. `self:<package>:verify` fails the build on any local edit; `self:<package>:drift` shows what upstream has changed since, to accept with `sync` or reject with `defer`.

## Toolchain

[Bun](https://bun.sh) is the install and development runtime; `ki` is the repository-governance executor.

```bash
ki repo audit --skill ki-skills             # current proven skill-quality audit
ki repo conform --skill ki-skills --dry-run # validate and report safe proposals
ki dev skill rubric ki-skills               # verify generated rubric publication
bun run test                                # backpack source tests
bunx tsc --noEmit                           # TypeScript gate
```
