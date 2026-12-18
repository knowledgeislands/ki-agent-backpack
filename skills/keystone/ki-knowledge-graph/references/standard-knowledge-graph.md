---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T23:25:31Z
ki-status: in force
---

# Knowledge-graph standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 The graph](#41-the-graph)
  - [4.2 The root definition](#42-the-root-definition)
  - [4.3 Cards](#43-cards)
  - [4.4 Links](#44-links)
  - [4.5 Subgraphs](#45-subgraphs)
  - [4.6 Layered graphs and shadow nodes](#46-layered-graphs-and-shadow-nodes)
  - [4.7 Staging and tending](#47-staging-and-tending)
    - [4.7.1 The staging graph](#471-the-staging-graph)
    - [4.7.2 Tending](#472-tending)
  - [4.8 The graph as the source](#48-the-graph-as-the-source)
    - [4.8.1 Graph-first](#481-graph-first)
    - [4.8.2 Citations](#482-citations)
    - [4.8.3 Owner-direction citations](#483-owner-direction-citations)
    - [4.8.4 The nightly sourcing check](#484-the-nightly-sourcing-check)
  - [4.9 Seeing a graph](#49-seeing-a-graph)

## 1. Introduction

A knowledge graph is cards about things, joined by typed links, kept in a repository. It serves any use: a skill's body of knowledge, an island's settled knowledge, or material being curated from captures. Curation is one use, and the relationships geared to it are some of the graph's, not its limit. This standard sets what every graph shares: its root definition, its cards and links, and its subgraphs, while [the layered-graphs standard](standard-layered-graphs.md) sets how graphs layer; it then sets how a graph built from captures is staged, and how every graph is tended. Curating captures into cards, and dispatch, belong to Harbour (cairn.harbour).

The standard holds the method, and a graph keeps the things that are. The concepts the standard relies on, such as Semantic Markdown, layered graphs and progressive disclosure, are cards in the skill's own graph, which [its root definition](../knowledge/_graph.md) opens; the standard follows those cards rather than restating them. The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

What every knowledge graph shares, and the staging and tending of graphs.

### 2.1 In scope

- A graph's root folder, its root definition, and the identity and naming of its cards.
- Cards, typed and navigational links, and subgraphs.
- The staging graph, what a curated card keeps, and tending.
- The graph as the source: graph-first, citations, owner-direction citations and the nightly sourcing check.
- How a graph is seen: the KI Wayfinder's spaces view.

[Back to contents](#contents)

### 2.2 Out of scope

- Sorting before Deposit, and the Deposit routes: the [`ki-dodecakrisis`](../../../acquire/ki-dodecakrisis/SKILL.md) skill.
- Curating captures into cards, its pace, and dispatch: Harbour (cairn.harbour).
- Faithful capture, coverage, originals, provider rules and the capture package: the [`ki-acquire`](../../ki-acquire/SKILL.md) skill and its provider skills.
- Folders, zones and zone aliases of any knowledge base, the staging base's included: the [`ki-repo-kb`](../../../repository/ki-repo-kb/SKILL.md) skill.
- Layered graphs, their layers, cross-layer links and anchors, attachment points and the shadow-node life cycle: the [layered-graphs standard](standard-layered-graphs.md) in this skill.
- How a skill holds a graph, and the knowledge kind of skill: the [`ki-skills`](../../ki-skills/SKILL.md) skill.
- Prose style of a card: the [`ki-authoring`](../../ki-authoring/SKILL.md) skill.
- A receiving island's disposition of what it was sent: the [`ki-work next`](../../ki-work/SKILL.md) skill.
- Rules for evidential material: the future legal evidential skill.
- Running imports and repository-local checks: the repository that runs them.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Knowledge graph** | Cards about things, joined by typed links, kept in a repository, in one root folder. **Standard:** this one, [4.1](#41-the-graph) |
| **Root definition** | The card `_graph.md` in a graph's root folder, of card type `graph`, which declares the graph's card types, link vocabulary, properties, constraints, subgraphs, and extent and limitations. **Standard:** this one, [4.2](#42-the-root-definition) |
| **Card** | One Semantic Markdown file: one coherent, addressable knowledge resource about one thing, named `<id>.md`. **Standard:** this one, [4.3](#43-cards) |
| **Typed link** | A front-matter `links` entry pairing a reference label with a predicate from a vocabulary the root definition declares, where an explicit semantic assertion is meant. **Standard:** this one, [4.4](#44-links) |
| **Navigational link** | A link without a `links` entry, never given an invented predicate. **Standard:** this one, [4.4](#44-links) |
| **Subgraph** | A part of a graph with its own subject, declared in the root definition, whose cards' ids carry its prefix. **Standard:** this one, [4.5](#45-subgraphs) |
| **Layered graph** | A knowledge graph seen as a space holding several graphs, its layers, joined by the links that run between them. **Standard:** [layered graphs](standard-layered-graphs.md#41-the-space-and-its-layers) |
| **Attachment point** | A card a graph declares fully confident will not move, which other graphs may pin to. **Standard:** [layered graphs](standard-layered-graphs.md#45-layers-kept-by-different-graphs) |
| **Shadow node** | A read-only pointer in a lower graph to an attachment point above, recording the card it shadows, where that card lives and when it was last checked. **Standard:** [layered graphs](standard-layered-graphs.md#45-layers-kept-by-different-graphs) |
| **Curation** | The use of a graph that turns deposited and captured material into cards, from Deposit to dispatch. **Owner:** Harbour (cairn.harbour); what a curated card keeps is this standard's, [4.7](#47-staging-and-tending) |
| **Graph-first** | The rule that the graph is written first and a site or document is generated from it, never the reverse. **Standard:** this one, [4.8.1](#481-graph-first) |
| **Citation** | The record on a card of the source its claim rests on, in the graph. **Standard:** this one, [4.8.2](#482-citations) |
| **Owner-direction citation** | A citation whose only support is the owner's word, with no document behind it, kept and marked so it never passes for a document. **Standard:** this one, [4.8.3](#483-owner-direction-citations) |
| **Sourcing check** | A scheduled, general check that reports the cards of a graph that have no citation and the owner-direction citations. **Standard:** this one, [4.8.4](#484-the-nightly-sourcing-check) |
| **Staging graph** | The graph where curated knowledge is staged before it is settled, mirroring each receiving island. **Standard:** this one, [4.7.1](#471-the-staging-graph) |
| **Dispatch** | A Git move of a package of settled cards from the staging graph into the receiving island; a delivery to a Capital lands in `+/_harbour/<YYYY-MM-DD>-<slug>/`, one lower-case folder with no subfolder. **Owner:** Harbour (cairn.harbour) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 The graph

A knowledge graph imposes no folder structure: it is how a structure is applied to an existing folder, or to part of a hierarchy of folders. Any folder becomes a graph's root folder by carrying a `_graph.md`, its root definition, beside its usual `_index.md`, and plain Markdown stays valid and is progressively enhanced.

A folder without `_graph.md` is plain Markdown and is held to none of these rules. The `_graph.md` sits beside the folder's `_index.md`, and any folder holding one is a graph, the repository root included: a `_graph.md` at the root makes the whole repository a graph, with its `docs/` and working areas staying plain Markdown beneath it unless they carry a `_graph.md` of their own.

The root folder holds the root definition and the cards, wherever it sits and whatever it is called: no folder is renamed to `knowledge/` or `graph/`, a Knowledge Base keeps its zone names, and an existing graph folder stays where it is and gains a `_graph.md` where it lacks one.

A skill that holds a graph keeps it in `knowledge/` at the skill's top level, outside `references/`, and that folder is a graph because it carries `_graph.md`.

The [Any Folder Can Be a Graph](../knowledge/knowledge-folder.md) card holds the concept.

- **Flat by default.** A graph needs no folders: its cards may sit as one flat list in the root folder, like rows in a table. Folders are an option for a large graph, never a requirement, and how a graph is seen is the visualisation's job, not its folders'.
- **Folders follow subgraphs.** A graph with folders has one for each subgraph its root definition declares, and the root definition names it. Folders for related subgraphs may sit together under one, as a skill's vendor subgraphs do under `knowledge/vendors/`, and a large subgraph may hold a folder for each part, as `knowledge/specs/mcp/` does; a card keeps its id as its file name wherever it sits, as `knowledge/industry/industry.session.md`.
- **Identity by id.** A card's identity is its id, never its folder, so moving a graph, or a card between folders, breaks no link by id: front-matter links, keyed by id, never change, and only the relative paths of Markdown links are rewritten. An id is short and readable: lowercase letters, digits and hyphens, never a UUID. Within a graph, every id is unique.
- **A card's file is its id.** The file is `<id>.md`, so file, link and id are one name; the card type stays in the front matter, not in the name. Where a graph has subgraphs, the id carries the subgraph before a dot, as `industry.session`, `anthropic.session` and `spec.mcp`.
- **Other files.** A skill's `knowledge/` holds only its graph's root definition and cards; the skill's standards, sources, rubric, proposals and any other file that is not a card stay in `references/`. Another root folder, in a repository that is not a skill, may also hold files that are not cards. A file is a card only when its front matter carries an `id` equal to its file name; the root definition says what else sits beside the cards.

[Back to contents](#contents)

A path the repository declares held, in its tracked `.ki.toml` as `held_paths` ([`ki-repo`](../../ki-repo/references/standard-repository.md#415-held-paths)), is never opened: no `ki-knowledge-graph` reader lists, walks or reads it, and each graph and card criterion reports it as held, not evaluated, never as a clean or not-applicable result. A graph root under a held path is not found, and a held `.` holds the whole repository, so every read is skipped and every graph and card criterion reports held, not evaluated. Where nothing is declared, nothing is held.

### 4.2 The root definition

A graph defines itself at its root. The root definition is the card `_graph.md` in the root folder, of card type `graph`. It is the one card whose file is not named from its id: its file is always `_graph.md`, and its `id` names the graph.

Its front matter carries `id`, `title`, `type: graph` and `status`, with any further properties the graph itself declares for every card. Its body opens with what the graph is for, then has these sections, in this order:

| Section | What it declares |
| --- | --- |
| **Card types** | Every card type the graph supports, what a card of that type is about, and the properties it requires beyond the shared ones. A type not declared here is not used. |
| **Link vocabulary** | The vocabularies its link predicates are drawn from, each prefix with its namespace, and the predicates in use. SKOS, the W3C standard for vocabularies, is the default; another established vocabulary, such as Dublin Core terms, may be declared where SKOS has no term; the `ki:` prefix is only for what no declared vocabulary has. It may also carry a table headed `Predicate` and `Meaning`, giving a predicate in use its meaning in one line, which readers such as the Wayfinder show. |
| **Properties** | Every front-matter property cards carry, what it means, its values and which card types require it. |
| **Constraints** | The rules a card must meet beyond this standard, such as an order of reading or a word kept off every card. |
| **Subgraphs** | Each subgraph, its id prefix and its subject, and its folder where the graph has folders; a graph with no subgraphs says so. |
| **Extent and limitations** | What the graph covers and does not, what sits in the root folder beside the cards, and the cards still pending, each named by the id it will take. |

A section may say "None" but is never left out. The root definition holds declarations, not knowledge: a concept the graph is about is a card of its own, and the root definition links to the cards a reader should start from.

[Back to contents](#contents)

### 4.3 Cards

A card is one Semantic Markdown file: one coherent, addressable knowledge resource about one thing.

- **Front matter.** Every card carries `id`, `title`, `type` and `status`, and the further properties its graph's root definition requires of its type. `type` is a card type the root definition declares.
- **Status.** `status` is `proposal`, `future-concept` or `agreed`, so an idea is never mistaken for adopted practice.
- **One definition per concept.** Within a graph, each concept has one authoritative card; other cards give short context and link to it. The same card may also sit in another graph where it applies, and different islands may keep distinct interpretations.
- **No card for every noun.** Links are enriched a little at a time; a relationship is written only where it means something, and plain links can be annotated later.
- **The thing, not the card.** A card describes the thing it is named after, and its type is the thing's type, not "document".
- **Purpose first.** Where a graph's root definition asks for it, a card says first what the thing achieves, then what it is and how it is built.
- **Origin.** A card has no origin section in its body. Where its origin would help someone check it later, its front matter gives it in one plain `origin:` line; otherwise it has none.
- **Future ideas.** An idea for later becomes a card with `status: future-concept`, not roadmap work; only an idea being acted on now becomes work.
- **Sensitivity.** A card may carry `sensitive: true` with `sensitivity: <reason>`, weighed whenever the card would be used outside its own island; most cards carry neither.
- **Method stays out.** A card says what a thing is. How to tend is this skill's, and how to curate or dispatch is Harbour's; a card that holds such method links to its owner instead.

[Back to contents](#contents)

### 4.4 Links

- **Typed links.** A front-matter `links` map pairs a reference label with a predicate where an explicit semantic assertion is meant. Each predicate is drawn from a vocabulary the root definition declares: SKOS by default, as `skos:related`, `skos:broader`, `skos:exactMatch` or `skos:closeMatch`, and `ki:` only for a relationship no declared vocabulary has.
- **Navigational links.** A link without an entry stays navigational and is never given an invented predicate.
- **Definitions at the bottom.** Link definitions sit at the bottom of the card and hold only destinations; the descriptive link text stays in the prose. Within a graph, a link's destination is the target card's file, `<id>.md`, and its label is best the target's id.
- **No links into part of a card.** A link that would need part of a card, such as an anchor to one of its sections, shows the card should be split, so each part that is linked to is a card of its own. Links into parts of cards are brittle and are not made.
- **Relationships are knowledge.** A relationship's type, direction and provenance stay accessible wherever it is written.

[Back to contents](#contents)

### 4.5 Subgraphs

A subgraph is a part of a graph with its own subject, declared in the root definition, and its cards' ids carry its prefix.

- **Usage beside the standard term.** Where outside parties use their own words for something a graph defines, the graph's own terms form one subgraph and each party has a subgraph of its own. In a vocabulary of agentic terms, the industry's terms are one subgraph and each vendor, such as Anthropic or OpenAI, another; OpenAI's thread and Anthropic's session are cards in their vendors' subgraphs, each pointing to the industry's session.
- **Synonyms and senses are links.** A party's word that means the same as a term links to it, as with `skos:exactMatch` or `skos:closeMatch`; a word that is narrower than the term says so with `skos:broadMatch`, one that is broader with `skos:narrowMatch`, and one only related with `skos:relatedMatch`, each predicate reading from the card that holds it to its target; a name used in more than one sense links once for each sense. Synonyms and senses are not lists in a card's prose.
- **Comparison through subgraphs.** How a party differs from the standard term, or from another party, is said by the links between the subgraphs, so a comparison is read from the graph rather than restated on each card.
- **Balance.** How fine each node is stays a matter of balance: a card for each word and sense that is linked to, and no more.

[Back to contents](#contents)

### 4.6 Layered graphs and shadow nodes

A graph may be seen as a space of layers, and graphs kept by different islands join as layers of one space, through attachment points and shadow nodes, rather than by copying. The [layered-graphs standard](standard-layered-graphs.md) sets both: when layering is worth it, where a layer's membership comes from, how cross-layer links and anchors are read, and the shadow-node life cycle that tending follows.

[Back to contents](#contents)

### 4.7 Staging and tending

A graph built from captures is staged before it settles, and every graph is tended. Curating captures into cards, and dispatch, belong to Harbour (cairn.harbour).

What a card curated from a capture keeps is durable: the positions, proposals and commitments, and which organisation holds each, rather than who attended, for how long, people's titles or the tactics of the moment, which stay in the capture. Responsibilities are recorded against organisations, not people.

[Back to contents](#contents)

#### 4.7.1 The staging graph

Curated knowledge is staged before it is settled. In the staging graph, cards, ids and structure may change as the graph is shaped: cards may be renamed, merged or split. A card moves to its receiving island only once its structure has settled, and from then on its id stays stable.

The staging graph mirrors each receiving island, so a staged card's place says where it would land. The folders and zones that achieve this, and how the staging knowledge base declares them, are the knowledge base's structure, which the `ki-repo-kb` skill governs; this standard does not define them.

Routing cards that say where material belongs may link into captures and staged cards, but nothing in a capture links into the routing cards: the links run one way only.

[Back to contents](#contents)

#### 4.7.2 Tending

Tending checks over time that a graph stays coherent, meaningfully connected, free of duplicates, qualified where it should be, and reachable through progressive disclosure: a reader or agent meets a coherent summary before deeper detail. Tending merges duplicate definitions, splits cards that hold more than one thing or are linked to in part, renames while ids can still change, finds cards no link reaches, and prunes untended shadow nodes under the [shadow-node life cycle](standard-layered-graphs.md#45-layers-kept-by-different-graphs). Git history is the record of that restructuring. Measures of a graph's reach, duplication and comprehension are future work for the tools that would compute them, not part of this standard.

[Back to contents](#contents)

### 4.8 The graph as the source

Everything a graph covers is sourced from the graph: it is the one source of truth, and sites and documents are built from it. The rules here hold for every graph, whichever territory keeps it.

[Back to contents](#contents)

#### 4.8.1 Graph-first

The graph is written first, and a site or document is generated from it, never the reverse. Where a site or document was written first, its knowledge is brought into the graph as cards, and the site or document is then generated from them; until then the graph is not yet the source. A change to what a site or document says is made to the card, not to the generated page.

[Back to contents](#contents)

#### 4.8.2 Citations

Every claim is a card with a citation. A card makes one claim about its thing, and names in the graph the source that claim rests on, so a reader can follow it back. A card with no citation is a gap the [sourcing check](#484-the-nightly-sourcing-check) reports, not a card that stands unsourced. The root definition declares how a graph's cards carry citations, as a property under its Properties section.

[Back to contents](#contents)

#### 4.8.3 Owner-direction citations

A citation that rests only on the owner's word is an owner-direction citation. It is kept, because the direction is a real basis for the claim, and it is marked as an owner-direction citation, so it never passes for a document. The mark is part of the citation itself, declared in the root definition beside the citation property, and it goes only when a document that supports the claim is cited; the direction citation is then replaced, not left beside it as if both were documents. A reader and the sourcing check can always tell a document-backed citation from a direction.

[Back to contents](#contents)

#### 4.8.4 The nightly sourcing check

A graph is checked every night by a general sourcing check that any territory can run over any graph, found by its `_graph.md`. For each graph it reads, it reports:

- the cards that have no citation;
- the owner-direction citations, so the claims that still rest on direction alone are known and can be replaced by documents.

It reads the graph and changes nothing. Its report names each graph, each card and each citation it flags, and it fails when it cannot read a graph. Owner-direction citations are reported but are not a failure: they are a valid basis, marked as such. How a territory acts on the report, including a card with no citation, is its governor's.

[Back to contents](#contents)

### 4.9 Seeing a graph

The way to visualise a graph is the KI Wayfinder's spaces view, which shows a graph, or several as layers, as a space a reader moves through, as the [layered-graphs standard](standard-layered-graphs.md) sets. A graph is not given folders, or a page of its own, for the sake of being seen: how a graph is seen is the visualisation's job.

[Back to contents](#contents)
