---
name: ki-repo-kb
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: detected
ki-guild: repository
ki-shared-dependencies: [ki-skills:rubric, ki-authoring:outside-fields, ki-authoring:held-paths]
ki-depends-on: []
ki-optional-depends-on: [ki-decision-records, ki-work-recurring]
ki-owns: ['-/_digests/README.md']
ki-contributes: ['.githooks/pre-commit']
description: >
  Create, query, update, distil or audit a KI knowledge base: its admin, journal, pillars and resources zones, the
  Enactment gate, Activity notes, Live Artifact pairs and a Capital's principal governance. Use for notes, session
  digests, search or base conformance; `ki-work-roadmap` owns roadmap records and `ki-authoring` document style.
argument-hint: 'audit | conform | digest | extract | help | improve | educate | query <question> | refresh | save | update <note>'
---

# Knowledge Islands KB

You are helping the user work with a **Knowledge Islands** knowledge base: one Markdown store organised to the Knowledge Islands structure. This SKILL.md is a router. It carries the shared model every mode needs and sends each concern to the standard that holds its rules; only a handful of store-level details come from the host base.

## The standards behind this router

Read the standard for the concern in hand before acting. All of them are checked by one audit, `ki repo audit --skill ki-repo-kb`, whose [generated rubric](references/rubric.md) lists every criterion. When authoring notes, running CONFORM or judging a structural choice, read the [exemplars](references/exemplars.md) drawn from a conforming base.

| Concern | Standard | Families |
| --- | --- | --- |
| Top-level folders, zones, working areas, linking, indexes, configuration, digests, commit gate, `admin/` subdivisions, templates | [Knowledge-base standard](references/standard-knowledge-base.md) | ZONE, CONFIG, ADMIN, ROUTE, MEM, LINK, GATE |
| Note metadata and the `ki-note-type` taxonomy | [Frontmatter standard](references/standard-frontmatter.md) | NOTE |
| The one gate on canonical change | [Enactment gate](references/standard-enactment-process.md) | ENACT |
| Activity notes in `admin/operations/activities/` | [Activity standard](references/standard-activities.md) | ACT |
| Markdown and HTML pairs in `admin/operations/live-artifacts/` | [Live Artifact standard](references/standard-live-artifacts.md) | LA, LA-F |
| A Capital's Charter, Known Lands, managed working-area folders and Harbour area | [Principal standard](references/standard-principal.md) | PRINCIPAL |
| Packets the acquire port delivers to a Capital | [Receiver triage](references/standard-acquired-triage.md) | none |
| Sources stores, wherever `sources` is declared | [Source mirror standard](references/standard-source-mirrors.md) | NOTE |
| Optional bounded retrieval for QUERY | [Derived search contract](references/standard-search.md) | none |

The principal standard applies whenever the base is its territory's Capital, which the audit works out from [`[skills.ki-repo].capital`](../../keystone/ki-repo/SKILL.md) naming the base itself; a base that is not its Capital skips it. These standards came from four skills folded or split here; the roadmap records in `docs/roadmap/items/` belong to [`ki-work-roadmap`](../../work/ki-work-roadmap/SKILL.md), and a Capital's Project registry in `docs/roadmap/projects/` and `docs/roadmap/themes/` to [`ki-work`](../../keystone/ki-work/SKILL.md). Decision Records stay with [`ki-decision-records`](../../authoring/ki-decision-records/SKILL.md), and an Activity's recurring-work profile with [`ki-work-recurring`](../../work/ki-work-recurring/SKILL.md). General document style stays with [`ki-authoring`](../../keystone/ki-authoring/SKILL.md).

## The Knowledge Islands structure

