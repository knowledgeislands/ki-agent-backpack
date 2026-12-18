import { basename } from 'node:path'
import { type AuditOutcome, judgment, type RubricFamily } from '../../shared/rubric.ts'
import type { GraphEvidence } from '../contexts/graphs.ts'
import type { KnowledgeGraphContext } from '../contexts/knowledge-graph.ts'
import { heldAudit, NO_GRAPH } from './held.ts'

/** Prefixes every graph may use: SKOS, the default, and `ki:` for what no declared vocabulary has. */
const STANDARD_PREFIXES = new Set(['skos', 'ki'])

/** A predicate is declared when its prefix is SKOS, `ki:` or a prefix the Link vocabulary table declares, or the section names it. */
const declaredPredicate = (predicate: string, vocabulary: NonNullable<GraphEvidence['vocabulary']>): boolean => {
  const prefix = predicate.match(/^([A-Za-z][\w.-]*):\S+$/)?.[1]
  if (prefix === undefined) return false
  return (
    STANDARD_PREFIXES.has(prefix) || vocabulary.prefixes.includes(prefix) || vocabulary.predicates.includes(predicate)
  )
}

/** The statuses the standard sets for every graph; a root definition may declare more in a property table. */
const STANDARD_STATUSES = ['proposal', 'future-concept', 'agreed']

const IDENTIFYING = ['id', 'title', 'type', 'status'] as const

/** A UUID anywhere in an id, with or without a subgraph prefix. */
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i

/** What is wrong with one card's identifying front matter against its graph's declarations. */
const frontMatterProblems = (
  { frontMatter }: GraphEvidence['cards'][number],
  { cardTypes, statuses }: GraphEvidence
): string[] => {
  const problems: string[] = []
  const missing = IDENTIFYING.filter((key) => frontMatter[key] === null)
  if (missing.length > 0) problems.push(`front matter lacks ${missing.map((key) => `\`${key}\``).join(', ')}`)
  if (frontMatter.type !== null && cardTypes !== null && !cardTypes.includes(frontMatter.type))
    problems.push(`type \`${frontMatter.type}\` is not a card type the root definition declares`)
  if (
    frontMatter.status !== null &&
    !STANDARD_STATUSES.includes(frontMatter.status) &&
    !statuses.includes(frontMatter.status)
  )
    problems.push(
      `status \`${frontMatter.status}\` is neither proposal, future-concept nor agreed, nor a value the root definition declares`
    )
  return problems
}

