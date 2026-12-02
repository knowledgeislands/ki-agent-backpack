---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode REFRESH - regenerate stale diagrams, or re-anchor the standard

**Precondition:** re-anchoring edits this skill's own canonical files, which exist only in `ki-agent-backpack`. Invoked from an installed copy, it stops there and names the backpack as where to run it; regenerating an adopting repository's own diagrams is the only REFRESH work done elsewhere.

## In an adopting repository

REFRESH regenerates diagrams. It needs Archify; without it, stop with the Rig install instruction.

1. Run [AUDIT](mode-audit.md) and take each diagram whose DIAG-4 change matches its `stale_when`, or whose DIAG-5 review found a gap.
2. For each, follow [Regeneration and freshness](standard-diagrams.md#48-regeneration-and-freshness): re-trace with the `regenerate` prompt and the current source, keeping the layout where the facts hold; finalize at showcase quality; re-export the SVG with `scripts/export-svg.ts`, or run both for every diagram with `scripts/build-html.ts --svg`; set `last_checked`.
3. Review the rebuilt SVG by eye in both themes before committing it with its source and manifest change.
4. Re-run AUDIT.

## In `ki-agent-backpack`

1. Re-examine each entry in [sources.md](sources.md): has Archify gained an importer, a new diagram type or a change to its `export-svg` command, and has any considered alternative changed enough to revisit the choice?
2. If Archify's own `export-svg` changes, or comes to offer a Tessera-painted form, re-check `scripts/export-svg.ts`, which wraps it for `dual`, `light` and `dark`, and shrink or retire its own `ki` and `ki-night` painting where Archify now covers it.
3. Edit the standard and the rubric catalogue together, then regenerate `rubric.md` with `ki dev skill rubric ki-diagrams --write`.
4. Update review dates and the `## Last review` block in `sources.md`; record the substantive change in the commit rather than a changelog.
