---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T23:09:04Z
ki-status: in force
---

# Diagrams standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 The tool: Archify](#41-the-tool-archify)
  - [4.2 Tool preference by diagram kind](#42-tool-preference-by-diagram-kind)
    - [4.2.1 The order](#421-the-order)
    - [4.2.2 Sketch, then beautify](#422-sketch-then-beautify)
    - [4.2.3 Inspiration only](#423-inspiration-only)
    - [4.2.4 KI's own tool](#424-kis-own-tool)
  - [4.3 Choosing a diagram type](#43-choosing-a-diagram-type)
  - [4.4 Committed forms](#44-committed-forms)
    - [4.4.1 The forms](#441-the-forms)
    - [4.4.2 Naming](#442-naming)
  - [4.5 The manifest](#45-the-manifest)
  - [4.6 Embedding](#46-embedding)
  - [4.7 Privacy](#47-privacy)
  - [4.8 Regeneration and freshness](#48-regeneration-and-freshness)
    - [4.8.1 Refreshing a diagram](#481-refreshing-a-diagram)
    - [4.8.2 The build command](#482-the-build-command)
    - [4.8.3 The SVG exporter](#483-the-svg-exporter)
    - [4.8.4 Without Archify or a browser](#484-without-archify-or-a-browser)
  - [4.9 Island diagrams](#49-island-diagrams)
- [5. Reference](#5-reference)
  - [5.1 The manifest's fields](#51-the-manifests-fields)
  - [5.2 Commands](#52-commands)
  - [5.3 KI symbols for node icons](#53-ki-symbols-for-node-icons)

## 1. Introduction

This standard defines how a Knowledge Islands repository or knowledge-base island keeps diagrams: living diagrams that explain the system as built, traced from named source files and kept current as the code changes, and [island diagrams](#49-island-diagrams) that explain a model or process. The hosted rubric enforces its mechanical criteria; the generated [rubric](rubric.md) publishes every criterion, and [exemplars](exemplars.md) point at a conforming set. It was established by the `apps-observatory` pilot (`KI-OBSERVA-APP-034` there) and adopted as a harness standard by `KI-HARNESS-GOV-131`. The decisions and sources behind it are in [the sources file](sources.md).

The rules follow a diagram from its tool to its upkeep. They name the tool and the order in which tools are preferred ([4.1](#41-the-tool-archify) and [4.2](#42-tool-preference-by-diagram-kind)), choose a diagram's type from the question it answers ([4.3](#43-choosing-a-diagram-type)) and set the forms a diagram is committed in, how they are named and the manifest that lists them ([4.4](#44-committed-forms) and [4.5](#45-the-manifest)). They then say how a diagram is embedded ([4.6](#46-embedding)), what it must never carry ([4.7](#47-privacy)), how it is kept fresh and rebuilt ([4.8](#481-refreshing-a-diagram) onwards) and how the same rules apply to a knowledge-base island ([4.9](#49-island-diagrams)). The manifest's fields, the commands and the KI symbols the exporter draws are in [section 5](#5-reference).

[Back to contents](#contents)

## 2. Scope

How a Knowledge Islands repository or knowledge-base island keeps its diagrams.

### 2.1 In scope

- The tool, and the order of tools for each kind of diagram.
- Choosing a diagram's type from its question.
- The committed forms, their names and the manifest.
- Embedding, privacy, and regeneration and freshness, with the build command and the SVG exporter.
- Island diagrams.

[Back to contents](#contents)

### 2.2 Out of scope

- Where a guide may embed a diagram: [`ki-guides`](../../ki-guides/SKILL.md).
- The design tokens and glyphs the `ki` forms are painted from: [`ki-design-system`](../../../design/ki-design-system/SKILL.md).
- How a design is shaped, and where its diagrams go: [`ki-design`](../../../keystone/ki-design/SKILL.md) and [`ki-work design`](../../../keystone/ki-work/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Dark variant** | `dark/<slug>.svg`, a diagram's optional dark-theme SVG beside its light `<slug>.svg`, sharing its slug and source. **Standard:** this one, [4.4.1](#441-the-forms) |
| **Living diagram** | A diagram that explains the system as built, traced from named source files and kept current as the code changes. **Standard:** this one, [1](#1-introduction) |
| **Island diagram** | A diagram in a knowledge-base island that explains a model or process, traced from the notes it draws on. **Standard:** this one, [4.9](#49-island-diagrams) |
| **Manifest** | `docs/diagrams/diagrams.toml`, the machine-readable authority listing each diagram by slug. **Standard:** this one, [4.5](#45-the-manifest) |
| **Receipt** | `<slug>.receipt.json`, the proof that a committed viewer was rendered from the committed source. **Standard:** this one, [4.4.1](#441-the-forms) |
| **Stale** | Said of a diagram when a path it was traced from changes in a way its `stale_when` names. **Standard:** this one, [4.8.1](#481-refreshing-a-diagram) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

[Back to contents](#contents)

### 4.1 The tool: Archify

Diagrams are authored with [Archify](https://tt-a1i.github.io/archify/) (Apache-2.0), installed for the principal as an Agent Skill through Rig (`[skill.archify]`, source `tt-a1i/archify`). Its command line is `node <archify>/bin/archify.mjs`, where `<archify>` is the installed skill directory.

Archify was chosen on 2026-10-03 against six criteria: visual quality, a committable text source, local-first use for private repositories, SVG and interactive HTML output, generation from code, and licence and maintenance. It has the best look of the tools considered, a JSON source, local use, interactive HTML, a dual-theme SVG through its viewer and its own `export-svg` command, and the ten diagram types below. Its limits are known and accepted:

- nodes are placed by hand, except that Archify 3.3.4 lays out a Lifecycle diagram from its structure and lets an Architecture diagram opt into automatic placement with `layout.mode: "auto"`;
- it has no route or import-graph importer: its Code Analysis module reads a repository's import graph into its own workbench, not into a diagram source.

Mermaid and Graphviz are excluded as not good enough to look at. The rest of the field was judged as follows.

- **Mermaid:** its place is pending re-evaluation on its current rendering (state, Sankey), which has much improved; until that re-evaluation settles it, the exclusion and the audit warning below stand.
  - The audit warns on each fenced `mermaid` block left in the repository's tracked Markdown, naming its file and line, until it is replaced by an Archify diagram or the owner decides to keep it.
  - A kept diagram carries `<!-- ki-diagrams: keep mermaid -->` on the line before its fence, so the decision sits beside it.
  - Mermaid diagrams found in a repository are replaced by Archify diagrams wherever Archify can carry them, such as activity diagrams, and the rest are flagged to the owner to decide.
- **D2:** allowed only for maps generated mechanically from code, such as a route manifest or a dependency graph, styled from the Tessera tokens; it has no interactive HTML.
- **LikeC4:** models architecture only, though each model defines its own element kinds beyond C4's.
- **Structurizr:** looks dated.
- **Stately Sketch:** draws state machines only, read from XState code, JSON, YAML or Mermaid.
- **SlickMap:** has no dark theme.
- **Ilograph, Eraser and IcePanel:** need payment or SaaS, which fails the private-repository rule.
- **tldraw and Excalidraw:** are hand-drawn rather than generated.
- **react-scanner, Storybook Composition and framework route visualisers:** are category mismatches.

[Sources](sources.md) lists the evidence for each, and [tool preference by diagram kind](#42-tool-preference-by-diagram-kind) ranks the candidates in preference order.

The tool choice is recorded here rather than in a Decision Record. `ADR-KI-HARNESS-TOOLCHAIN-002` lists Archify among the backpack's adopted complementary tools and links back to this section.

[Back to contents](#contents)

### 4.2 Tool preference by diagram kind

The tool preference order, how a diagram is sketched and then beautified, the tools kept for inspiration, and KI's own tool.

[Back to contents](#contents)

#### 4.2.1 The order

The diagram tools are ranked as candidates for each kind of diagram, in a preference order, so that the best use is made of them. The order is built only from the owner's stated likes:

1. **Archify** first: "I really like Archify".
2. **Liked:** Stately/XState ("Stately might be pretty decent"), LikeC4 for C4 architecture ("the C4 ones, they're really good") and Isoflow/FossFLOW ("I love Isoflow as well"). FossFLOW's own repository has gone, leaving the open-source [Isoflow](https://github.com/markmanx/isoflow) and unofficial FossFLOW forks.
3. **Then**, in this order: Mermaid, D2/TALA, D3 used directly ("we shouldn't rule out using D3 directly"), Typst/fletcher and TikZ.

For each kind of diagram, reach for the first tool in that order that can draw it:

| Kind                                          | Archify type   | Preference order                              |
| --------------------------------------------- | -------------- | --------------------------------------------- |
| Architecture: parts and how they connect      | `architecture` | Archify, Isoflow/FossFLOW†, Mermaid‡, D2/TALA |
| C4 views: context, container, component       | `architecture` | Archify, LikeC4, Mermaid‡, D2/TALA            |
| Workflow                                      | `workflow`     | Archify, Mermaid‡, D2/TALA                    |
| Sequence                                      | `sequence`     | Archify, Mermaid‡, D2/TALA                    |
| Data flow                                     | `dataflow`     | Archify, Mermaid‡, D2/TALA, D3                |
| State machine                                 | `lifecycle`    | Archify, Stately/XState§, Mermaid‡            |
| Entities and their relationships              | `erd`          | Archify, Mermaid‡, D2/TALA                    |
| Classes, interfaces and how they relate       | `class`        | Archify, Mermaid‡, D2/TALA                    |
| Quantities flowing between stages (Sankey)    | none           | Mermaid‡, D3                                  |
| Tree or hierarchy                             | `tree`         | Archify, Mermaid‡, D2/TALA, D3                |
| Events on a clock                             | `timeline`     | Archify, Mermaid‡, D3                         |
| Where the time went in one run                | `waterfall`    | Archify, D3                                   |
| Map generated from code: routes, dependencies | none           | D2/TALA, D3                                   |
| Isometric picture of infrastructure           | none           | Isoflow/FossFLOW                              |
| Figure inside a typeset document              | none           | Typst/fletcher, TikZ                          |

† Where an isometric picture of the infrastructure reads better than a flat diagram.

‡ Pending re-evaluation on its current rendering (state, Sankey). Until then a committed Mermaid block draws the audit's warning and stays only by the owner's `keep mermaid` decision.

§ Where the machine is an XState machine.

The order says which tool to reach for. It widens nothing about what is committed: a committed diagram under this standard is still an Archify source and SVG listed in the manifest, D2 keeps its allowance for maps generated from code, and committing another tool's output in its own right waits until this standard adopts that tool.

[Back to contents](#contents)

#### 4.2.2 Sketch, then beautify

To find a diagram's shape quickly, sketch it in Mermaid and iterate on the simplified output; once the shape settles, beautify it in Archify, which gives the committed form. A sketch is a working draft: keep it in the conversation or a temporary folder, out of the committed diagram set, since a Mermaid block left in tracked Markdown draws the audit's warning like any other.

[Back to contents](#contents)

#### 4.2.3 Inspiration only

Ilograph, Eraser, IcePanel and Napkin are paid or software-as-a-service tools, which fails the private-repository rule. They are inspiration only: study what they do well and reverse-engineer the parts KI likes into its own tools.

[Back to contents](#contents)

#### 4.2.4 KI's own tool

[infoschematics](https://infoschematics.info/) is Knowledge Islands' own diagramming tool, to grow: "we should probably end up coming up with things that are our own diagramming tools as part of knowledge islands ... infoschematics is a Knowledge Islands tool". It is not yet ranked; where it carries a kind of diagram well, propose it for the order above by a change to this standard.

[Back to contents](#contents)

### 4.3 Choosing a diagram type

A diagram answers one question for one audience. Choose the type from the question, not from the subject:

| Question                                                       | Type           |
| -------------------------------------------------------------- | -------------- |
| What are the parts, and how do they connect or depend?         | `architecture` |
| What steps does a process take, and where can it stop or fork? | `workflow`     |
| What happens, in order, between participants for one request?  | `sequence`     |
| Where does data come from, what transforms it, where does it go? | `dataflow`   |
| What states does one thing move through, and on what events?   | `lifecycle`    |
| What entities does the data hold, with which keys, and how do they relate? | `erd` |
| What types does the code define, and how do they inherit, compose or depend? | `class` |
| How does one thing break down into parts, each part under one parent? | `tree` |
| What happened, or will happen, and when?                       | `timeline`     |
| Where did the time go in one request or run?                   | `waterfall`    |

Three common questions map onto these types:

- **A site map** is an `architecture` diagram read top to bottom, one node per page or view, labelled with the route that feeds it.
- **Component structure and state ownership** is an `architecture` diagram with each state holder labelled by its lifetime.
- **A state machine** is a `lifecycle` diagram.

If a question needs two types, it is two questions; draw two diagrams.

[Back to contents](#contents)

### 4.4 Committed forms

The forms a diagram is kept in, and how it is named.

[Back to contents](#contents)

#### 4.4.1 The forms

Each diagram has up to five forms under `docs/diagrams/`:

- **Source** - `<slug>.<type>.json`, the Archify input. It records the repository revision and cites the file and line each node was traced from. It is the thing to edit. Always committed.

- **SVG** - `<slug>.svg`, self-contained, with no reference outside the file other than a fragment or an inline `data:` URI. Always committed. Its form is the manifest's `svg_form`:
  - `dual`, the default for living diagrams: Archify's own `auto` export, dark by default and light under `prefers-color-scheme: light`, fonts inlined;
  - `light`: Archify's own `light` export, the light theme alone, its stylesheet and fonts inlined as in `dual`;
  - `dark`: Archify's own `dark` export, the dark theme alone, likewise;
  - `ki`: a static form painted from Tessera's light role, wash and font tokens, the `tessera-tokens` package the backpack vendors, with every paint resolved to a plain attribute, no `<style>`, no CSS variable and no `@font-face`, and each node icon whose meaning a KI symbol carries drawn as that symbol's glyph, so it renders the same in any SVG viewer, `rsvg-convert` included, for a design report or a page in the Knowledge Islands look;
  - `ki-dark`: the `ki` form in Tessera's dark appearance, since a static SVG carries one palette and the KI theme maps both the dark and light appearances. `ki-night` is its deprecated alias, accepted for one release so no repository declaring it breaks; use `ki-dark`.

  A design report uses `ki` or `light`, committed beside the subject's Project note as `ki-work design` sets.

- **Dark variant** - `dark/<slug>.svg`, optional: the same diagram drawn for a dark theme, beside a light `<slug>.svg`, for a page that embeds one file per theme as [embedding](#46-embedding) sets. It has the same slug and the same one source, is self-contained as the SVG is, and is never committed without its light partner. Archify's `dual` form needs none, as it carries both themes; the `dark` export of a `light` diagram is one, and the `ki-night` export of a `ki` diagram another.

- **Interactive HTML** - `<slug>.html`, the finalized viewer with search, focus, zoom and source links, roughly 800 KB per diagram. Committed only for a diagram whose manifest table sets `commit_html = true`, as a repository that serves its diagrams does, or one whose readers open the viewer from a checkout or a forge; the opt-in then requires it. Otherwise it is rebuilt locally under `+/diagrams/<slug>/` and never committed.

- **Receipt** - `<slug>.receipt.json`, beside each committed viewer and only there: the proof that the viewer was rendered from the committed source. It holds the receipt schema version, the slug and type, the source and HTML file names with their SHA-256 hashes and byte counts, and the renderer's name and version, with no local path, so it is portable. [The build command](#482-the-build-command) writes it with the viewer, and it is never hand-edited. A viewer whose receipt is missing or no longer matches its source and HTML is stale, whatever its `last_checked` says: a matching receipt never refreshes `last_checked`, and a stale `last_checked` never fails the receipt.

`docs/diagrams/` holds nothing else apart from the manifest and its `_index.md`, and `docs/diagrams/dark/` nothing but dark variants.

[Back to contents](#contents)

#### 4.4.2 Naming

The slug is lower-case kebab-case and names the question's subject, not the type: `beacon-request`, not `sequence-1`. The type is the file's second extension and matches the manifest's `type`. One slug, one diagram: a dark variant takes its light file's slug under `dark/`, never a suffix such as `<slug>-dark.svg`, and has no manifest table of its own.

[Back to contents](#contents)

### 4.5 The manifest

`docs/diagrams/diagrams.toml` is the machine-readable authority: a reader such as the Observatory can list a repository's diagrams and flag stale ones without parsing prose. It has one table per slug and no other content. Every field is required except `commit_html` and `svg_form`.

The fields, with what each holds, are in [5.1](#51-the-manifests-fields). In short: the diagram's `type`, the `question` it answers and its `audience`; the paths it was `traced` from and the changes that make it `stale_when`; the prompt to `regenerate` it and the commit it was `last_checked` against; and the two optional fields, `commit_html` and `svg_form`.

`docs/diagrams/_index.md` is the reader-facing index and the folder's page, with no `README.md` beside it, under [`ki-authoring`](../../../keystone/ki-authoring/SKILL.md)'s docs-folder rule; an earlier `README.md` alone is still read, with a warning, until renamed.

- It holds a short introduction, one section per diagram stating its question in prose, and the SVG embedded with `![Title](<slug>.svg)`, or, for a diagram with a [dark variant](#441-the-forms), the `<picture>` pair whose `<img>` is `<slug>.svg`.
- A diagram with `commit_html = true` also links its figure to `<slug>.html`, for example `[![Title](<slug>.svg)](<slug>.html)`.
- It does not repeat the manifest's operational fields.
- Both templates ship in the skill's `assets/`.

[Back to contents](#contents)

### 4.6 Embedding

A diagram is embedded as its SVG, never as a screenshot. The inline figure always links onward to the interactive view:

- **A diagram that commits its HTML** under `commit_html = true` links the figure to it: in `_index.md` as a link around the image, and on a site that serves its diagrams, for example, as an **Interactive** control that opens the viewer in an overlay, or in a new tab on a modified click.
- **A diagram that does not** commits only the source and the SVG. A reader that can build the HTML locally, such as the Observatory, offers the interactive view once `finalize` has written it under `+/diagrams/<slug>/`, and otherwise says it is not built.

Any other Markdown document embeds a diagram with a relative path to its SVG. Where a guide may embed one is `ki-guides`' concern.

A page or app embeds the SVG as an image, an `<img>` or a Markdown image, never inlined into its own markup: a `dual` SVG carries its own `<style>` and theme, which a strict `style-src` Content Security Policy blocks and an app's `[data-theme]` rules override (Cairn, November 2026). A page with its own theme switch embeds the static forms as one file per theme, such as `ki` and `ki-night`, rather than the `dual` form's media query. An SVG drawn for a page read on a phone is 400 units wide with no text under 18 units, so that at 375 px no text falls below 16 px (`apps-agenticecosystems.info` `1ff89c5`).

The dark file of such a pair is the diagram's [dark variant](#441-the-forms), `dark/<slug>.svg`, never a second slug. A page or README that follows the reader's system theme embeds the pair as a `<picture>` whose `<source>` carries the dark file under `prefers-color-scheme: dark`, with the light file as the `<img>`, so a reader that ignores `<source>` still shows the light diagram (`apps-ninja.midnight.tower` `9b5c1c7`):

```html
<picture>
  <source srcset="dark/data-boundaries.svg" media="(prefers-color-scheme: dark)" />
  <img src="data-boundaries.svg" alt="Data boundaries" />
</picture>
```

A page whose own theme switch overrides the system theme swaps the same two files under its theme attribute instead.

[Back to contents](#contents)

### 4.7 Privacy

No committed source, SVG or HTML may carry:

- a local absolute path (`/Users/...`, `/home/...`, a temporary directory) or a `file://` URL;
- a personal identity, such as a person's name, though an email address may appear;
- a private repository's name, note content, or a commit subject.

Sources cite repository-relative paths. A repository URL in a source's metadata is the repository's own public remote or is omitted. The audit checks the mechanical cases; naming a private repository or a person is a judgment it asks for.

**Citations.** Where the remote is public, a diagram may cite the revision and lines it was traced from through Archify's own citation object, which carries the repository URL. Where the remote is private, the citation is URL-free: a `traced` entry in the manifest, and the node metadata in the source, carry `path:revision:lines`, the repository-relative path, the short revision and the line or line range, as in `src/beacon.ts:0123abc:12-40`, with no URL, no repository name and no commit subject. A source may also cite paths alone, as before. The audit accepts either form, reads the path part of a cited entry for the [freshness](#48-regeneration-and-freshness) check, and fails an entry whose suffix is neither a revision nor a revision and lines. This form extends the rule above without a new privacy exception.

[Back to contents](#contents)

### 4.8 Regeneration and freshness

When a diagram goes stale and how it is refreshed, the build command and the SVG exporter that do it, and what runs without Archify or a browser.

[Back to contents](#contents)

#### 4.8.1 Refreshing a diagram

A diagram goes **stale** when a path it was traced from changes in a way its `stale_when` names. The audit compares each diagram's `traced` paths, the path part of a cited entry, between `last_checked` and `HEAD` in read-only Git history and warns on any change; whether the change matches `stale_when` is judgment.

To refresh a stale diagram, or to confirm a warned one:

1. Give an agent with the Archify skill the diagram's `regenerate` prompt and its current source. Ask it to re-trace from the repository and keep the existing layout wherever the facts have not changed.
2. Rebuild and check it with the finalize command in [5.2](#52-commands). All four gates - validate, deliver, check, browser check - must pass.
3. Re-export the SVG with the export command in [5.2](#52-commands), passing the manifest's `svg_form` where it is not `dual`. A diagram with `commit_html = true` also copies the finalized `<slug>.html` to `docs/diagrams/` and writes its receipt, which the build command does for it.
4. Set `last_checked` to the commit the diagram was traced against.

[The build command](#482-the-build-command) runs steps 2 and 3 for every listed diagram at once.

A change outside `stale_when` needs no rebuild: review it, then advance `last_checked`.

To add a diagram, write its manifest table and `_index.md` section first, then author the source, finalize, export, and set `last_checked`.

Each working folder `+/diagrams/<slug>/` carries a `mark.toml` sidecar at its root that says who wrote it and when, under the `ki-delegation` background-run standard's [working-area marks](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#442-working-area-marks), which names its fields in one place. The mark is working-area provenance only: neither Archify's `<slug>.delivery.json` beside the HTML nor the committed `<slug>.receipt.json` carries it, so a rebuild leaves the committed receipt unchanged. The audit warns on a working folder without a well-formed mark.

[Back to contents](#contents)

#### 4.8.2 The build command

The build command, `build-html.ts` (its synopsis is in [5.2](#52-commands)), builds every diagram the manifest lists, or the named ones, in one local command.

- Each is finalized as step 2 runs it, with a fresh `--out-dir` at `+/diagrams/<slug>/build/`, and a diagram with `commit_html = true` has its HTML copied to `docs/diagrams/<slug>.html` with its receipt, refused where Archify's own delivery receipt vouches for other bytes; `--svg` also re-exports each SVG as step 3 does.
- After a successful finalize it writes the folder's `mark.toml`, naming the `session`, with `--work <id>` naming the work.
- A failing gate stops the build before that diagram's committed forms are touched.
- `--check` renders nothing and needs neither Archify nor a browser: it fails when a committed viewer's receipt is missing or does not match, and a repository's pre-commit hook runs it on the staged snapshot so a commit that changes a source or viewer without re-rendering is refused.
- It finds Archify at `ARCHIFY_HOME` when set, otherwise as the Agent Skill the Rig install places in the runtime's skills directory, and never edits a source or the manifest.
- A repository may bind it to a repository-owned `self:` package script.

[Back to contents](#contents)

#### 4.8.3 The SVG exporter

The SVG exporter, `export-svg.ts`, wraps Archify's own SVG export, which Archify added in 3.3; the synopses of both are in [5.2](#52-commands).

- Archify's command opens the finalized HTML in the system Google Chrome or Chromium, headless, runs the viewer's Export menu and keeps the downloaded file, so the committed SVG is exactly what a reader's click would produce and cannot drift from Archify's own serialiser.
- The `dual`, `light` and `dark` forms are its `auto`, `light` and `dark` exports, written as Archify writes them; Archify refuses an existing output file, so the exporter has it write into a fresh folder and moves the result into place.
- It fails closed: a result that is not an SVG, or one carrying an external reference, is refused rather than written.

The exporter keeps only the forms Archify's command does not offer: `ki` and `ki-dark` (and the deprecated `ki-night` alias), painted in the Tessera palette. For each:

- it first takes Archify's `dual` export as above, then opens that file in the same browser under the form's Archify theme, light for `ki` and dark for `ki-dark`, with the Archify theme variables set from the Tessera tokens;
- it draws each node icon whose meaning a KI symbol carries with that symbol's glyph, scaled from the glyph's 24-unit grid to Archify's 16, as [5.3](#53-ki-symbols-for-node-icons) lists; every other icon stays as Archify draws it;
- it then writes every computed paint, stroke and text property as a plain attribute, drops the stylesheet, classes, inline styles and hidden elements, and sets the font family to the Tessera monospace stack;
- it refuses a result that still carries a `<style>` element, a `var(` reference or an `@font-face` rule.

The Tessera values are copied from the backpack's vendored `tessera-tokens` package in `scripts/internal/tessera-tokens.ts`, whose test compares them against that package's token file; the glyphs are vendored in `scripts/internal/ki-design-glyphs.ts`, whose test compares each with its glyph file and its symbol's icon.

For the painting the exporter drives the browser itself, found and launched the way Archify's own browser gate finds and launches it:

- `ARCHIFY_CHROME` names the executable when set, otherwise the platform's fixed install paths are tried before the commands on `PATH`;
- the browser runs headless with a throwaway profile, speaking the DevTools Protocol over its remote-debugging pipe;
- the browser is closed under the headless-browser rule in [`ki-engineering` 4.2.6](../../../repository/ki-engineering/references/standard-engineering.md#426-the-users-working-environment) (HEADLESS-CLOSE a): pid recorded, closed in `finally` and on exit and signals, profile deleted; on a shared workstation a bot runs it one at a time under the shared `lockf` lock, and a large run goes to the machine set aside for heavy work (BROWSER-SHARED a);
- the exporter carries its own small port of that route, so it depends on no Archify internals beyond the `export-svg` command;
- its `dual` output was checked byte for byte against the viewer route it replaced on Archify 3.3.4, and its `ki` and `ki-dark` output with it.

[Back to contents](#contents)

#### 4.8.4 Without Archify or a browser

Both are optional prerequisites. AUDIT, and the build command's `--check`, read committed files and Git history only and run without either. EDUCATE, REFRESH and authoring stop without Archify and give the Rig install instruction. The exporter stops without a Google Chrome or Chromium and gives Archify's own message, `Chrome or Chromium is unavailable. Set ARCHIFY_CHROME to its executable path.`; it stops without Archify and gives the Rig install instruction, and where the installed Archify predates 3.3 and its `export-svg` command, it asks for an update. The browser is the machine's, not a development dependency of the adopting repository or of the backpack.

[Back to contents](#contents)

### 4.9 Island diagrams

A knowledge-base island keeps diagrams too, under the same tool, types, forms, manifest and privacy rules. An island diagram explains a model or a process rather than code, so its source and manifest cite the notes it draws from in place of traced source files: `traced` lists those notes' island-relative paths, and the audit's freshness check reads their history as it reads code. Its `stale_when` names the changes to those notes that would make it untrue. An island usually embeds its diagrams in notes and reports rather than serving a viewer, so a single-theme `light` or a static `ki` form often suits it better than `dual`.

The canonical backpack commit gate consumes the published `diagram-receipts` and `staged-diagram-receipts` modules under [`ki-repo-backpack`](../../../repository/ki-repo-backpack/SKILL.md) GATE-2. It compares index blobs using the same receipt checker as DIAG-6; working files never supply staged evidence, and a missing staged source or viewer is refused alongside missing or mismatched receipts. Ordinary DIAG-6 continues to check the supplied repository files.

[Back to contents](#contents)

## 5. Reference

The material below is for looking up: the manifest's fields, the commands and the symbols the exporter draws. The rules in section 4 point here and carry the reasons.

### 5.1 The manifest's fields

The fields of each table in `docs/diagrams/diagrams.toml`, which [4.5](#45-the-manifest) describes. Every field is required except `commit_html` and `svg_form`.

| Field          | Holds                                                                                                     |
| -------------- | --------------------------------------------------------------------------------------------------------- |
| `type`         | One of Archify's ten types: `architecture`, `workflow`, `sequence`, `dataflow`, `lifecycle`, `erd`, `class`, `tree`, `timeline`, `waterfall` |
| `question`     | The one question the diagram answers                                                                       |
| `audience`     | Who asks it                                                                                                |
| `traced`       | Repository-relative paths or Git pathspec globs the diagram was traced from, one per entry - no brace sets; in a private repository an entry may carry its [citation](#47-privacy) as `path:revision:lines` |
| `stale_when`   | The changes to those paths that would make the diagram untrue                                              |
| `regenerate`   | The prompt an agent with the Archify skill is given to rebuild the diagram from repository evidence        |
| `last_checked` | The commit the diagram was last traced or confirmed against                                                |
| `commit_html`  | Optional; `true` commits the diagram's `<slug>.html` and its receipt, and absent or `false` keeps it local |
| `svg_form`     | Optional; the [SVG form](#44-committed-forms), one of `dual`, `light`, `dark`, `ki`, `ki-dark` (`ki-night`, deprecated), absent meaning `dual` |

[Back to contents](#contents)

### 5.2 Commands

The commands the rules refer to, with `<archify>` the installed Archify skill directory and `<ki-diagrams>` this skill's directory.

Finalize, step 2 of [refreshing a diagram](#481-refreshing-a-diagram):

```text
node <archify>/bin/archify.mjs finalize <type> docs/diagrams/<slug>.<type>.json +/diagrams/<slug>/<slug>.html --repo-root "$PWD" --quality showcase --json
```

Export the SVG, step 3 of refreshing, with the manifest's `svg_form` as `--form` where it is not `dual`:

```text
bun <ki-diagrams>/scripts/export-svg.ts [--form <form>] +/diagrams/<slug>/<slug>.html docs/diagrams/<slug>.svg
```

The exporter's general synopsis, and Archify's own export command it wraps ([4.8.3](#483-the-svg-exporter)):

```text
bun <ki-diagrams>/scripts/export-svg.ts [--form <form>] <input.html> <output.svg>
node <archify>/bin/export-svg.mjs <input.html> <output.svg> [auto|light|dark]
```

The build command ([4.8.2](#482-the-build-command)):

```text
bun <ki-diagrams>/scripts/build-html.ts [--repo <dir>] [--work <id>] [--svg | --check] [slug...]
```

[Back to contents](#contents)

### 5.3 KI symbols for node icons

The node icons the `ki` and `ki-dark` exporter draws as a KI symbol's glyph ([4.8.3](#483-the-svg-exporter)): database as the library, calendar as the calendar, decision as the council hall, external as the port, security as the customs house and message bus as the current. Every other icon stays as Archify draws it.

[Back to contents](#contents)
