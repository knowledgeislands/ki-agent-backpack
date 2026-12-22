---
id: semantic-markdown
title: Semantic Markdown
type: authoring-convention
territory: knowledge-islands
island: ki-principal
pillar: Philosophy
status: proposal
links:
  graph:
    predicate: ki:represents
  kiri:
    predicate: ki:interpreted-by
  family:
    predicate: ki:candidate-member-of
  rdf:
    predicate: skos:related
  vocabularies:
    predicate: skos:related
  iri:
    predicate: skos:related
  addressing:
    predicate: skos:related
  foundations:
    predicate: skos:related
  atomicity:
    predicate: skos:related
  reasoning:
    predicate: skos:related
---

# Semantic Markdown

Semantic Markdown is the proposed authoring format for the [Knowledge Graph][graph], and one Semantic Markdown file is a card: a coherent, addressable knowledge resource. YAML front matter defines identity and metadata, prose remains human-readable, and ordinary reference-style Markdown links provide navigation. Markdown is chosen over collections of opaque word-processor documents so that the model stays open and inspectable by both people and machines.

A front-matter `links` map associates a reference identifier with an [RDF][rdf] predicate, drawn from the [Semantic Vocabularies][vocabularies], when an explicit semantic assertion is intended. An unannotated link remains navigational. The [knowledge-graph standard](../references/standard-knowledge-graph.md#44-links) sets the link rules.

For example:

```markdown
---
id: kiri
links:
  kig:
    predicate: ki:exposed-through
---
The [Knowledge Islands Graph (KIG)][kig] provides a CLI.

[kig]: ki-tool-family.md
```

A local reference identifier is not a canonical [IRI][iri]; how IRIs map to files and survive relocation is set out under the Knowledge Graph's [Addressing][addressing].

Two front-matter conventions qualify a card: `status:` tells an idea from adopted practice, and `sensitive: true` with `sensitivity: <reason>` is weighed whenever the card would be used outside its island; there is no general audience field. The standard sets both, under [cards](../references/standard-knowledge-graph.md#43-cards).

[KIRI][kiri] is the proposed semantic engine, with [RDF output][foundations] as a derived serialisation rather than the Markdown authoring language. Candidate standards for comparison include Vault-LD, Enola YAML-LD and typed Markdown link approaches. The exact convention remains experimental; the `ki:` prefix is declared in the Knowledge Islands territory card. RDFa was considered but is not native Markdown, and no Markdown-to-RDF standard has been chosen. Established standards and how widely they are used are reviewed before any custom syntax is invented.

## Open questions

- Which established Markdown, linked-data and RDF standards best support human-readable [atomic cards][atomicity], typed relations and source [provenance][reasoning]?
- What is the minimum canonical card schema: stable ID, title, type, author, date, body, links and evidence?
- Should relationships sit in front matter, reference-style links, dedicated sections, Turtle sidecars or a combination? The front-matter `links` map is the current working answer.
- What short Knowledge Islands name should the format have, as a member of the [KI tool family][family]? KISM (Knowledge Islands Semantic Markdown) and KIMD are examples; none has been chosen.

[graph]: ./knowledge-graph.md
[rdf]: ./rdf.md
[iri]: ./iri.md
[vocabularies]: ./semantic-vocabularies.md
[foundations]: ./rdf-foundations.md
[kiri]: ./kiri.md
[addressing]: ./knowledge-graph.md
[atomicity]: ./contextual-atomicity.md
[reasoning]: ./semantic-reasoning.md
[family]: ./ki-tool-family.md
