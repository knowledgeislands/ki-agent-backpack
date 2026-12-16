---
id: kiv
title: KIV
type: software-component
territory: knowledge-islands
island: ki-principal
pillar: Philosophy
status: proposal
links:
  family:
    predicate: ki:member-of
  views:
    predicate: ki:provides-interface-for
  semantic-markdown:
    predicate: ki:interprets
  graph:
    predicate: skos:related
---

# KIV — local viewer (retired)

**Retired.** The KIV and the Observatory were deleted from `apps-cairn.local` main on 13 December 2026 (ki.cairn change 35); the `legacy-final` tag holds them. What follows describes the prototype as it was.

KIV was the working name for a local viewer of the [knowledge graph][graph], a member of the [KI tool family][family]; its final name is the owner's to choose. Its first prototype, in the assistant repository's `packages/kiv/`, was read-only: it let the owner inspect and navigate the captured, context and curated cards on the owner's own machine and changed nothing.

Each page is a split view. The card is read as rendered [Semantic Markdown][semantic-markdown] with working links, and beside it a graph of the card's neighbours, built from its typed and plain links, re-centres as the reader moves from card to card. Nodes are coloured by the area they come from, so a capture reads differently from a context card. It is one of the presentation [views][views] the graph can be projected into, and it could grow beyond the assistant repository.

[family]: ./ki-tool-family.md
[semantic-markdown]: ./semantic-markdown.md
[views]: ./knowledge-views.md
[graph]: ./knowledge-graph.md
