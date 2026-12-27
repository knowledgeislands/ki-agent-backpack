---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode REFRESH — re-anchor the housekeeping standards

**Precondition:** REFRESH edits this skill's own canonical files, which exist only in `ki-agent-backpack`. Invoked from an installed copy, it stops here and names the backpack as where to run it — or, for a pattern recurring across bases, routes it through [`ki-repo-kb`](../../../repository/ki-repo-kb/SKILL.md)'s IMPROVE mode instead.

1. Read [the sources](sources.md), compare the shared rules with both runtime references, move a rule into [the shared standard](standard-housekeeping.md) only when both hold it, then make and verify the smallest correction.

## Runtime binding: `claude`

2. Run when [sources.md](sources.md)'s `last reviewed` date has aged past its cadence, or on request.

3. **Read [sources.md](sources.md)** for the tracked source and its `last reviewed` date.

4. **Re-check the live sources** against [standard-runtime-claude-memory.md](standard-runtime-claude-memory.md) and [rubric.md](rubric.md): consult the public source, then record `headroom --version` and inspect `headroom memory list/show/delete --help` plus `headroom learn --help`. Has Headroom changed the `MEMORY.md` line format, frontmatter schema, four memory types, learned-patterns block markers, default database selection, USER-scope filtering, delete confirmation, or learn dry-run/apply behavior?

5. **Diff and update** [standard-runtime-claude-memory.md](standard-runtime-claude-memory.md), `SKILL.md`, and the canonical TypeScript items under `scripts/rubric/items/` where the live behavior has moved; regenerate [rubric.md](rubric.md) with `ki dev skill rubric ki-env-housekeeping --write`.

6. **Update [sources.md](sources.md)**: bump the `last reviewed` date and note what changed (or that nothing did).

## Runtime binding: `chatgpt`

7. REFRESH writes only the canonical `ki-env-housekeeping` source in `ki-agent-backpack`; when invoked from an installed copy, stop and redirect to the backpack. Revalidate ChatGPT store containment, Codex memory controls, and the Codex app-server protocol using the steps below. Source mutation remains unavailable except reviewed Codex session deletion.

8. Run quarterly and whenever the Codex CLI or app-server changes the thread inventory, descendant filtering, deletion, initialization, or maturity contract.

9. Read [the source list](sources.md) and its last review.

10. Fetch the current official Codex CLI command and app-server documentation.

11. Reconcile `codex delete`, initialization, `thread/list`, `cwd`, pagination, `ancestorThreadId`, `thread/delete`, descendant deletion, and experimental capability status against the standard and adapter fixtures.

12. Update the standard, adapter, tests, and source review together when the contract changed.

13. Regenerate the rubric publication and run the skill audit, focused tests, full tests, and TypeScript gate.

14. Do not treat a changelog mention alone as protocol proof. Preserve fail-closed behaviour when the current contract is ambiguous.
