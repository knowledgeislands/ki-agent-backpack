---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode AUDIT — check a base against the structure model

_On-demand procedure for the KB AUDIT mode. The top-level folders and four zones, routing test, memory cascade, project bindings, and context-loading procedure live in [`SKILL.md`](../SKILL.md) and are already loaded._

1. Run `ki repo audit --skill ki-repo-kb --repo <base>`. The catalogue prepares each focused family context once and the host reports the typed outcomes without changing the base.
2. Apply the judgment criteria in [the generated rubric](rubric.md): note routing, whether undeclared frontmatter requirements fit the base, note naming, memory-index accuracy, fact-versus-analysis labelling, and link form under `ki-authoring`'s Markdown standard.
3. The ENACT, ACT, LA, LA-F and PRINCIPAL families run within the same audit. Apply their judgment criteria too: the Enactment gate's use, Activity and Live Artifact index quality, and a Capital's territorial declarations, which apply only when the base is its territory's Capital. Run the separately declared coverage of [`ki-authoring`](../../../keystone/ki-authoring/SKILL.md) for Markdown conventions and [`ki-work-roadmap`](../../../work/ki-work-roadmap/SKILL.md) for the records in `docs/roadmap/items/`. The base is clean only when every applicable governing skill is clean.
4. Report FAIL findings before WARN findings, citing each affected path and a concrete fix.
