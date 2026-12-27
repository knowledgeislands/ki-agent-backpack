---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-27T12:15:34Z
ki-status: in force
---

# Knowledge Islands knowledge-base standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 The Knowledge Islands model](#41-the-knowledge-islands-model)
  - [4.2 Identity, provenance, and adoption](#42-identity-provenance-and-adoption)
  - [4.3 Linking within a base](#43-linking-within-a-base)
  - [4.4 Folder pages](#44-folder-pages)
  - [4.5 Source mirrors](#45-source-mirrors)
  - [4.6 Onboarding a base to this skill](#46-onboarding-a-base-to-this-skill)
  - [4.7 Zone aliases and the `[skills.ki-repo-kb]` config table](#47-zone-aliases-and-the-skillski-repo-kb-config-table)
    - [4.7.1 A shared store in the zones](#471-a-shared-store-in-the-zones)
  - [4.8 Session digest structure](#48-session-digest-structure)
  - [4.9 Commit gate](#49-commit-gate)
  - [4.10 Per-base config, not an extension skill](#410-per-base-config-not-an-extension-skill)
  - [4.11 Admin subdivisions and the governance baseline](#411-admin-subdivisions-and-the-governance-baseline)
  - [4.12 Note templates](#412-note-templates)
  - [4.13 The standards behind the router](#413-the-standards-behind-the-router)
  - [4.14 A Capital's layout](#414-a-capitals-layout)
- [5. Reference](#5-reference)
  - [5.1 The fixed root](#51-the-fixed-root)
  - [5.2 The fixed names and their old forms](#52-the-fixed-names-and-their-old-forms)

## 1. Introduction

A Knowledge Islands base is a repository whose knowledge is arranged the same way wherever it is kept, so that a person or an agent arriving at a new base already knows where things are, and so that a checker can tell when something is out of place. This normative standard defines that arrangement and the contracts that hold it together: the structure of a base, how notes link, how a base is configured and how its notes are routed, and what a session digest records. It is applied by the [Knowledge Islands KB](../SKILL.md) skill.

The model is small. Every base has the same few top-level folders, four fixed knowledge zones and, in `admin/`, its own governance. The rest of the rules follow from keeping that arrangement recognisable: names are fixed and lowercase, the listed old folder names and positions warn rather than fail, so that a base not yet migrated is audited where it stands, and what a base needs differently is declared in its configuration rather than built into a copy of the skill. The folder names and the old forms the checks warn on are in [section 5](#5-reference). The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The structure of a Knowledge Islands base and the contracts that hold it together.

### 2.1 In scope

- The shared top-level folders, the four zones, a graph folder wherever it sits, Pillars and settling.
- Identity, provenance and adoption of knowledge items.
- Linking, folder pages and source mirrors within a base.
- Onboarding, zone aliases and the `[skills.ki-repo-kb]` config table.
- A host's shared store, read through its zones' links with warnings only.
- Session digests, the commit gate and per-base configuration.
- The `admin/` subdivisions, the governance baseline and note templates.
- A Capital's layout: its managed working-area folders, root, zones and the case of their names.
- Which focused standard of this skill governs the Enactment gate, Activities, Live Artifacts and a Capital's principal overlay.

[Back to contents](#contents)

### 2.2 Out of scope

- Note frontmatter: [the frontmatter standard](standard-frontmatter.md).
- The detail of source mirrors and their labels: [the source mirror standard](standard-source-mirrors.md).
- The roadmap in `docs/roadmap/`: [`ki-work-roadmap`](../../../work/ki-work-roadmap/SKILL.md)'s records in `items/`, and a Capital's Project registry in `projects/` and `themes/`, which [`ki-work`](../../../keystone/ki-work/SKILL.md) keeps.
- What a design folder in `docs/design/` holds: [`ki-design`](../../../keystone/ki-design/SKILL.md).
- What sits inside a graph folder, and the rules of a graph: [`ki-knowledge-graph`](../../../keystone/ki-knowledge-graph/SKILL.md).
- The shared `.ki.toml` contract and whether a commit hook exists: `ki-repo`.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Island** | A whole knowledge base. **Standard:** this one, [4.1](#41-the-knowledge-islands-model) |
| **Satellite island** | A governed extension of a territory, ring-fenced for a purpose such as another audience. **Standard:** this one, [4.1](#41-the-knowledge-islands-model) |
| **Islet** | A small purpose-specific area sharing its principal island's governance but keeping its own store. **Standard:** this one, [4.1](#41-the-knowledge-islands-model) |
| **Plane of existence** | A knowledge system outside the model, such as a wiki, drive or legacy vault, read through the `legacy` store role. **Standard:** this one, [4.1](#41-the-knowledge-islands-model) |
| **Pillar** | A major strand of a base's subject matter, such as a case, a client, a domain or a theme. **Standard:** this one, [4.1](#41-the-knowledge-islands-model) |
| **Working area** | The inbound `+/` or outbound `-/` folder every repository shares, which is not a canonical knowledge zone. **Standard:** this one, [4.1](#41-the-knowledge-islands-model) |
| **Graph folder** | Any folder, or part of a hierarchy, carrying a `_graph.md` root definition beside its `_index.md`, wherever it sits and whatever it is called. It is checked as a graph under `ki-knowledge-graph`; a folder without `_graph.md` is plain Markdown. **Standard:** this one, [4.1](#41-the-knowledge-islands-model) |
| **Zone alias** | A declared local folder name for a canonical zone or working area. **Standard:** this one, [4.7](#47-zone-aliases-and-the-skillski-repo-kb-config-table) |
| **Shared store** | A partial knowledge base a host base links into its zones and declares as the `shared` store role, read through the links with warnings only. **Standard:** this one, [4.7.1](#471-a-shared-store-in-the-zones) |
| **Session digest** | A temporary output note under `-/_digests/` recording a session's context, decisions and facts. **Standard:** this one, [4.8](#48-session-digest-structure) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 The Knowledge Islands model

A Knowledge Islands base keeps the three top-level folders every repository shares, and adds four fixed knowledge zones beside them, as an engineering project adds its workspaces:

- **`+/`** for inbound material: inputs to further local repository work, whether received or created locally.
- **`-/`** for outbound material: produced outputs awaiting use or delivery.
- **`docs/`** for management functions: `design/`, `diagrams/`, `guides/`, `specs/` and `roadmap/`, and in a Capital `ideas/`, where the territory's ideas wait under `ki-work-roadmap`'s [Ideas and graduation](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#46-ideas-and-graduation), each made only when something goes in it, and nothing else. It holds only what tools read or produce, so it never becomes another zone.
- **The zones** hold the base's knowledge and its governance: `admin/`, `journal/`, `pillars/` and `resources/`, lowercase.
  - They stand at the base's top level and never inside a wrapper folder such as `base/`, because a zone is a unit that can be split across repositories: a base's information can already live partly in another repository by folder, and a repository that is not a Knowledge Base may carry a zone, such as `journal/`.
  - `journal/` is the old `Calendar/`. The old capitalised names, `Admin/`, `Calendar/`, `Pillars/` and `Resources/`, warn and the one-time migration renames them.
  - Journal folders and day notes are kebab-case like every other name: a year folder `2026/`, a month folder `2026-03/` or `2026-03-march/`, a day note `2026-03-08.md` or `2026-03-08-sunday.md`. A daily-notes tool whose date format spells a weekday or month with its name, as Obsidian's `YYYY-MM-DD dddd` or `YYYY-MM MMMM`, always writes capitalised words and so writes names that fail `ki-repo`'s FOLDER-1 and FOLDER-2; set its format to numeric tokens, such as `YYYY/YYYY-MM/YYYY-MM-DD`, and write any weekday into the template's heading, not the file name.
- **A graph folder**, where the base has one:
  - A knowledge graph imposes no folder structure. Any folder, or part of a hierarchy, becomes a graph by carrying a `_graph.md` beside its `_index.md`, the graph's root definition as `ki-knowledge-graph` sets it, and plain Markdown stays valid and is progressively enhanced.
  - A graph sits wherever its owner puts it, at the top level beside the zones or inside a zone, under any name: no zone or folder is renamed to `knowledge/` or `graph/`, and the zone names stay.
  - The checks here accept a graph wherever it sits and read nothing inside it; `ki-knowledge-graph`'s rules govern its cards, links and vocabulary.
  - A `_graph.md` at the repository root makes the whole base a graph, the progressive enhancement reaching every zone. The structure still stands, since where a note lives is not a card's business: ZONE-1 to ZONE-6 still apply, and the zones, their folder pages, the memory index, the digest scaffold and the placement of digests are checked as ever. The card-level checks, NOTE-1 to NOTE-4 and LINK-1, read no note in a zone, which `ki-knowledge-graph` governs. They read only the root's own files, the working areas `+/` and `-/`, and `docs/`, which is management and never a zone.

**The root.** The root is a fixed list, given in [5.1](#51-the-fixed-root); an untracked `tmp/` and untracked editor folders such as `.obsidian/` may sit beside it. Anything else belongs in a zone or `docs/`. `+/` and `-/` are working areas, not canonical knowledge zones.

**Where other material lives.**

- The roadmap sits in `docs/roadmap/`: `ki-work-roadmap` owns its records in `docs/roadmap/items/`, and a Capital's Project registry sits in `docs/roadmap/projects/` and `docs/roadmap/themes/` under `ki-work`.
- A design folder sits in `docs/design/` under `ki-design`, holding the designs the base's work needs. A diagram or design that is part of a Pillar's knowledge stays beside the note it supports, and nothing in `pillars/` moves under `docs/`.
- A territory's deck, which `ki-authoring`'s [presentation format](../../../keystone/ki-authoring/references/standard-formats-presentation.md#46-naming-and-place) places in the territory's principal repository, is kept in a Knowledge Base principal inside its own structure, in `pillars/` beside the note the deck presents, with its folder of images. A base has no `docs/presentations/`, since its `docs/` holds the five folders above and nothing else.
- Decision records stay in `admin/governance/decisions/` under [`ki-decision-records`](../../../authoring/ki-decision-records/SKILL.md).
- Work is not kept in a base: `ki-work-package` owns each piece of work's package, which lives in the Cairn store under `work/<territory>/<id>/`. A `+/_CHECKPOINTS/` left in a base is a retired working area whose earlier copies that skill's [tidy](../../../work/ki-work-package/references/standard-work-package.md#410-the-tidy) lists for their owner.

A host base may hold some of its zones, or Pillars within them, in a partial knowledge base that other people also commit to, linked in where those zones sit and declared as its [shared store](#471-a-shared-store-in-the-zones). The part's folders count as the host's zones; its files, hooks, branches and process stay its team's.

**What the structure check, ZONE-1, looks at.** It checks the top level and the zones' names:

- Each of the four zones must resolve to a readable directory, in lowercase. It warns while a zone stands under its old capitalised name, the base being audited where it stands.
- A folder at the top level that holds a zone wraps it, and warns for that reason.
- A file at the root that is not one of the root list's warns, naming where it belongs.
- A `Streams/` folder is the old position of the roadmap and the registry and warns, the one-time migration moving its contents to `docs/roadmap/`, and no check reads inside it. Any other folder at the top level, or in `docs/` beside its six, warns too, and so does `docs/ideas/` in a repository whose `.ki.toml` names another repository as its Capital, since ideas belong in the territory's Capital.
- Any folder carrying `_graph.md`, exact in case, at the top level or in `docs/`, is a graph folder and is accepted, whatever its name. A `knowledge/` or `graph/` folder without it is a plain folder and warns, until it gains `_graph.md`.
- Hidden files and folders, such as `.github`, `.claude`, `.meta/` and `.mgit.toml`, stay at the root and are passed over, and so are untracked or ignored folders, such as `tmp/`.

**Graph folders.** ZONE-7 finds every graph folder, at any depth and at the root, and warns when its `_graph.md` is not a root definition of card type `graph`, naming the front matter it needs; it reads no card, so each graph's cards, links and root-definition sections are judged under `ki-knowledge-graph`. ZONE-8 is the judgment that each graph folder is so checked and that no plain folder is held to a graph rule, such as card ids or typed links, or required to gain a `_graph.md`: adding one is its owner's choice.

**When the standard applies.** The standard applies when a base either declares `[skills.ki-repo-kb]` or `[skills.ki-repo-kb.zones]` in `.ki.toml` or carries at least one canonical zone directory. With neither, the checker reports one `NA` and stops. Either signal activates the complete audit: a declared but structurally incomplete base still fails its missing zones, and a zone-bearing base without a declaration is audited with canonical zone names.

**Islands, Pillars and settling.**

- **Island vs Pillar.** Each whole knowledge base is an "island" (a legal base, a personal base, a research base). Within a base, a **Pillar** is a major strand of subject matter: a case, a client, a domain, a theme. A base that holds a zone under a different local folder name keeps that folder and declares it as a [zone alias](#47-zone-aliases-and-the-skillski-repo-kb-config-table) rather than counting as a different zone.
- **Settling.** Work in hand sits in its work package in the Cairn store, and forward work in a roadmap record in `docs/roadmap/items/`; what it settles migrates into `pillars/` (internal) or `resources/` (external). The discriminating question for internal vs external: _would this knowledge exist without this base?_ If yes, it is a resource. The gate on canonical change is [the Enactment gate](standard-enactment-process.md#42-canonical-change-gate).

[Back to contents](#contents)

### 4.2 Identity, provenance, and adoption

The base's governed declaration identifies its owning island and territory. Knowledge items may inherit that identity rather than repeat it in every note. Territorial authority belongs in the Charter and, for a principal base, its governed Known Lands inventory. A local registry resolves physical locations without assigning jurisdiction; company bindings and repository selection remain distinct from territorial authority.

Record item-specific provenance and exceptions explicitly: identify the source and relevant revision, whether material is original, an external reference, or an adopted adaptation, and any audience or ownership boundary that differs from the inherited declaration. Kind, subject, lifecycle, audience, and provenance have different jobs. Preserve the existing frontmatter vocabulary: `ki-note-type` classifies kind, tags describe subject, and lifecycle belongs to the owning note type. This contract introduces no new required metadata keys; a reader must be able to recover the meaning from the governed notes and source references.

The receiver chooses whether external knowledge becomes canonical local knowledge and when to adopt later revisions. A source reference remains external reference material; an adopted adaptation records its source and revision while following the destination's canonical-change process. Public consumption or adoption may be recorded privately by its receiver without a reciprocal consumer list in the publishing territory. Contributions back to the publisher follow its own intake and acceptance rules. Territorial membership or repository visibility alone does not permit access to, or redistribution of, linked restricted source material.

[Back to contents](#contents)

### 4.3 Linking within a base

Notes and folder pages follow `ki-authoring`'s rules for [Markdown flavour](../../../keystone/ki-authoring/references/standard-markdown.md#42-markdown-flavour) and [link form](../../../keystone/ki-authoring/references/standard-markdown.md#46-links), which own the flavour rule: GFM, with descriptive note-relative Markdown links in angle brackets, including in `## Contents` lists. A base's existing wikilinks and embeds are the legacy syntax that standard tolerates until each note migrates; `LINK-1` resolves them and never fails one merely for its syntax.

`LINK-1` checks that every internal link outside the inbound and outbound working areas resolves in exact case, whether a Markdown link, reference definition, wikilink or embed.

- Ambiguous wikilinks retain the legacy failure boundary: only audited notes are ambiguity candidates.
- Missing and wrong-case targets report WARN by default, including unresolved template links. Converted repositories can opt into strict resolution with the boolean `strict_link_resolution = true` under `[skills.ki-repo-kb]` in `.ki.toml`; those findings then fail too. Omitted or false keeps warnings; other value types fail configuration validation.
- Wikilinks resolve beside the linking note first, then as a base-relative path, then by a unique trailing path; use enough path to remove ambiguity.
- Markdown destinations resolve relative to the linking note, with `%20` recognised as a space without globally percent-decoding paths.
- The four zones each open on their `_index.md` folder page; the working areas keep their `README.md` pages.
- `LINK-1` reads no note inside a graph folder, a folder carrying `_graph.md`.
- In a host that declares a [shared store](#471-a-shared-store-in-the-zones), the host's links into it resolve, and a host wikilink that a note in the part makes ambiguous warns, counted apart, rather than failing.

[Back to contents](#contents)

### 4.4 Folder pages

Every folder's own page is `_index.md`: each zone, each Pillar and its subfolders, and Admin's subdivisions. A folder page contextualises and points rather than duplicating content. Its `ki-note-type` follows the index taxonomy. The body opens with a prose `## Overview` of the folder's purpose and how its contents fit together, then gives each direct child its own H2 section of two to four substantive sentences: what it covers, why it exists and what a reader will find. A `## Contents` list is a last resort for children that cannot be contextualised in prose; a bare list of child names with one-line descriptions is a navigation menu that adds nothing to the folder tree.

A same-name folder note, `<Folder>/<Folder>.md`, is the old form of the folder page: ZONE-2 warns on it, naming the `_index.md` that replaces it, and CONFORM creates no `_index.md` beside it. The repository root keeps its `README.md`, and the `+/` and `-/` working areas and everything in them keep theirs, such as `-/_digests/README.md`; they take no `_index.md`. Staging is a state, not a place: material brought into a repository lands in the `+` working area and is staged there until it is accepted or routed. `+/` is an inbox, not an asset store: an image or diagram belongs in the folder of the note it supports.

[Back to contents](#contents)

A path the repository declares held, in `[skills.ki-repo] held_paths` ([held paths](../../../keystone/ki-repo/references/standard-repository.md#415-held-paths)), is never opened: no `ki-repo-kb` check lists, stats or reads it, or anything below it, and `"."` holds the whole repository. Each check that would have read it reports `held, not evaluated`, never a clean pass or not-applicable, and nothing is proposed into it. A repository that declares nothing holds nothing.

### 4.5 Source mirrors

Wherever `sources` is declared in `[skills.ki-repo].store_roles`, in a Knowledge Base or in a project repository, which `ki-repo` lets declare `["sources"]`, the repository follows the [source mirror content and derived label contract](standard-source-mirrors.md), and NOTE-4 reads its mirrors wherever this skill audits. It owns substantive extracts, one-file `ki-mirrors` declarations with `ki-mirror-type` and `ki-mirror-sha256`, and its enrichment work. Notes derived from a source rather than mirroring it record `ki-source-path` and `ki-source-sha256` instead, and are not mirrors. Search labels describe only checks over authorised Markdown; neither a label nor a backpack audit establishes source existence, fidelity or freshness. Both relationships are distinct from an acquisition adapter’s upstream provenance.

[Back to contents](#contents)

### 4.6 Onboarding a base to this skill

Because the zone model is fixed, onboarding is small - resolve only the **project bindings**, ideally in the base's root `AGENTS.md`, which every agent host loads; a `CLAUDE.md` imports it and keeps only its runtime-specific additions (see `ki-repo`'s repository standard):

1. **Notes store** - the canonical alias and location of the notes store, and the alias rule (always use the alias, never the raw mount).
2. **Sources store** - whether a paired sources store is declared, following [Source mirrors](#45-source-mirrors).
3. **Scope usage** - whether the base is Pillar-scoped (declare an active Pillar each session) or single-Pillar / flat.
4. **Writing standards** - language variant, citation format, structural norms (defaults: British English, cite source paths, concise prose).
5. **Domain pre-flight** - any extra reads before drafting; declared as a `preflight` list in the base's `.ki.toml` `[skills.ki-repo-kb]` table, not in `AGENTS.md`.
6. **Zone names** - only if a folder diverges from its canonical name during a migration; declared in `.ki.toml`, not `AGENTS.md` (see [Zone aliases](#47-zone-aliases-and-the-skillski-repo-kb-config-table)).
7. **Template overrides** - optional zone-keyed paths under `[skills.ki-repo-kb.templates]`, relative to the base.
8. **Shared store** - where the host declares a [shared store](#471-a-shared-store-in-the-zones), the part it links in, the zones and Pillars that resolve into it, and the team's process that governs it, such as committing straight to `main`, its own formatter and its own sources store, written in the host's `AGENTS.md`, since the part carries no orientation of its own.

A base that follows the structure and defines the notes store needs nothing more; the rest runs on defaults.

[Back to contents](#contents)

### 4.7 Zone aliases and the `[skills.ki-repo-kb]` config table

The zone set is fixed, but a base may hold a zone under a different local folder name — whether **mid-migration** (renaming toward the canonical name) or as a **standing local naming choice**. Any canonical zone (`admin` / `journal` / `pillars` / `resources`) or working area (`+` / `-`) may be aliased. A `Streams` alias names the retired zone and CONFIG-3 warns on it as an old form, as it does on a key in the old capitals, such as `Pillars`. So that the skill works against the real layout without hard-coding any one base's folders, the local folder name is a declared, reviewable override rather than a model change. (Bases that use an alias are recorded in [the source list](sources.md) for REFRESH.)

A required zone is present when its resolved path is a readable directory, including a symbolic link that resolves to one. Dangling links and links to files do not satisfy the zone layout. Recognising a linked zone as present does not relax the separate containment and safe-write checks used by CONFORM.

It lives in the base's `.ki.toml` under the skill's own table (the shared-file contract is owned by `ki-repo`; this skill owns the keys inside its table):

```toml
[skills.ki-repo-kb.zones]
# Canonical zone = this base's local folder. For a rename in progress, drop the
# line once the folder reaches its canonical name; omit the table when none diverge.
pillars = "<local folder name>"
```

Rules, following the `.ki.toml` contract:

- **Resolve every zone reference through the alias.** When the table maps a zone to a local folder, read, route, and write that zone at the mapped folder; the routing test, memory cascade, and digest paths all use the resolved folder.
- **Validate down, ignore across.** Warn on an unrecognised key under `[skills.ki-repo-kb]` (a typo or stale option should surface) and advise dropping one that merely restates a default (a zone mapped to its own canonical name). Do not validate another skill's table. Consume the shared `[skills.ki-repo].store_roles` declaration only to select source-mirror applicability and whether a [shared store](#471-a-shared-store-in-the-zones) is read; its owner retains validation authority.
- **Transitional or standing.** A zone alias may record an in-progress rename — removed once the base reaches the canonical folder name — or a permanent local naming choice the base keeps. Either way it is a folder-name mapping, never a change to the zone model itself.

[Back to contents](#contents)

#### 4.7.1 A shared store in the zones

A shared store is a partial knowledge base: a repository holding some of a whole base's zones, which people outside Knowledge Islands also commit to, linked into the host's zones by machine-local links such as mgit's symbolic links. Only the host declares it, as `shared` in `[skills.ki-repo].store_roles`, under `ki-repo`'s [kind and stores](../../../keystone/ki-repo/references/standard-repository.md#421-kind-and-stores). It is a role, never a path, and the host needs no `[skills.ki-repo-kb]` key for it: the zones in scope are those whose links resolve into the shared store. The part carries no `.ki.toml`, so it is never audited, conformed or registered on its own.

Without `shared`, every link out of the base stays unfollowed: a linked zone counts as present, nothing inside it is read, and a host link into it does not resolve. With `shared` declared, the audit follows each folder at or beneath a zone whose link resolves outside the base, and reads the notes there read only:

- **Warnings only, counted apart.** Every finding in the part is a warning, whatever its level in the host, and each rule gives one warning for the part, with its count and the notes listed beneath it, so the host audit stays readable. The rules read there are ZONE-2's same-name folder notes, ZONE-5, NOTE-1, NOTE-1a, NOTE-1b, NOTE-4 and LINK-1.
- **Not the note type.** NOTE-1c is not read in the part: its notes keep the team's own metadata.
- **Links.** A host link into the part resolves. A host wikilink that a note in the part makes ambiguous warns, counted apart, rather than failing; a host wikilink ambiguous among the host's own notes still fails.
- **Nothing written.** CONFORM and every fix write nothing through a link, and no link deeper inside the part is followed.

A link elsewhere in the base, in `+/`, `-/`, `docs/` or at the top level beside the zones, is never followed. Which other rules reach the part, its commits, Markdown formatting and write authority among them, is set by `ki-repo`, [`ki-git`](../../ki-git/SKILL.md) and `ki-authoring`; where the team's process meets a KI rule, the team's process wins.

[Back to contents](#contents)

### 4.8 Session digest structure

Declaring `[skills.ki-repo-kb]` requires the exact retained `-/_digests/README.md` scaffold. It remains as the visible capability boundary after the last digest is deleted; digest records themselves remain temporary outputs. While a base still spells the folder otherwise, as `-/_DIGESTS/`, ZONE-6 reads the scaffold there and CONFORM restores it there rather than adding a second folder, and `ki-repo`'s FOLDER-1 warns on the spelling.

Destination `-/_digests/<UTC timestamp>-<short-topic>.md`, beside the retained `README.md` scaffold: the timestamp in ISO 8601 basic form, `YYYYMMDDTHHMMSSZ`, keeping its `T` and `Z`, and the topic in lowercase kebab-case, as `20261216T121500Z-fy-workbooks-review-pack.md`, the name `ki-repo`'s [file-name rule](../../../keystone/ki-repo/references/standard-repository.md#414-file-names) sets; the topic a reader sees stays in the H1. While names migrate, a digest standing under the old form, `<YYYY-MM-DDTHHMMSSZ> <Short Topic>.md` with the topic in Title Case, also counts, within the tolerance window in [5.2](#52-the-fixed-names-and-their-old-forms), and `ki-repo`'s FOLDER-2 fails on it, since it reads the digest folder though it leaves the rest of `+/` and `-/` alone. ZONE-9 reads each name in its exact case, so `20261216t121500z-topic.md` and `2026-12-16T121500Z topic.md` are neither form, and warns on a name in neither. Frontmatter is `ki-note-type: session-digest` and `ki-retain-until: YYYY-MM-DD` (default 30 days from the write date). Body sections are:

- **Context** - what the session was about.
- **Decisions** - choices made and their rationale.
- **Facts Learned** - durable facts surfaced during the session.
- **Related Work** - links to the notes, Pillars, or work touched.
- **Keywords** - retrieval terms.

[Back to contents](#contents)

### 4.9 Commit gate

A Knowledge Base has no package toolchain, so its committed hooks are the `ki-repo` canonical pair for the `ki-repo-kb` shape, published as this skill's worked example under [`assets/githooks/`](../assets/githooks/):

- `pre-commit` checks the staged Markdown with rumdl under `ki-authoring` `MD-hook` and nothing else; and
- `commit-msg` runs `ki git check-message "$1"`.

The gate is check-only and never calls `ki`. A line that runs `ki repo audit`, `ki repo conform`, `ki repo repair`, `--fix` or `--write` fails `GATE-1`, because a commit gate reports and never rewrites, and the `ki-repo-kb` audit runs in CI with its whole-tree verdict.

Without a committed hook `GATE-1` is not applicable. `ki-repo` owns whether the hook exists (`HOOK-1`), is bound (`HOOK-2`) and matches its canonical text (`HOOK-4`) ([`ki-repo`'s commit gate](../../../keystone/ki-repo/references/standard-repository.md#45-commit-gate)).

[Back to contents](#contents)

### 4.10 Per-base config, not an extension skill

A base never ships a `<base>-kb` extension skill; what it needs differently is **declared**, so the mode logic stays in one place and the base specifics stay auditable:

- **Structured data** → the base's `.ki.toml` `[skills.ki-repo-kb]` table, read **validate-down**: `zones` aliases, `templates` overrides, `required_frontmatter`, and `preflight` (note paths or globs to read before drafting).
- **Narrative bindings** (store alias, scope usage, writing standards) → the base's root `AGENTS.md`.

Relationships to sibling skills use explicit boundaries, never extension. The Activity, Live Artifact, Enactment and principal checks are families of this skill's own audit ([4.13](#413-the-standards-behind-the-router)); coverage selects `ki-authoring` separately for Markdown conventions; no skill imports another. A genuinely base-specific _behaviour_ that no declaration can express is a signal to generalise it into this standard skill (a REFRESH candidate), not to fork a coupled one.

[Back to contents](#contents)

### 4.11 Admin subdivisions and the governance baseline

`admin/` always carries three subdivisions and its memory file, whether or not anything is in them yet:

- `governance/` (`admin/governance/_index.md`) holds decisions, charters, conformance records and structural agreements.
- `operations/` (`admin/operations/_index.md`) holds day-to-day operational artefacts such as Activities, runbooks and logs.
- `templates/` holds the base's note templates, every templates folder of the base standing there.
- `MEMORY.md` at the root of `admin/` stays the memory-cascade anchor, and ZONE-3 fails without it.

Three checks keep that shape, with the old names they look for in [5.2](#52-the-fixed-names-and-their-old-forms):

- **ADMIN-1** warns on a missing `governance/` or `operations/`, since a base may not yet need it, and passes without `templates/`, which this skill ships; on any other folder directly in `admin/`, which moves into `governance/` or `operations/` or to a Pillar; on a subdivision spelt in the old capitals, such as `Governance/`; and on a `governance/` or `operations/` without its folder page. A same-name `Governance.md` or `Operations.md` is the old form of the folder page and warns likewise.
- **ADMIN-4** warns on a fixed folder beneath `governance/` or `operations/` spelt in the old capitals. Any other folder beneath them, such as a `scripts/` or a `knowledge-management/` folder, is a subject folder, lowercase kebab-case too, and `ki-repo`'s FOLDER-1 fails it in Title Case.
- **ADMIN-5** warns on a folder named `templates`, in any case, anywhere in the base but `admin/templates/`, a Pillar's own included. A folder whose name only contains the word, such as a governance note's `Note Templates/`, is a subject folder; the working areas, `docs/`, hidden folders and graph folders are not read.

When `admin/governance/` is present, it holds `charter.md`, the scope, purpose and owner of the base, and `conformance.md`, the active skill set with adoption dates. EDUCATE and CONFORM create them as stubs under these kebab-case names; a missing one is a WARN. While names migrate, the old names `Charter.md` and `Conformance.md` also count, in exact case, and one standing under both names is a WARN as ambiguous ([5.2](#52-the-fixed-names-and-their-old-forms)). Decision Records stay with `ki-decision-records`.

[Back to contents](#contents)

### 4.12 Note templates

The skill ships zone-scoped starter templates under `assets/templates/<zone>/`: an Activity note in `admin/`; daily, weekly, monthly, meeting and session notes and a year page in `calendar/`; canonical notes, a folder page and the island's own people and organisations in `pillars/`; and external references, people, organisations and concepts under their own note types, with books, films, locations, poems, venues and videos as `resources/note`, in `resources/`. They are stubs of headings, frontmatter keys and inline prompts, filled during SAVE, EXTRACT and EDUCATE. A base may override or extend them with zone-keyed paths, relative to the base, under `[skills.ki-repo-kb.templates]`.

[Back to contents](#contents)

### 4.13 The standards behind the router

Each focused standard of this skill is checked by its own rubric families within `ki repo audit --skill ki-repo-kb`:

| Standard | Governs | Families | Keys under `[skills.ki-repo-kb]` |
| --- | --- | --- | --- |
| [Enactment gate](standard-enactment-process.md) | The one gate on canonical change, pointing to `ki-work` | ENACT | `process_note` |
| [Activities](standard-activities.md) | Activity notes in `admin/operations/activities/` | ACT | `activities_dir`, `backpack` |
| [Live Artifacts](standard-live-artifacts.md) | Markdown and HTML pairs in `admin/operations/live-artifacts/` | LA, LA-F | `artifacts_dir`, `sync_threshold_hours` |
| [Principal](standard-principal.md) | A Capital's governance surface, managed working-area folders and territorial declarations | PRINCIPAL | none |

The principal standard applies whenever the base is its territory's Capital, worked out from `[skills.ki-repo].capital` naming the repository itself; a base that is not its Capital reports those checks as not applicable. The `[skills.ki-repo-kb-activities]`, `[skills.ki-repo-kb-live-artifacts]`, `[skills.ki-repo-kb-principal]` and `[skills.ki-repo-kb-streams]` tables are not read; `ki-repo` warns on each until it is removed. The roadmap record checks run under `ki-work-roadmap`, and the Project registry's checks under `ki-work`.

[Back to contents](#contents)

### 4.14 A Capital's layout

Every Capital, a territory's principal Knowledge Base, has the shape every Knowledge Base shares, and on top of it the layout the owner settled:

- **Managed working-area folders.** The only ones are `+/_harbour/`, the Harbour area for deliveries, and `-/_digests/`, the session digests, each lowercase with the underscore that marks it.
  - Every other underscore folder is retired; the retired names are in [5.2](#52-the-fixed-names-and-their-old-forms).
  - The Harbour has no `inbox/` folder: its inbox is its dated delivery folders, `+/_harbour/<YYYY-MM-DD>-<slug>/`.
  - PRINCIPAL-5 and PRINCIPAL-6 warn, under the [principal standard](standard-principal.md#42-managed-working-area-folders).
- **A fixed root.** The shared folders `+/`, `-/` and `docs/`, the four zones at the top level and never inside a wrapper folder, and the standard root files; an engineering toolchain only where the base declares [`ki-engineering`](../../ki-engineering/SKILL.md); editor folders such as `.obsidian/` untracked. Hidden root files and folders, such as `.mgit.toml`, `.gitattributes`, `.rumdl.toml` and `.meta/`, stay at the root, where a tool reads each, and ZONE-1 passes them over. ZONE-1 warns on the rest, [4.1](#41-the-knowledge-islands-model).
- **One templates home.** Every templates folder, a Pillar's own included, lives at `admin/templates/` (ADMIN-5, [4.11](#411-admin-subdivisions-and-the-governance-baseline)).
- **Nothing absent.** All four zones with their folder pages, and `admin/` with `governance/`, `operations/` and `MEMORY.md`, are present even when empty (ZONE-1, ZONE-2, ZONE-3, ADMIN-1).
- **Lowercase names.** The four zones, the fixed folders of `admin/`, every subject folder beneath the zones and the managed folders are lowercase kebab-case, with no uppercase letter and no space, as `pillars/engineering-practice/` and not `pillars/Engineering Practice/`; a Title Case folder fails `ki-repo`'s FOLDER-1, and a Title Case note name fails its FOLDER-2. `MEMORY.md` stays as it is, like `README.md`, and a Wayfinder may keep showing zone labels in Title Case. ZONE-1, ADMIN-1, ADMIN-4, PRINCIPAL-5 and PRINCIPAL-6 find the old names; a base still on Title Case folder or note names migrates them by `ki-repo`'s [note-name migration route](../../../keystone/ki-repo/references/standard-repository.md#414-file-names). The entry points ADMIN-2, ADMIN-3 and PRINCIPAL-1 name, `charter.md`, `conformance.md`, `known-lands.md` and `enactment-process.md`, are lowercase too; their old Title Case names count while names migrate. The fixed names are in [5.2](#52-the-fixed-names-and-their-old-forms).
- **Plain items in `+/` and `-/` are left alone.** Only the two managed folders are named there, and the only check on a plain folder is its case, which `ki-repo`'s FOLDER-1 reads.

The checks know only this layout and warn, never fail, on the old one: a Capital not yet migrated is audited where it stands, and each old name draws a warning that the one-time migration renames it. CONFORM creates a new Capital with the new names and keeps it level, but renames nothing; a case-only rename goes in two steps through a temporary name, deepest first, since a case-insensitive file system and Git do not carry a plain move. Where a territory's zones span two repositories, the zones still stand at each top level.

[Back to contents](#contents)

## 5. Reference

The material below is what a tool reads and a person only looks up. Each rule in section 4 that needs it names the part it points to.

### 5.1 The fixed root

In addition to the folders [4.1](#41-the-knowledge-islands-model) requires, the root of a base holds only these fixed files and tooling:

- `README.md`, `AGENTS.md`, `CLAUDE.md`, `ROADMAP.md`, `LICENSE` and `.ki.toml`;
- every hidden file and folder a tool reads from the root; and
- an engineering toolchain, where the base declares `ki-engineering`.

[Back to contents](#contents)

### 5.2 The fixed names and their old forms

The fixed folder names a base uses, the old forms that draw a warning and the check that finds each, as [4.11](#411-admin-subdivisions-and-the-governance-baseline) and [4.14](#414-a-capitals-layout) describe. Each warning says the one-time migration renames the old form.

| Place | Fixed names | Old forms that warn | Check |
| --- | --- | --- | --- |
| The top level | `admin/`, `journal/`, `pillars/`, `resources/` | `Admin/`, `Calendar/` (now `journal/`), `Pillars/`, `Resources/` | ZONE-1 |
| The old roadmap and registry position | `docs/roadmap/` | `Streams/` | ZONE-1 |
| Directly in `admin/` | `governance/`, `operations/`, `templates/` | `Governance/`, `Operations/`, and the same-name `Governance.md` or `Operations.md` | ADMIN-1 |
| Beneath `governance/` | `decisions/`, `conventions/`, `policies/` | the same names in the old capitals | ADMIN-4 |
| Beneath `operations/` | `processes/`, `activities/`, `live-artifacts/` | the same names in the old capitals, `Live Artifacts/` being the old name of the last | ADMIN-4 |
| The session digests | `-/_digests/` | `-/_DIGESTS/` | ZONE-6, FOLDER-1 |
| A session digest's file name | `<YYYYMMDDTHHMMSSZ>-<short-topic>.md` | `<YYYY-MM-DDTHHMMSSZ> <Short Topic>.md`, which counts while names migrate and on which `ki-repo`'s FOLDER-2 fails | ZONE-9, FOLDER-2 |
| The entry points in `governance/` and `processes/` | `charter.md`, `conformance.md`, `known-lands.md`, `enactment-process.md` | `Charter.md`, `Conformance.md`, `Known Lands.md`, `Enactment Process.md`, which count while names migrate and on which `ki-repo`'s FOLDER-2 fails; both names at once is ambiguous | ADMIN-2, ADMIN-3, PRINCIPAL-1, FOLDER-2 |
| Managed working-area folders | `+/_harbour/`, `-/_digests/` | every other underscore folder, `_acquired`, `_acquire`, `_context`, `_batches`, `_migration`, `_trades`, `_logs` and `_work` among them | PRINCIPAL-5, PRINCIPAL-6 |

An old name that counts while names migrate does so within a tolerance window that has no date: it closes when FOLDER-2 passes in every territory, when a later change stops accepting the old form. Each name counts only in its exact case, read from the folder's listing.

[Back to contents](#contents)
