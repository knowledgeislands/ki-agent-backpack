---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-24T17:08:53Z
ki-status: in force
---

# Principal Knowledge Base standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Required principal surface](#41-required-principal-surface)
  - [4.2 Managed working-area folders](#42-managed-working-area-folders)
  - [4.3 Territorial declaration](#43-territorial-declaration)
  - [4.4 Known Lands relationships](#44-known-lands-relationships)
  - [4.5 Harbour area](#45-harbour-area)
  - [4.6 Boundary](#46-boundary)

## 1. Introduction

This overlay provides a visible governance system for a Knowledge Base that is its territory's principal island, holding the Capital role. It applies whenever the base is its territory's Capital, which `ki-repo-kb` works out from `.ki.toml` when `[skills.ki-repo].capital` names the repository itself; no declaration selects it, and a base that is not its Capital skips it. It composes the normal Knowledge Islands zone model and Decision Records, and reviews the territorial declaration. Adoption of the overlay or a passing audit does not appoint a principal or grant jurisdiction.

The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The governance overlay of a territory's principal island.

### 2.1 In scope

- The principal's required governance surface and its always-loaded Enactment gate.
- The managed working-area folders of a Capital, and the retired names it warns on.
- A Capital's whole layout, which the [knowledge-base standard](standard-knowledge-base.md#414-a-capitals-layout) sets.
- Where the Capital's Harbour area stands.
- The territorial declaration in the Charter and Known Lands.
- How Known Lands keeps internal inventory and external signposting apart.

[Back to contents](#contents)

### 2.2 Out of scope

- The zone model and Decision Records the overlay composes: `ki-repo-kb` and [`ki-decision-records`](../../../authoring/ki-decision-records/SKILL.md).
- Triage of delivered packets: `ki-repo-kb`; their delivery: Acquire.
- Where the territory's ideas wait, its Capital's `docs/ideas/`, and how they leave: `ki-work-roadmap`'s [Ideas and graduation](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#46-ideas-and-graduation).
- What [4.6](#46-boundary) leaves to local governance.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Principal island** | The one Knowledge Base of a territory that holds its Capital role. **Standard:** this one, [4.3](#43-territorial-declaration) |
| **Archipelago** | A territory as drawn: its islands in one region, one per territory, an island apart from it being an exclave. **Standard:** this one, [4.3](#43-territorial-declaration) |
| **Managed working-area folder** | One of the two folders a Capital manages directly in `+/` and `-/`: `+/_harbour/` and `-/_digests/`. **Standard:** this one, [4.2](#42-managed-working-area-folders) |
| **Harbour area** | The Capital's `+/_harbour/`, where deliveries to the territory land, kept by the territory's leader. **Standard:** this one, [4.5](#45-harbour-area) |
| **Known Lands** | The principal's note that distinguishes the territory's governed internal inventory from external lands known to this island. **Standard:** this one, [4.4](#44-known-lands-relationships) |
| **External signposting** | A description of this island's relationship to another authority, citing it without claiming jurisdiction over it. **Standard:** this one, [4.4](#44-known-lands-relationships) |

[Back to contents](#contents)

## 4. Rules

The required surface, the managed working-area folders, the territorial declaration, Known Lands relationships and the overlay's boundary.

### 4.1 Required principal surface

- `admin/MEMORY.md` is the root memory anchor.
- `admin/governance/charter.md` states the base's scope, stewardship, territory, Capital, and authority boundary.
- `admin/governance/known-lands.md` distinguishes the territory's governed internal inventory from external lands known to this island.
- `admin/governance/conventions/_index.md` points to the local authoring and classification conventions. A same-name `Conventions/Conventions.md` is the old form of that folder page and warns.
- `admin/operations/processes/enactment-process.md` defines the route from approved forward work to canonical content.

These names are lowercase kebab-case, as every file name is under `ki-repo`'s [repository standard 4.1.4](../../../keystone/ki-repo/references/standard-repository.md#414-file-names), and new material uses them. While names migrate, each entry point's old Title Case name, `Charter.md`, `Known Lands.md` or `Enactment Process.md`, also counts, and `ki-repo`'s `FOLDER-2` fails on it until its territory renames it. The tolerance window and the exact-case reading are set in [the knowledge-base standard's 5.2](standard-knowledge-base.md#52-the-fixed-names-and-their-old-forms), so `CHARTER.md` is neither form even on a case-insensitive file system; an entry point standing under both names at once is ambiguous, and `PRINCIPAL-1` fails on it until the old one is merged into the new and removed.

The Enactment gate itself, and its one check, belong to the [KB change-management routing standard](standard-enactment-process.md#42-canonical-change-gate).

[Back to contents](#contents)

### 4.2 Managed working-area folders

While the base is its territory's Capital, its managed working-area folders are only `+/_harbour/`, the Harbour area for deliveries, and `-/_digests/`, the session digests, each written with a leading underscore and in lower case. The literal paths are independent of any base zone alias.

Every other underscore folder is retired. AUDIT warns, under PRINCIPAL-5, on:

- an underscore folder directly in `+/` or `-/` other than those two, matched in any case, such as:
  - `_acquired`, `_acquire`, `_context`, `_batches`, `_migration`, `_trades`, `_logs` or `_work`;
  - `_digests` in `+/` and `_harbour` in `-/`, which are in the wrong place;
- the session-digest folder spelt `-/_DIGESTS/`, the old name of `-/_digests/`.

The warning names the folder and says it is retired or old. A plain folder or file in `+/` or `-/` is left alone: its only check is its case, which `ki-repo`'s FOLDER-1 reads. What the folder holds goes to its owner, such as the Harbour area, `docs/ideas/` or the Cairn store, through the territory's leader. Neither mode moves or writes a retired folder's contents, no note check reads them, and CONFORM creates none of them. `+/_work/` and `+/_checkpoints/` alone stay read, so that NOTE-1c can report an earlier work-package copy left there as out of place.

[Back to contents](#contents)

### 4.3 Territorial declaration

Each territory has exactly one principal island holding its Capital role. The Charter identifies that territory and the Capital's canonical repository identity. Known Lands identifies internal members by canonical repository identity, such as `owner/repo`, and states their governed relationship. The two declarations must agree; discrepancies remain visible for the territorial owner to resolve.

Territory membership establishes shared governance without removing repository-specific audiences, access controls, canonical acceptance, or release boundaries. A repository's structure or subject expertise does not appoint it as a Capital. Local registry entries resolve checkouts and source-store locations; Territory-derived repository selection identifies a governed set and company bindings describe coordination. None independently establishes territorial membership or exchange permission.

[Back to contents](#contents)

### 4.4 Known Lands relationships

The Capital's internal inventory is authoritative for its territory. External signposting describes this island's relationship to another authority, citing that authority without claiming jurisdiction over it. Keep the two relationships distinguishable through sections or explicit relationship labels; Markdown tables with canonical repository identities are sufficient. Checkout and source-store locations remain in the local registry rather than the portable inventory. Local unavailability does not remove an island from the governed inventory.

Any island may maintain a narrower Known Lands chart for topics, queries, captures, or work. Principal status is not required for signposting. A receiver may privately declare consumption or adoption of public knowledge without the publishing territory maintaining a reciprocal consumer list. The receiver chooses canonical adoption and updates; contribution back to the publisher follows its separate intake and acceptance rules. Restricted exchange requires the participating owners' explicit rules; shared territory, person, company, checkout, or repository selection alone does not grant permission.

[Back to contents](#contents)

### 4.5 Harbour area

While the base is its territory's Capital, its Harbour area is `+/_harbour/`, written with a leading underscore and in lower case, like the other managed working-area folder. It keeps deliveries only, one lower-case `<YYYY-MM-DD>-<slug>` folder each with no subfolder, which the [receiver-triage standard](standard-acquired-triage.md#41-delivery) sets. The Harbour's inbox is its dated delivery folders, so it has no `inbox/` folder and none is made. The territory's ideas wait in the Capital's `docs/ideas/`, never here, under `ki-work-roadmap`'s [Ideas and graduation](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#46-ideas-and-graduation), and a background run that finds an idea captures it there, never as a `triage` record. The territory's leader keeps the area.

AUDIT warns on a `+/harbour/` folder, in any case, or a `+/_harbour/` spelt in another case, as the area's old position; the territory's leader moves its deliveries into `+/_harbour/` and its ideas into `docs/ideas/`. AUDIT also warns, under PRINCIPAL-6, on an `inbox/` folder in `+/_harbour/`, in any case, and on a folder there that is not a `<YYYY-MM-DD>-<slug>` delivery folder in lower case or that holds a subfolder. An idea note a Capital still keeps flat in `+/_harbour/` is read there until the territory's leader moves it into `docs/ideas/`, and no check warns on it for standing there. Each idea names the Project it would serve in `ki-project` or, where none exists, the theme where one fits in `ki-theme`, under `ki-work`'s [Rooting](../../../keystone/ki-work/references/standard-project-registry.md#48-rooting), and AUDIT warns under PRINCIPAL-7 on an idea note left in `+/_harbour/` with a plain `project:` field and no `ki-project`, reading only each note's front matter; `ki-work-roadmap`'s ROAD-10 reads the same field in `docs/ideas/`. Neither mode moves or writes the area's contents, and nothing else in it is read.

[Back to contents](#contents)

### 4.6 Boundary

The contract does not prescribe an island's name, language, integrations, pillar taxonomy, external-source classification, metadata keys, or a machine-readable territorial schema. Actual identities, membership, and authority remain locally governed content. A bootstrap preserves existing material and records a proposal to migrate it; it never silently relocates content into a canonical zone.

[Back to contents](#contents)
