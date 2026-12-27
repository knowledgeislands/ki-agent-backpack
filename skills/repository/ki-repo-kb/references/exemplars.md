---
ki-document-type: exemplars@2026-11-17T00:55:00Z
---

# KB Exemplars

## Contents

- [Collections](#collections)
- [Selected patterns](#selected-patterns)
- [Activities, Live Artifacts and the roadmap](#activities-live-artifacts-and-the-roadmap)

Curated patterns showing what well-formed Knowledge Islands KB notes, folder structures, and zone layouts look like. Use these as concrete references when authoring notes, running CONFORM, or deciding whether a structural choice is correct. They are drawn from `ki-principal`, the canonical live KB, so they reflect real decisions made in a conforming base.

## Collections

| Source | URL | What it covers |
| --- | --- | --- |
| ki-principal | [knowledgeislands/ki-principal](https://github.com/knowledgeislands/ki-principal) | Zone layout, folder pages, frontmatter, link style † |

† `ki-principal` is the reference base the skill tracks; see `sources.md` for conformance status.

## Selected patterns

### Correct note frontmatter

Every KB note carries `ki-note-type`; the current exemplar also uses `ki-status`, `tags`, and `ki-author`. The `ki-note-type` field drives routing; `ki-status` carries a note-type-specific state where one exists; `tags` carry the topic context; `ki-author` records provenance for curation. Every field KI defines is `ki-` kebab case, while `tags`, an outside tool's field, keeps its name. The following is the canonical shape for `admin/_index.md`, the zone's folder page:

```yaml
---
ki-note-type: admin/zone
tags:
  - card/note
  - topic/knowledge-islands
ki-status: draft - May 2026
ki-author: AI-assisted
---
```

Key points: `ki-note-type` is the sole note-kind classifier and is constrained by the note's location; `tags` is a YAML list, never an inline string; the `ki-status` field uses a freeform date suffix so the age of a status assessment is visible without opening the note body; `ki-author` distinguishes human-authored, AI-authored, and collaborative notes (`AI-assisted` / `Manual` / `Mixed`).

### Folder-page structure (zone root)

Each zone opens on its `_index.md` folder page. The page body lists sub-areas as relative markdown links. From `admin/_index.md`:

```markdown
# Admin

## Overview

`admin` is the governance and operations zone …

## Structure

`admin` organises into two arms:

- **`governance/`** — artefacts that define what this island IS …
- **`operations/`** — artefacts that describe how this island RUNS …

## Contents

- [MEMORY](<MEMORY.md>) — root memory index: the island's active Admin content.
- [Charter](<governance/charter.md>) — island identity and adoption position.
- [Governance](<governance/_index.md>) — governance arm index.
- [Operations](<operations/_index.md>) — operations arm index.
- [Decisions](<governance/decisions/_index.md>) — the island's Decision Records.
```

The folder page's `## Contents` list uses descriptive note-relative Markdown links in angle brackets. Each sub-folder that has a named arm (`governance/`, `operations/`) gets its own `_index.md` folder page, creating a navigable tree one level at a time.

### Well-structured zone layout

`ki-principal` demonstrates the five canonical zones plus the two working areas:

```text
ki-principal/
├── +/                   ← inbound working area (unsettled, not yet routed)
├── -/                   ← outbound working area (leaving the base)
├── admin/               ← governance and operations (gated by Enactment Process)
│   ├── _index.md        ← zone folder page
│   ├── governance/
│   └── operations/
│       └── activities/  ← adopted behaviours, including recurring obligations
├── journal/            ← time-bound records (sessions, reviews)
├── pillars/             ← stable internal knowledge
│   ├── _index.md        ← zone folder page
│   ├── aesthetics/
│   ├── philosophy/
│   └── engineering-practice/
├── resources/           ← reference material with external origin
├── docs/                ← management, never another zone
│   ├── design/          ← designs the base's work needs (ki-design)
│   └── roadmap/
│       ├── _index.md    ← folder page and ledger (ki-work-roadmap)
│       ├── items/       ← roadmap records, one file each
│       ├── projects/    ← the Capital's Project notes (ki-work)
│       └── themes/      ← the Capital's theme pages (ki-work)
└── ROADMAP.md           ← orientation at the root
```

The working areas (`+/`, `-/`) keep their `README.md` pages and take no `_index.md`. A graph folder, any folder carrying a `_graph.md`, may sit wherever its owner puts it, at the top level beside the zones or inside a zone, under any name, and no check here reads inside it. Pillar folders inside `pillars/` match the island's topic arms — they are not fixed by the standard; what is fixed is that each opens on its own `_index.md` folder page.

### Internal vs external link style

Internal links are descriptive note-relative Markdown links in angle brackets, under `ki-authoring`'s [Markdown standard](../../../keystone/ki-authoring/references/standard-markdown.md#42-markdown-flavour). External links use inline markdown with descriptive anchor text; bare URLs are not written into note bodies. From a note in `admin/governance/`:

```markdown
<!-- Internal — descriptive note-relative Markdown link in angle brackets -->

See the [Charter](<charter.md>) for the island identity. See [Knowledge Islands](<../../pillars/philosophy/knowledge-islands.md>) for the portable model.

<!-- External — descriptive anchor text -->

See the [Agent Skills standard](https://agentskills.io/) for the published spec.

<!-- Wrong — a wikilink is legacy syntax, tolerated where it exists but never written fresh -->

See [[charter|Charter]] for the island identity.
```

The `ki-repo-kb` skill writes Markdown links inside the base, as in its own documentation. An existing wikilink is tolerated until its note is next edited, when the note migrates to GFM whole.

## Activities, Live Artifacts and the roadmap

Shapes for the Activity and Live Artifact standards, and the roadmap they sit beside.

### Activities

#### Slash-command activity

```yaml
---
ki-status: active
ki-realization: slash-command
ki-skill: ki-repo-kb
ki-author: AI-assisted
---
```

```markdown
# KB Audit

Runs `ki-repo-kb` AUDIT mode on demand to check the base structure against the KB standard.

Adopted because the KB grows rapidly and manual structure reviews are error-prone.
```

#### Scheduled-task activity

```yaml
---
ki-status: active
ki-realization: scheduled-task
ki-schedule-name: Morning Briefing
ki-schedule-env: scheduler
ki-author: AI-assisted
---
```

```markdown
# Morning Briefing

Runs each working day at 06:00. Reads the calendar, open roadmap records, and any outstanding items, then produces a briefing note in journal/.

Verify registration in the selected scheduling runtime. The base's Charter records the adoption position.
```

#### Conversational activity

```yaml
---
ki-status: active
ki-realization: conversational
ki-author: AI-assisted
---
```

```markdown
# Weekly Review

A recurring conversation with the island custodian each Friday to review the week's captures, route outstanding notes, and update the open roadmap records. No external artefact — invoked by the user.
```

### Live Artifacts

#### Minimal active artifact

`admin/operations/live-artifacts/status-board.md`:

```yaml
---
ki-status: active
ki-renders: html
ki-author: AI-assisted
---
```

```markdown
# Status Board

| Area    | Status  | Last updated |
| ------- | ------- | ------------ |
| Roadmap | 2 open  | 2026-06-27   |
| Inbox   | 0 items | 2026-06-27   |
```

The paired `status-board.html` is generated from this source and lives in the same directory.

#### Index entry

`admin/operations/live-artifacts/_index.md` entry:

```markdown
| Status Board | active | Current open roadmap records and inbox count. |
```

#### Archived artifact

```yaml
---
ki-status: archived
ki-renders: html
ki-archived: 2026-06-01
ki-archive-reason: Replaced by the consolidated Status Board.
ki-author: AI-assisted
---
```

### Roadmap and Activities

These illustrations show where a base's forward work and recurring obligations sit. They do not prescribe a base's repository code, roadmap areas or topical vocabulary.

```text
docs/
  roadmap/
    _index.md
    items/
      KB-OPS-001-establish-the-roadmap.md
      KB-GOV-002-record-local-authority.md
admin/
  operations/
    activities/
      _index.md
      weekly-knowledge-review.md
```

`docs/roadmap/items/` is flat. Horizon and lifecycle are frontmatter in each record, not folders. The illustrated Activity location is the default; use the base's configured `activities_dir` when different. Weekly Knowledge Review is one authoritative Activity with a recurring-work profile under [`ki-work`'s recurring-work standard](../../../keystone/ki-work/references/standard-recurring-work.md); its due run becomes a linked roadmap record, not a duplicate recurring definition.
