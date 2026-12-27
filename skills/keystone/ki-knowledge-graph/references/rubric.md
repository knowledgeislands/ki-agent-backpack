---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — Knowledge graphs: root definition, cards, links, staging and tending

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-knowledge-graph --write`.

Line-by-line criteria for auditing ki-knowledge-graph. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [CONFIG — Knowledge-graph configuration](#config--knowledge-graph-configuration)
- [CARD — Semantic Markdown cards](#card--semantic-markdown-cards)
- [CURATE — What curated cards keep](#curate--what-curated-cards-keep)
- [GRAPH — Root definition, subgraphs, layers and tending](#graph--root-definition-subgraphs-layers-and-tending)
- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)

## CONFIG — Knowledge-graph configuration

→ [standard](standard-knowledge-graph.md)

The method takes its layout from the knowledge base that declares it and accepts no configuration keys of its own.

- **CONFIG-1 [M] — the knowledge-graph method has no configuration properties** — Unexpected keys in the skill table are visible rather than silently accepted as staging-layout settings, which belong to the knowledge base’s own structure. (standard-knowledge-graph.md#471-the-staging-graph)
  - _Remediation:_ diagnostic — Remove unsupported keys; declare the staging layout in the knowledge base’s own structure.

## CARD — Semantic Markdown cards

→ [standard](standard-knowledge-graph.md)

Cards are judged on supplied card evidence; each says what one thing is, in the house card format.

- **CARD-1 [M + J] — front matter identifies the card and its status** — Every card carries id, title, type and status, with status one of proposal, future-concept or agreed, a type its root definition declares, and the further properties the root definition requires of that type. (standard-knowledge-graph.md#43-cards, standard-knowledge-graph.md#42-the-root-definition)
  - _Remediation:_ diagnostic — Give the card id, title, type and status, with a type the root definition’s Card types section declares and a status of proposal, future-concept or agreed or a value its property table declares; or declare the type or status in the root definition.
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does every card carry every further property its root definition requires of its type, with values the definition allows?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **CARD-2 [M-heuristic + J] — links are typed only where an assertion is meant** — A front-matter links entry pairs a reference with a predicate from a vocabulary the root definition declares, SKOS by default and ki: only where no declared vocabulary has the term; unannotated links stay navigational, and link definitions hold only destinations at the bottom of the card. (standard-knowledge-graph.md#44-links, standard-knowledge-graph.md#42-the-root-definition)
  - _Remediation:_ diagnostic — Declare the predicate’s vocabulary in the root definition’s Link vocabulary table, or replace the predicate with one a declared vocabulary has.
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does every predicate express an intended assertion, using ki: only where SKOS and the other declared vocabularies lack the term, with no invented predicate on a navigational link and link definitions holding only destinations at the bottom of the card?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **CARD-3 [J] — one authoritative definition per concept within a graph** — Other cards give short context and link to the defining card rather than repeat it, and no card is made for every noun. (standard-knowledge-graph.md#43-cards, standard-knowledge-graph.md#472-tending)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Is each concept defined once within its graph, with other cards linking to that definition, and does every card earn its place?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **CARD-4 [J] — cards stand alone and keep method out** — No card has a body origin section; any origin is one plain front-matter line; future ideas are future concepts, and method links to its owner rather than being restated. (standard-knowledge-graph.md#43-cards)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does every card avoid body origin sections, treat future ideas as future concepts, and leave tending, curation and dispatch method to its owner?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **CARD-5 [M + J] — a card is named by its readable id** — A card file is `<id>.md`, its id is short and readable, never a UUID, carries its subgraph before a dot where the graph has subgraphs, and is unique in the graph; its folder is never part of its identity, and where the graph has folders the card sits in its subgraph’s folder. (standard-knowledge-graph.md#41-the-graph)
  - _Remediation:_ diagnostic — Name each card file `<id>.md` from its front-matter id, give each card an id no other card in the graph has, and replace a UUID with a short readable id, rewriting the links that name it.
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Is each id short and readable, prefixed with its subgraph where the graph has subgraphs, does no front-matter link depend on a folder, and where the graph has folders, does each card sit in the folder of its subgraph?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **CARD-6 [M] — no link reaches into part of a card** — A link points at a whole card, never at an anchor inside one; a card that others need in part is split so each part linked to is a card of its own. (standard-knowledge-graph.md#44-links)
  - _Remediation:_ diagnostic — Point the link at the whole card, and where the part is what readers need, split it into a card of its own and link that.
- **CARD-7 [J] — every card carries a citation** — Every claim is a card with a citation naming the source it rests on in the graph, in the property the root definition declares; a card with no citation is a reported gap. (standard-knowledge-graph.md#482-citations)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does every card in the supplied evidence carry a citation in the declared property, naming a source in the graph that its claim rests on?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **CARD-8 [J] — owner-direction citations are kept and marked** — A citation resting only on the owner’s word is kept and carries the mark the root definition declares, so it never passes for a document; it is replaced, not left beside, once a document supports the claim. (standard-knowledge-graph.md#483-owner-direction-citations)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Is every citation that rests on the owner’s word alone marked as an owner-direction citation, and does none stand beside a document that now supports the claim, or pass for a document?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.

## CURATE — What curated cards keep

→ [standard](standard-knowledge-graph.md)

What a card curated from a capture keeps is judged on the cards and the captures they came from; curating itself is Harbour’s.

- **CURATE-4 [J] — curation keeps what is durable** — Positions, proposals and commitments are kept with the organisation holding each, and the moment’s detail stays in the capture. (standard-knowledge-graph.md#47-staging-and-tending)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Did curation keep durable positions and commitments against organisations, and leave ephemeral detail in the capture?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.

## GRAPH — Root definition, subgraphs, layers and tending

→ [standard](standard-knowledge-graph.md)

A graph’s root definition, subgraphs, staging and layers are judged on supplied evidence; folder and zone structure is the knowledge base’s own.

- **GRAPH-1 [J] — routing links run one way** — Routing cards may link into captures and staged cards, but nothing in a capture links into the routing cards. (standard-knowledge-graph.md#471-the-staging-graph)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does any capture link into a routing card?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRAPH-2 [J] — shadow nodes are read-only pointers that record their check** — Each shadow node records the card it shadows, where that card lives and when it was last checked, and carries no knowledge of its own. (standard-layered-graphs.md#45-layers-kept-by-different-graphs)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does every shadow node name its subject, where it lives and its last check, and hold no content that should be edited through it?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRAPH-3 [J] — the layer above is consulted before a card is grown** — A new card is grown only after checking the layer above; a suitable card there is brought down as a shadow and grown off, never duplicated. (standard-layered-graphs.md#45-layers-kept-by-different-graphs)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ For each new card, was the layer above checked first, and does no new card duplicate an attachment point or settled card above?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRAPH-4 [J] — pruning keeps each area’s touch point** — Shadow nodes are pruned only in untended areas after a few rounds of use, and every live area keeps its one shadow at its touch point. (standard-layered-graphs.md#45-layers-kept-by-different-graphs, standard-knowledge-graph.md#472-tending)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Were pruned shadows in untended areas only, and does every live area keep one shadow node where it touches the layer above?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRAPH-5 [M + J] — the graph defines itself at its root** — The root folder, any folder carrying `_graph.md` such as a skill’s `knowledge/`, holds `_graph.md`, of card type graph, whose sections declare in order the card types, link vocabulary, properties, constraints, subgraphs, and extent and limitations, none left out. (standard-knowledge-graph.md#42-the-root-definition)
  - _Remediation:_ diagnostic — Give the `_graph.md` front matter `type: graph` and the H2 sections Card types, Link vocabulary, Properties, Constraints, Subgraphs, and Extent and limitations in that order, writing "None" in a section with nothing to declare.
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the graph’s `_graph.md` declare every card type, vocabulary, property, constraint and subgraph its cards use, and state its extent, limitations and pending cards?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRAPH-6 [J] — outside usage is a subgraph linked to the graph’s terms** — Where parties use their own words for a term, each party’s words are cards in its own subgraph linked to the term with mapping predicates, one link per sense, and comparisons are read from those links rather than listed in prose. (standard-knowledge-graph.md#45-subgraphs)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Are synonyms, senses and comparisons expressed as links between subgraph cards rather than as lists in a card’s prose?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRAPH-7 [J] — the graph is written first** — A site or document is generated from the graph, never the reverse; knowledge found first in a site or document is brought into the graph as cards, and a change is made to the card. (standard-knowledge-graph.md#481-graph-first)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Is each site or document that draws on the graph generated from its cards, with no knowledge held only in the generated output?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRAPH-8 [J] — a graph is a folder carrying `_graph.md`, the repository root included** — Any folder holding a `_graph.md` beside its `_index.md` is a graph, the repository root included; a folder without one is plain Markdown, and no folder is renamed to make it a graph. (standard-knowledge-graph.md#41-the-graph)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Is every graph a folder carrying `_graph.md` beside its `_index.md`, with no folder renamed for the purpose and none without a `_graph.md` held to the graph rules?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRAPH-9 [J] — an optional nightly sourcing check reports uncited cards and owner directions** — Where a territory runs the optional nightly sourcing check over a graph, it reports the cards with no citation and the owner-direction citations, and changes nothing. (standard-knowledge-graph.md#484-the-nightly-sourcing-check)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Where a nightly sourcing check covers the graph, does its latest report list uncited cards and owner-direction citations with no uncited card left unaddressed?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **GRAPH-10 [J] — a graph is visualised in the Wayfinder’s spaces view** — A graph is seen through the KI Wayfinder’s spaces view, not given folders or pages for the sake of being seen. (standard-knowledge-graph.md#49-seeing-a-graph)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Is the graph visualised through the KI Wayfinder’s spaces view rather than a structure imposed on it?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.

## RUBRIC — Generated rubric publication

→ [standard](../../ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic
