---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode EDUCATE — scaffold a new base's structure

_On-demand procedure for kb's EDUCATE mode. The shared model — the top-level folders and four zones, routing test, memory cascade, project bindings, and Step 1 (Load context) — lives in [`SKILL.md`](../SKILL.md) and is already loaded; this file is the procedure only._

1. Create the zone skeleton — admin / journal / pillars / resources, plus the inbound `+` and outbound `-` working areas — and the root `admin/MEMORY.md`. Make `docs/` and its folders only when something goes in them.
2. Create the two `admin/` subdivisions with stub `_index.md` folder pages and governance documents:
   - `admin/governance/_index.md` — title, purpose, link to decisions folder.
   - `admin/governance/charter.md` — stub with headings: Purpose, Scope, Owner, Established.
   - `admin/governance/conformance.md` — stub table: Skill | Adoption date | Notes.
   - `admin/operations/_index.md` — title, purpose, link to activities index.
3. Copy the zone-scoped templates from `assets/templates/` into a `Templates/` staging folder in the base (or a configured location), so the base owner has starter stubs for common note types. Do not create this folder if the base already has templates in place.
4. Seed each zone's note conventions (frontmatter, naming) from the structure model.
5. Leave the roadmap in `docs/roadmap/` to [`ki-work-roadmap`](../../../work/ki-work-roadmap/SKILL.md), which makes it when the base takes its first record, and create `admin/operations/activities/_index.md` when the base adopts its first Activity, per [the Activity standard](standard-activities.md).
6. In a territory's Capital, add the [principal](standard-principal.md) entry points, `admin/governance/known-lands.md`, `admin/governance/conventions/_index.md` and `admin/operations/processes/enactment-process.md`, kebab-case as every new file name is; anchor [the Enactment gate](standard-enactment-process.md#42-canonical-change-gate) in the root `AGENTS.md`. Review and author their local content before declaring the base operational.
7. Hand ongoing capture to the SAVE / EXTRACT / DIGEST modes.
