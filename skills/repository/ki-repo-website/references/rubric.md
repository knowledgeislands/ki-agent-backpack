---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — generator-neutral website seam

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-repo-website --write`.

Line-by-line criteria for auditing ki-repo-website. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)
- [SITE — Website core](#site--website-core)

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic

## SITE — Website core

→ [standard](standard-website.md)

Generator-neutral selection, lifecycle, and dist seam.

- **SITE-1 [M] — Website opt-in** — A generator-neutral website table is present. (standard-website.md)
  - _Remediation:_ diagnostic — Align the shared website declaration and lifecycle seam, then rerun the audit.
- **SITE-2 [M] — Website configuration** — The website table declares one valid single-site selection or one valid named multi-site registry. (standard-website.md)
  - _Remediation:_ diagnostic — Align the shared website declaration and lifecycle seam, then rerun the audit.
- **SITE-3 [M] — Package manifests** — The root and each selected site package manifest are safely parseable. (standard-website.md)
  - _Remediation:_ diagnostic — Align the shared website declaration and lifecycle seam, then rerun the audit.
- **SITE-4 [M] — ki:site:build** — Each site owns its local build command and the primary site owns the public seam. (standard-website.md)
  - _Remediation:_ diagnostic — Align the shared website declaration and lifecycle seam, then rerun the audit.
- **SITE-5 [M] — ki:site:dev** — Each site owns its local dev command and the primary site owns the public seam. (standard-website.md)
  - _Remediation:_ diagnostic — Align the shared website declaration and lifecycle seam, then rerun the audit.
- **SITE-6 [M] — ki:site:clean** — Each site owns its local clean command and the primary site owns the public seam. (standard-website.md)
  - _Remediation:_ diagnostic — Align the shared website declaration and lifecycle seam, then rerun the audit.
- **SITE-7 [M] — Generated output ignored** — Every selected site dist output is ignored by Git. (standard-website.md)
  - _Remediation:_ diagnostic — Align the shared website declaration and lifecycle seam, then rerun the audit.
- **SITE-8 [M] — Declared stack matches the site** — A declared `stack = "static"` holds no Eleventy or Tailwind files or dependencies. (standard-website.md)
  - _Remediation:_ diagnostic — Align the shared website declaration and lifecycle seam, then rerun the audit.
