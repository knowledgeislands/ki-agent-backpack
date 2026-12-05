---
id: knowledge-folder
title: Any Folder Can Be a Graph
type: concept
territory: knowledge-islands
island: ki-principal
pillar: Philosophy
status: agreed
links:
  graph:
    predicate: ki:part-of
  semantic-markdown:
    predicate: ki:uses-convention
  atomicity:
    predicate: ki:uses-principle
  moc:
    predicate: ki:uses-convention
  layered:
    predicate: skos:related
---

# Any Folder Can Be a Graph

A [knowledge graph][graph] imposes no folder structure. It is how a structure is applied to an existing folder, or to part of a hierarchy of folders, not a structure the folders must take. Any folder becomes a graph by carrying a `_graph.md` beside its usual `_index.md`; plain Markdown stays valid, and the graph progressively enhances it.

## The root definition

The `_graph.md` is the graph's root definition. It sets the graph's card types, which are its taxonomy, its link vocabulary, which is its connection types, its properties and its constraints. [Semantic Markdown][semantic-markdown] cards, small and atomic by [Contextual Atomicity][atomicity], then follow what it sets. The skill's own `knowledge/` folder is such a graph, and it is a graph because it carries a `_graph.md`, not because of its name.

## What does not change

- **No folder is renamed.** A Knowledge Base keeps its top-level zone names, `Pillars/`, `Resources/`, `Calendar/` and `Admin/`, and nothing is renamed to `knowledge/` or `graph/`. A graph is not a replacement for any zone.
- **Graphs stay where they are.** An existing graph folder, whatever it is called, stays in place and gains a `_graph.md` where it lacks one.
- **Placement is free.** A graph may be a whole repository, a top-level folder, a folder inside a zone or a branch of a hierarchy, and a repository may hold several. How graphs in different repositories join is set out in [Layered Graphs][layered].
- **A folder without `_graph.md` is plain Markdown.** It is checked as plain Markdown and is never required to follow graph rules; its owner may make it a graph at any time by adding the file.

## Where the cards sit

A card's identity is its id, never its folder, so a graph may be flat or follow its subgraphs in folders, as the graph standard sets. The Obsidian-style folder note gives way to `_index.md`, the page every folder opens on, which in a graph is the folder's [map of content][moc].

## Links into plain Markdown

A card may link to any plain Markdown note, in a zone or elsewhere. Each such target reads as a pointer from the graph into the older structure, and nothing in the plain Markdown has to link back, so nothing breaks.

## Open questions

- Whether a territory may bring its `Resources/` into a graph or keeps it plain everywhere.
- The minimum card: its front matter fields, its predicates and how small a fragment is.
- How fast the standard rolls out across repositories.

[graph]: ./knowledge-graph.md
[semantic-markdown]: ./semantic-markdown.md
[atomicity]: ./contextual-atomicity.md
[moc]: ./map-of-content.md
[layered]: ./layered-graphs.md
