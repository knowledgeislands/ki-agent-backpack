---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode CONFORM — bring a base into line

**Precondition:** run [Mode AUDIT](mode-audit.md) first and retain its findings.

1. Run `ki repo conform --skill ki-repo-kb --repo <base> --dry-run`. The current safe actions propose each zone's missing `_index.md` folder page, never beside a zone's same-name folder note, and the root `admin/MEMORY.md` from session-owned drafts; the host validates and publishes the transaction.
2. Refile misrouted notes, repair note frontmatter and naming, and reconcile the memory index. Confirm before moving or rewriting notes.
3. For an Admin warning, create a missing `governance/`, `operations/` or `templates/` subdivision and its `_index.md` folder page only when the base has material belonging there. If active governance lacks `charter.md` or `conformance.md` (or, while names migrate, `Charter.md` or `Conformance.md`), confirm with the owner before creating those owner-maintained documents.
4. When MEM-2 reports no always-loaded anchor, add a line to the base's `CLAUDE.md` or `AGENTS.md` naming the root memory index and the scope-before-work rule.
5. For the folded families, the dry run also proposes the Activities and Live Artifacts `_index.md` entries, a missing `ki-renders: html` declaration. Prompt for missing Activity or Live Artifact frontmatter rather than guess it; offer [`ki-skills`](../../../keystone/ki-skills/SKILL.md) EDUCATE for a `slash-command` Activity whose skill is absent; ask before creating a missing source for an orphaned render or deleting it; and ask the user to regenerate stale renders.
6. Never move or rename what a ZONE-1 warning names in an old position, such as a `Streams/` folder, an old capitalised zone or `Admin/Governance/`, or a retired underscore folder: the one-time migration moves or renames them, and CONFORM creates a new Capital with the new names but renames nothing. The `Streams/` migration moves its contents to `docs/roadmap/`. Leave the roadmap's records, identity and ledger to [`ki-work-roadmap`](../../../work/ki-work-roadmap/SKILL.md), and a Capital's Project registry to [`ki-work`](../../../keystone/ki-work/SKILL.md). When ENACT-1 reports no anchor, add a line to the base's `AGENTS.md` naming its Enactment Process note and routing canonical changes through `ki-work`.
7. Apply the conform modes of the other applicable skills in sequence, then rerun [Mode AUDIT](mode-audit.md) until clean.
