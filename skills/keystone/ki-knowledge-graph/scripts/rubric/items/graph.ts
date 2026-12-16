import { judgment, type RubricFamily } from '../../shared/rubric.ts'
import type { KnowledgeGraphContext } from '../contexts/knowledge-graph.ts'

export const GRAPH = {
  code: 'GRAPH',
  title: 'Root definition, subgraphs, layers and tending',
  standard: 'standard-knowledge-graph.md',
  description:
    'A graph’s root definition, subgraphs, staging and layers are judged on supplied evidence; folder and zone structure is the knowledge base’s own.',
  selectContext: (context) => context,
  items: [
    {
      code: 'GRAPH-1',
      title: 'routing links run one way',
      description:
        'Routing cards may link into captures and staged cards, but nothing in a capture links into the routing cards.',
      sources: ['standard-knowledge-graph.md#471-the-staging-graph'],
      judgment: judgment('Does any capture link into a routing card?'),
      verdict: 'judgment'
    },
    {
      code: 'GRAPH-2',
      title: 'shadow nodes are read-only pointers that record their check',
      description:
        'Each shadow node records the card it shadows, where that card lives and when it was last checked, and carries no knowledge of its own.',
      sources: ['standard-layered-graphs.md#45-layers-kept-by-different-graphs'],
      judgment: judgment(
        'Does every shadow node name its subject, where it lives and its last check, and hold no content that should be edited through it?'
      ),
      verdict: 'mechanical-unbuilt'
    },
    {
      code: 'GRAPH-3',
      title: 'the layer above is consulted before a card is grown',
      description:
        'A new card is grown only after checking the layer above; a suitable card there is brought down as a shadow and grown off, never duplicated.',
      sources: ['standard-layered-graphs.md#45-layers-kept-by-different-graphs'],
      judgment: judgment(
        'For each new card, was the layer above checked first, and does no new card duplicate an attachment point or settled card above?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRAPH-4',
      title: 'pruning keeps each area’s touch point',
      description:
        'Shadow nodes are pruned only in untended areas after a few rounds of use, and every live area keeps its one shadow at its touch point.',
      sources: [
        'standard-layered-graphs.md#45-layers-kept-by-different-graphs',
        'standard-knowledge-graph.md#472-tending'
      ],
      judgment: judgment(
        'Were pruned shadows in untended areas only, and does every live area keep one shadow node where it touches the layer above?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRAPH-5',
      title: 'the graph defines itself at its root',
      description:
        'The root folder, any folder carrying `_graph.md` such as a skill’s `knowledge/`, holds `_graph.md`, of card type graph, whose sections declare in order the card types, link vocabulary, properties, constraints, subgraphs, and extent and limitations, none left out.',
      sources: ['standard-knowledge-graph.md#42-the-root-definition'],
      judgment: judgment(
        'Does the graph’s `_graph.md` declare every card type, vocabulary, property, constraint and subgraph its cards use, and state its extent, limitations and pending cards?'
      ),
      verdict: 'mechanical-unbuilt'
    },
    {
      code: 'GRAPH-6',
      title: 'outside usage is a subgraph linked to the graph’s terms',
      description:
        'Where parties use their own words for a term, each party’s words are cards in its own subgraph linked to the term with mapping predicates, one link per sense, and comparisons are read from those links rather than listed in prose.',
      sources: ['standard-knowledge-graph.md#45-subgraphs'],
      judgment: judgment(
        'Are synonyms, senses and comparisons expressed as links between subgraph cards rather than as lists in a card’s prose?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRAPH-7',
      title: 'the graph is written first',
      description:
        'A site or document is generated from the graph, never the reverse; knowledge found first in a site or document is brought into the graph as cards, and a change is made to the card.',
      sources: ['standard-knowledge-graph.md#481-graph-first'],
      judgment: judgment(
        'Is each site or document that draws on the graph generated from its cards, with no knowledge held only in the generated output?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRAPH-8',
      title: 'a graph is a folder carrying `_graph.md`, the repository root included',
      description:
        'Any folder holding a `_graph.md` beside its `_index.md` is a graph, the repository root included; a folder without one is plain Markdown, and no folder is renamed to make it a graph.',
      sources: ['standard-knowledge-graph.md#41-the-graph'],
      judgment: judgment(
        'Is every graph a folder carrying `_graph.md` beside its `_index.md`, with no folder renamed for the purpose and none without a `_graph.md` held to the graph rules?'
      ),
      verdict: 'mechanical-unbuilt'
    },
    {
      code: 'GRAPH-9',
      title: 'a nightly sourcing check reports uncited cards and owner directions',
      description:
        'A graph is covered by a nightly sourcing check that reports its cards with no citation and its owner-direction citations, and changes nothing.',
      sources: ['standard-knowledge-graph.md#484-the-nightly-sourcing-check'],
      judgment: judgment(
        'Does a nightly sourcing check cover the graph, and does its latest report list uncited cards and owner-direction citations with no uncited card left unaddressed?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'GRAPH-10',
      title: 'a graph is visualised in the Wayfinder’s spaces view',
      description:
        'A graph is seen through the KI Wayfinder’s spaces view, not given folders or pages for the sake of being seen.',
      sources: ['standard-knowledge-graph.md#49-seeing-a-graph'],
      judgment: judgment(
        'Is the graph visualised through the KI Wayfinder’s spaces view rather than a structure imposed on it?'
      ),
      verdict: 'judgment'
    }
  ]
} satisfies RubricFamily<KnowledgeGraphContext, KnowledgeGraphContext>