export const CARD = {
  code: 'CARD',
  title: 'Semantic Markdown cards',
  standard: 'standard-knowledge-graph.md',
  description: 'Cards are judged on supplied card evidence; each says what one thing is, in the house card format.',
  selectContext: (context) => context,
  items: [
    {
      code: 'CARD-1',
      title: 'front matter identifies the card and its status',
      description:
        'Every card carries id, title, type and status, with status one of proposal, future-concept or agreed, a type its root definition declares, and the further properties the root definition requires of that type.',
      sources: ['standard-knowledge-graph.md#43-cards', 'standard-knowledge-graph.md#42-the-root-definition'],
      mechanical: {
        level: 'FAIL',
        remediation: {
          class: 'diagnostic',
          guidance:
            'Give the card id, title, type and status, with a type the root definition’s Card types section declares and a status of proposal, future-concept or agreed or a value its property table declares; or declare the type or status in the root definition.'
        },
        audit: {
          phase: 'INSPECT',
          run: (context) =>
            heldAudit(context, ({ graphs }) => {
              const found = graphs()
              if (found.length === 0) return [NO_GRAPH]
              return found.flatMap((graph): AuditOutcome[] => {
                const failing = graph.cards.flatMap((card): AuditOutcome[] => {
                  const problems = frontMatterProblems(card, graph)
                  return problems.length > 0
                    ? [{ status: 'VIOLATION', subject: card.path, message: problems.join('; ') }]
                    : []
                })
                return failing.length > 0
                  ? failing
                  : [
                      {
                        status: 'PASS',
                        subject: graph.definition,
                        message: `every card carries id, title, type and status, with a declared type and status (${graph.cards.length} cards)`
                      }
                    ]
              })
            })
        }
      },
      judgment: judgment(
        'Does every card carry every further property its root definition requires of its type, with values the definition allows?'
      )
    },
    {
      code: 'CARD-2',
      title: 'links are typed only where an assertion is meant',
      description:
        'A front-matter links entry pairs a reference with a predicate from a vocabulary the root definition declares, SKOS by default and ki: only where no declared vocabulary has the term; unannotated links stay navigational, and link definitions hold only destinations at the bottom of the card.',
      sources: ['standard-knowledge-graph.md#44-links', 'standard-knowledge-graph.md#42-the-root-definition'],
      mechanical: {
        level: 'WARN',
        heuristic: true,
        remediation: {
          class: 'diagnostic',
          guidance:
            'Declare the predicate’s vocabulary in the root definition’s Link vocabulary table, or replace the predicate with one a declared vocabulary has.'
        },
        audit: {
          phase: 'INSPECT',
          run: (context) =>
            heldAudit(context, ({ graphs }) => {
              const found = graphs()
              if (found.length === 0) return [NO_GRAPH]
              return found.flatMap(({ definition, vocabulary, cards }): AuditOutcome[] => {
                if (vocabulary === null)
                  return [
                    {
                      status: 'NOT_APPLICABLE',
                      subject: definition,
                      message:
                        'the root definition has no Link vocabulary section to check predicates against (GRAPH-5)'
                    }
                  ]
                const undeclared = cards.flatMap(({ path, predicates }) =>
                  predicates
                    .filter(({ predicate }) => !declaredPredicate(predicate, vocabulary))
                    .map(
                      ({ label, predicate }): AuditOutcome => ({
                        status: 'VIOLATION',
                        subject: path,
                        message: `link \`${label}\` uses \`${predicate}\`, which no vocabulary in ${definition} declares`
                      })
                    )
                )
                return undeclared.length > 0
                  ? undeclared
                  : [
                      {
                        status: 'PASS',
                        subject: definition,
                        message: 'every card’s link predicates come from a declared vocabulary'
                      }
                    ]
              })
            })
        }
      },
      judgment: judgment(
        'Does every predicate express an intended assertion, using ki: only where SKOS and the other declared vocabularies lack the term, with no invented predicate on a navigational link and link definitions holding only destinations at the bottom of the card?'
      )
    },
    {
      code: 'CARD-3',
      title: 'one authoritative definition per concept within a graph',
      description:
        'Other cards give short context and link to the defining card rather than repeat it, and no card is made for every noun.',
      sources: ['standard-knowledge-graph.md#43-cards', 'standard-knowledge-graph.md#472-tending'],
      judgment: judgment(
        'Is each concept defined once within its graph, with other cards linking to that definition, and does every card earn its place?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'CARD-4',
      title: 'cards stand alone and keep method out',
      description:
        'No card has a body origin section; any origin is one plain front-matter line; future ideas are future concepts, and method links to its owner rather than being restated.',
      sources: ['standard-knowledge-graph.md#43-cards'],
      judgment: judgment(
        'Does every card avoid body origin sections, treat future ideas as future concepts, and leave tending, curation and dispatch method to its owner?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'CARD-5',
      title: 'a card is named by its readable id',
      description:
        'A card file is `<id>.md`, its id is short and readable, never a UUID, carries its subgraph before a dot where the graph has subgraphs, and is unique in the graph; its folder is never part of its identity, and where the graph has folders the card sits in its subgraph’s folder.',
      sources: ['standard-knowledge-graph.md#41-the-graph'],
      mechanical: {
        level: 'FAIL',
        remediation: {
          class: 'diagnostic',
          guidance:
            'Name each card file `<id>.md` from its front-matter id, give each card an id no other card in the graph has, and replace a UUID with a short readable id, rewriting the links that name it.'
        },
        audit: {
          phase: 'INSPECT',
          run: (context) =>
            heldAudit(context, ({ graphs }) => {
              const found = graphs()
              if (found.length === 0) return [NO_GRAPH]
              return found.flatMap(({ definition, cards, misnamed }): AuditOutcome[] => {
                const outcomes: AuditOutcome[] = misnamed.map(({ path, id }) => ({
                  status: 'VIOLATION',
                  subject: path,
                  message: `front-matter id \`${id}\` is not the file name \`${basename(path, '.md')}\`, so the file is not a card`
                }))
                const byId = new Map<string, string[]>()
                for (const { path, frontMatter } of cards) {
                  if (frontMatter.id === null) continue
                  byId.set(frontMatter.id, [...(byId.get(frontMatter.id) ?? []), path])
                  if (UUID.test(frontMatter.id))
                    outcomes.push({
                      status: 'VIOLATION',
                      subject: path,
                      message: `id \`${frontMatter.id}\` is a UUID, not a short readable id`
                    })
                }
                for (const [id, paths] of byId)
                  if (paths.length > 1)
                    outcomes.push({
                      status: 'VIOLATION',
                      subject: paths[0] as string,
                      message: `id \`${id}\` is not unique in the graph: ${paths.join(', ')}`
                    })
                return outcomes.length > 0
                  ? outcomes
                  : [
                      {
                        status: 'PASS',
                        subject: definition,
                        message:
                          'every card file is named from its id, each id is unique in the graph and none is a UUID'
                      }
                    ]
              })
            })
        }
      },
      judgment: judgment(
        'Is each id short and readable, prefixed with its subgraph where the graph has subgraphs, does no front-matter link depend on a folder, and where the graph has folders, does each card sit in the folder of its subgraph?'
      )
    },
    {
      code: 'CARD-6',
      title: 'no link reaches into part of a card',
      description:
        'A link points at a whole card, never at an anchor inside one; a card that others need in part is split so each part linked to is a card of its own.',
      sources: ['standard-knowledge-graph.md#44-links'],
      mechanical: {
        level: 'WARN',
        remediation: {
          class: 'diagnostic',
          guidance:
            'Point the link at the whole card, and where the part is what readers need, split it into a card of its own and link that.'
        },
        audit: {
          phase: 'INSPECT',
          run: (context) =>
            heldAudit(context, ({ graphs }) => {
              const found = graphs()
              if (found.length === 0) return [NO_GRAPH]
              return found.flatMap(({ definition, cards }): AuditOutcome[] => {
                const partial = cards
                  .filter(({ fragmentLinks }) => fragmentLinks.length > 0)
                  .map(
                    ({ path, fragmentLinks }): AuditOutcome => ({
                      status: 'VIOLATION',
                      subject: path,
                      message: `links into part of a card: ${fragmentLinks.map((link) => `\`${link}\``).join(', ')}`
                    })
                  )
                return partial.length > 0
                  ? partial
                  : [{ status: 'PASS', subject: definition, message: 'no card links into part of another card' }]
              })
            })
        }
      }
    },
    {
      code: 'CARD-7',
      title: 'every card carries a citation',
      description:
        'Every claim is a card with a citation naming the source it rests on in the graph, in the property the root definition declares; a card with no citation is a reported gap.',
      sources: ['standard-knowledge-graph.md#482-citations'],
      judgment: judgment(
        'Does every card in the supplied evidence carry a citation in the declared property, naming a source in the graph that its claim rests on?'
      ),
      verdict: 'mechanical-unbuilt'
    },
    {
      code: 'CARD-8',
      title: 'owner-direction citations are kept and marked',
      description:
        'A citation resting only on the owner’s word is kept and carries the mark the root definition declares, so it never passes for a document; it is replaced, not left beside, once a document supports the claim.',
      sources: ['standard-knowledge-graph.md#483-owner-direction-citations'],
      judgment: judgment(
        'Is every citation that rests on the owner’s word alone marked as an owner-direction citation, and does none stand beside a document that now supports the claim, or pass for a document?'
      ),
      verdict: 'judgment'
    }
  ]
} satisfies RubricFamily<KnowledgeGraphContext, KnowledgeGraphContext>
