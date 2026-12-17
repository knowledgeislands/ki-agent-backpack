---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode AUDIT - check a diagram set

Read [the Diagrams standard](standard-diagrams.md) and [the rubric](rubric.md) first.

1. Run `ki repo audit --skill ki-diagrams --repo <repo>`. It checks that `docs/diagrams/diagrams.toml` and the committed files agree both ways, a dark variant `dark/<slug>.svg` only beside its light partner (DIAG-1), that no source or SVG carries a local path or file URL (DIAG-2), that each SVG is self-contained (DIAG-3), and warns where a traced path changed since `last_checked` (DIAG-4). It writes nothing and needs neither Archify nor a browser.
2. For each DIAG-4 warning, compare the reported changes with the diagram's `stale_when`. A matching change is a gap for [REFRESH](mode-refresh.md); a non-matching one is conforming once `last_checked` advances.
3. Review DIAG-2's judgment: does any label, card or citation name a private repository, a person, note content or a commit subject, and does any citation carry a repository URL where the remote is private instead of the URL-free `path:revision:lines` form?
4. Review DIAG-5: with Archify installed, does each source pass `finalize --quality showcase`, and does its type answer its question as the standard maps questions to types? Without Archify, record DIAG-5 as unevaluated with the Rig install instruction.
5. Report gaps by slug. Route a prose problem in `_index.md` to [`ki-authoring`](../../../keystone/ki-authoring/SKILL.md) and an embedding question in a guide to [`ki-guides`](../../ki-guides/SKILL.md).