A base keeps the three top-level folders every repository shares, `+/` (inbound), `-/` (outbound) and `docs/` (management: `design/`, `diagrams/`, `guides/`, `specs/` and `roadmap/`, each made only when something goes in it), and adds four zones beside them — `admin/`, `journal/`, `pillars/`, `resources/`, lowercase, at the top level and never in a wrapper folder — each opening on an `_index.md` folder page, as does every folder beneath them. `+/` and `-/` are working areas, not zones, and keep their `README.md` pages. A knowledge graph imposes no folder structure: any folder carrying a `_graph.md` beside its `_index.md` is a graph, wherever it sits and whatever it is called, and the checks accept it and read nothing inside it, leaving its cards to [`ki-knowledge-graph`](../../keystone/ki-knowledge-graph/SKILL.md). A `_graph.md` at the root makes the whole base a graph: the zone, memory and digest-placement checks stay, and the card-level note and link checks stand down in the zones, while the working areas and `docs/` stay plain. A folder without `_graph.md` is plain Markdown. A `Streams/` folder is the old position of the roadmap and warns.

| Folder       | Holds                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------- |
| `+/`         | Inbound working area - inputs to further local work.† Exempt from most conventions. Not a zone. |
| `journal/`   | Time-stamped records: daily, meeting, session, weekly, monthly notes.                           |
| `pillars/`   | Internal canonical knowledge - the base's primary subject matter. One folder per pillar.        |
| `resources/` | External reference material that exists independently of this base.                             |
| `docs/`      | Management: the roadmap, designs, diagrams, guides and specifications. Never another zone.     |
| `-/`         | Outbound working area - produced artefacts (session digests, compiled outputs).‡ Not a zone.   |
| `admin/`     | Base-agnostic governance and operations, in `governance/`, `operations/`, `templates/`.     |

A Capital's layout, its managed working-area folders, root, templates home and lowercase names, is set in [the knowledge-base standard](references/standard-knowledge-base.md#414-a-capitals-layout); the checks warn, never fail, on the old capitalised names. A zone may sit under a different local folder name, declared as a **zone alias** in `.ki.toml`, not treated as a different zone. Each whole base is an "island"; a **Pillar** is a major strand of its subject matter (a case, a client, a domain, a theme).

† `+/` holds inputs to further local work, including locally created records.

‡ `-/` holds produced outputs awaiting use or delivery.

