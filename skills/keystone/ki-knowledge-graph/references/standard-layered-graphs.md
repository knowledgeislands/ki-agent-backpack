---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T23:30:19Z
ki-status: in force
---

# Layered-graphs standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 The space and its layers](#41-the-space-and-its-layers)
  - [4.2 When layering is worth it](#42-when-layering-is-worth-it)
  - [4.3 Membership and cross-layer links](#43-membership-and-cross-layer-links)
  - [4.4 Reading and drawing the space](#44-reading-and-drawing-the-space)
  - [4.5 Layers kept by different graphs](#45-layers-kept-by-different-graphs)
  - [4.6 Worked example: 5G Emerge's sheets](#46-worked-example-5g-emerges-sheets)

## 1. Introduction

A layered graph is a knowledge graph seen as a space holding several graphs, its layers, each a cluster with its own layout, placed together so that the links between them can be followed. Separate sheets of paper, each with its own flat graph, are one way to picture it; a three-dimensional space a reader moves through is another. This standard sets when layering a graph is worth it, what a layer needs, how layers join, and how a reader moves through them, including layers that are whole graphs kept by different islands and joined through attachment points and shadow nodes. Any territory's graph may use it.

The [knowledge-graph standard](standard-knowledge-graph.md) sets the cards, links and subgraphs a layer is made of; this standard sets only how they are layered. The concept is the [layered graphs](../knowledge/layered-graphs.md) card in the skill's own graph. The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

A knowledge graph seen as a space of layers.

### 2.1 In scope

- The space, its layers, and the links that run between them.
- When layering is worth it, and where a layer's membership comes from.
- Reading and drawing the space: one layer at a time, across anchors, or through the whole space.
- Layers that are whole graphs kept by different islands: attachment points, shadow nodes, promotion and the shadow-node life cycle.
- A worked example: 5G Emerge's sheets.

[Back to contents](#contents)

### 2.2 Out of scope

- A graph's root definition, cards, links and subgraphs: the [knowledge-graph standard](standard-knowledge-graph.md).
- Curating captures into cards, and the dispatch that promotes them: Harbour (cairn.harbour).
- Building a viewer that draws the space, and any territory's own application of the model: the repository that owns it.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Layered graph** | A knowledge graph seen as a space holding several graphs, its layers, joined by the links that run between them. **Standard:** this one, [4.1](#41-the-space-and-its-layers) |
| **Layer** | One graph of the space, a cluster holding the node kinds the schema assigns to it, or a whole graph kept by its own island, laid out on its own in two, three or more dimensions. **Standard:** this one, [4.1](#41-the-space-and-its-layers) |
| **Sheet** | A layer drawn flat. **Standard:** this one, [4.4](#44-reading-and-drawing-the-space) |
| **Cross-layer link** | A real, typed relation whose two ends sit on different layers. **Standard:** this one, [4.3](#43-membership-and-cross-layer-links) |
| **Anchor** | A node at either end of a cross-layer link, where a reader walks from one layer to another. **Standard:** this one, [4.3](#43-membership-and-cross-layer-links) |
| **Attachment point** | A card a graph declares fully confident will not move, which other graphs may pin to. **Standard:** this one, [4.5](#45-layers-kept-by-different-graphs) |
| **Shadow node** | A read-only pointer in a lower graph to an attachment point above, recording the card it shadows, where that card lives and when it was last checked. **Standard:** this one, [4.5](#45-layers-kept-by-different-graphs) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 The space and its layers

- **A space of graphs.** A layered graph is a space, and the space holds several graphs, its layers, each a cluster. There is no fixed number of layers.
- **Each layer laid out on its own.** Each layer is laid out on its own, in whatever dimensions suit it; the layers are then placed together in the space, and the links between them run across it.

[Back to contents](#contents)

### 4.2 When layering is worth it

Layering a graph is worth it when:

1. each node kind belongs to exactly one layer;
2. the layers answer different questions;
3. most links stay within a layer; and
4. the few links between layers are the interesting ones.

A graph that fails these is read as one layer.

[Back to contents](#contents)

### 4.3 Membership and cross-layer links

- **Membership comes from the graph.** A node's layer comes from its kind in the schema, never from a choice made for the view. Where the layers are whole graphs kept by different islands, a card's layer is the graph that keeps it.
- **The view invents no link.** Every cross-layer link is a typed relation that keeps its source; a drawing of the space shows the graph's links and adds none of its own.
- **Anchors.** The nodes at either end of a cross-layer link are its anchors, where a reader walks from one layer to another.

[Back to contents](#contents)

### 4.4 Reading and drawing the space

- **Two ways to read.** A reader can read one layer on its own and cross at its anchors, or move through the whole space.
- **Sheets, then three dimensions.** Stacked flat sheets are the simplest drawing of the space; navigation in three dimensions, moving through the space between its clusters, is the fuller one.

[Back to contents](#contents)

### 4.5 Layers kept by different graphs

Each repository keeps its own knowledge graph, and graphs join as layers of one space rather than by copying. The canonical graph sits above; a graph still forming sits below, holding what is still being captured and curated and pointing up for what is settled. Each island keeps authority over its own cards. Here a cross-layer link runs from a shadow node below to the attachment point it shadows above, and those two nodes are its anchors.

- **Attachment point.** A graph declares the cards it is fully confident will not move, which other graphs may pin to. Declaring one promises a stable id, with a deprecation pointer rather than removal if it ever has to change.
  - **How it is declared (a trial, Kris, 9 December 2026, ATTACH-DECLARE a).** A card is an attachment point when its front matter says `attachment: true`; nothing else declares one, and a card without the field is not offered. It marks where one layer joins another, a graph and its subgraphs or any two layers wherever the ground is solid, alongside shadow nodes and not only for them. The flag is a trial: the design of attachment points, shadow nodes and layers is to be looked at again as a whole, with Kris, from 12 December 2026 (KI-HARNESS-GOV-300).
- **Shadow node.** A lower graph brings an attachment point in as a shadow node: a read-only pointer that records the card it shadows, where that card lives, and when it was last checked. The lower graph hangs its own cards off the shadow, and nobody edits the shadow's subject through it.
- **Promotion.** When a lower graph's card settles, it is promoted to the graph above, by dispatch, and its place below becomes a shadow node.

Shadow nodes have a life cycle:

1. **Lift.** When a card is promoted, its shadow stays behind, so links into the lower graph still resolve.
2. **Prune.** After a few rounds of use, shadows in areas no longer tended are pruned. Nothing is lost, because the real card lives above.
3. **Touch point.** Each area keeps one shadow node at its peripheral point, where the lower layer touches the layer above, and that shadow is never pruned while the area exists.
4. **Look up before you grow.** Before growing a new card, check the layer above for a suitable one; if there is one, bring it down as a shadow and grow off it rather than build a duplicate.
5. **Regrow.** A pruned shadow can always be grown back.

[Back to contents](#contents)

### 4.6 Worked example: 5G Emerge's sheets

5G Emerge's project site draws its knowledge graph as four sheets, each holding the node kinds the schema assigns to it, from top to bottom:

| Layer | Node kinds |
| --- | --- |
| **Governance** | Meetings, actions, risks, decisions, milestones and deliverables |
| **Enterprise architecture** | Tracks, readings and guard rails |
| **Scenarios** | Scenarios, work packages and contribution items |
| **Durable knowledge** | Capabilities |

Enterprise architecture holds the inputs and durable knowledge the outputs, which can feed back into the architecture. The graph's cross-layer links are typed relations such as `concerns`, `placedIn`, `taggedTo` and `delivers`. The page draws the four sheets as stacked diamonds in plain SVG. A reader clicks a sheet to light its links, clicks a node to see its links both across and on its own sheet, follows a link across to the other anchor and comes back with a Back button, or reads one sheet flat with zoom. Things that belong to no layer, such as partners, sit beside the stack.

[Back to contents](#contents)