How notes link, and what `LINK-1` resolves and reports, is [the knowledge-base standard's 4.3](references/standard-knowledge-base.md#43-linking-within-a-base).

### Routing test

Produced outputs (session digests, compiled artefacts) **bypass this test** — they always go to `-/` (see [Mode DIGEST](references/mode-digest.md)).

For all other notes, most-specific match wins:

1. Time-bound record -> `journal/`.
2. Canonical internal knowledge -> `pillars/<Pillar>/`.
3. External reference (would exist without this base) -> `resources/`.
4. Unsure -> `+/<Title>.md` at the most specific applicable level.

Work is not a note: forward work is a roadmap record in `docs/roadmap/items/` under `ki-work-roadmap`, a recurring obligation an Activity note, and work in hand its work package in the Cairn store under [`ki-work-package`](../../work/ki-work-package/SKILL.md). Nothing in `pillars/` moves under `docs/`.

### Memory cascade

Root index `admin/MEMORY.md` lists the active Pillars. Where the base is Pillar-scoped, scope a session to one Pillar and load `pillars/<Pillar>/MEMORY.md` (and any per-Pillar profile index) before substantive work. Treat other Pillars as off-limits unless the user switches.

### Enactment gate

Substantive changes to `admin/`, `pillars/` or `resources/` need approved forward work, captured and delivered through `ki-work`. Time-bound `journal/` entries, `+/` triage and trivial fixes are exempt. The base's root `AGENTS.md` anchors the gate; [the Enactment gate standard](references/standard-enactment-process.md) holds its one statement and check.

## Project bindings

Almost everything is fixed. Narrative bindings come from the base's root `AGENTS.md`, which every agent host loads, then the root memory index: the **notes store** alias (default: "the base"), whether a **sources store** is paired under the [source mirror contract](references/standard-source-mirrors.md) (default: none), **scope usage**, Pillar-scoped or flat (default: Pillar-scoped), and **writing standards** (default: British English, cited source paths, concise prose).

Declarative overrides live in the base's `.ki.toml` `[skills.ki-repo-kb]` table, read validate-down, warning on an unrecognised key and never validating a sibling table: `zones` aliases, `templates` overrides, `required_frontmatter`, `preflight` reads, `strict_link_resolution`, `process_note`, `activities_dir`, `backpack`, `artifacts_dir` and `sync_threshold_hours`. [The knowledge-base standard's 4.7 and 4.13](references/standard-knowledge-base.md#47-zone-aliases-and-the-skillski-repo-kb-config-table) define each. Consume shared `[skills.ki-repo].store_roles` only to select source-mirror applicability and whether a declared `shared` store is read through the zones' links, warnings only ([4.7.1](references/standard-knowledge-base.md#471-a-shared-store-in-the-zones)), and `[skills.ki-repo].capital` only to decide whether the principal standard applies. A base never ships a `<base>-kb` skill: what it needs differently is declared (data) or written in its `AGENTS.md` (prose), never forked.

## Step 1 - Load context

1. The host's root `AGENTS.md`, which every agent host loads and a runtime-specific `CLAUDE.md` imports, is the authority on the bindings above; follow it. Read the root `admin/MEMORY.md` for active Pillars.
2. If the base is Pillar-scoped, declare or confirm the active Pillar, then load `pillars/<Pillar>/MEMORY.md` and any profile index. Confirm: "Session scoped to [Pillar]." If the user switches Pillar mid-session, re-scope before proceeding.
3. Pre-flight before writing anything substantive: scope cascade loaded; if the work engages a named person/entity with a profile note, read it first; run any domain pre-flight declared in `.ki.toml` (`preflight`) or the host's `AGENTS.md`.

## Operating modes

Step 2 - determine the mode and load its procedure. Invoked as `help` / `-h` / `?`, it explains itself and stops — the generated HELP block (name, purpose, invocation, modes, off-ramps), taking no action. With no mode it does the same, then, in an interactive session only, offers the mode choice via `AskUserQuestion`, prompting for any `argument-hint` target the chosen mode shows. The shared model above stays loaded; each mode's _procedure_ lives in its own on-demand file, so read only the one the request selects. It carries the universal four **AUDIT · CONFORM · EDUCATE · REFRESH** (EDUCATE scaffolds a base), the session-level **IMPROVE**, and the note modes **DIGEST · EXTRACT · QUERY · SAVE · UPDATE**. SAVE also authors a new Activity note or Live Artifact source. Modes are named and alphabetical.

| Mode    | Fires on                                                  | Read before acting                            |
| ------- | --------------------------------------------------------- | --------------------------------------------- |
| AUDIT   | "audit my knowledge base / is it structured right"        | [mode-audit.md](references/mode-audit.md)     |
| CONFORM | "bring my base into line / fix the structure"             | [mode-conform.md](references/mode-conform.md) |
| DIGEST  | "write a session digest"                                  | [mode-digest.md](references/mode-digest.md)   |
| EXTRACT | "distil this conversation into notes"                     | [mode-extract.md](references/mode-extract.md) |
| IMPROVE | continuous-improvement sweep (at session end)             | [mode-improve.md](references/mode-improve.md) |
| EDUCATE | "set up a new knowledge base"                             | [mode-educate.md](references/mode-educate.md) |
| QUERY   | "what do my notes say / search my notes"                  | [mode-query.md](references/mode-query.md)     |
| REFRESH | "is the KB skill still current" (on its declared cadence) | [mode-refresh.md](references/mode-refresh.md) |
| SAVE    | "save to my notes / capture this / add an activity or live artifact" | [mode-save.md](references/mode-save.md)       |
| UPDATE  | "update the note on X"                                    | [mode-update.md](references/mode-update.md)   |

The memory cascade and the Enactment gate apply on every fire, before any mode procedure loads.

## Notes

- This skill assumes the Knowledge Islands structure. If a base does not follow it, or a binding cannot be resolved and no default fits, ask the user rather than guess.
- After changing the catalogue under `scripts/rubric/items/`, regenerate the published rubric with `ki dev skill rubric ki-repo-kb --write`.
