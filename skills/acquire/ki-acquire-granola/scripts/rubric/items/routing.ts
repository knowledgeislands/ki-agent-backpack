import { judgment, type RubricFamily } from '../../shared/rubric.ts'
import type { GranolaRubricContext } from '../contexts/granola.ts'

export const ROUTING = {
  code: 'ROUTING',
  title: 'Granola receiver routing',
  standard: 'standard-granola-acquisition.md',
  description: 'Folder evidence, explicit flag policies, central packages, visible receiver conflicts.',
  selectContext: (context) => context,
  items: [
    {
      code: 'ROUTING-1',
      title: 'folder evidence reconciled',
      description:
        'Folder membership comes from complete query context, folders are named by fol_ ID beside any legacy UUID, and unfoldered identity is inferred only from the complete global-minus-folder union.',
      sources: ['standard-granola-acquisition.md#43-folder-routing'],
      judgment: judgment(
        'Does the routing evidence distinguish provider fields from query-derived folder and unfoldered inference?'
      ),
      verdict: 'judgment'
    },
    {
      code: 'ROUTING-2',
      title: 'receiver conflicts fail closed',
      description:
        'Conflicting folder mappings require human selection; multi-repository acquisition requires explicit intentional duplication.',
      sources: ['standard-granola-acquisition.md#43-folder-routing'],
      judgment: judgment(
        'Are unmatched, overlapping, excluded, and conflicting identities visible without silent precedence or duplication?'
      ),
      verdict: 'judgment'
    },

    {
      code: 'ROUTING-3',
      title: 'flag-only outcomes stay visible',
      description:
        'Explicit unfoldered and residual flag policies report identity evidence without reading content or claiming acquisition.',
      sources: ['standard-granola-acquisition.md#43-folder-routing'],
      judgment: judgment(
        'Are flagged identities reported on each run without detail or transcript reads, implicit routing, or acquired-content claims?'
      ),
      verdict: 'judgment'
    },

    {
      code: 'ROUTING-4',
      title: 'central captures preserve every route',
      description:
        'Many selected folders may share one receiver; each UUID has one package preserving all memberships and explicit territory routes, with multi-territory packages awaiting review.',
      sources: ['standard-granola-acquisition.md#44-capture-packages'],
      judgment: judgment(
        'Does each UUID have one safe capture package with every observed membership, explicit territory mapping, and no silent choice between multiple territories?'
      ),
      verdict: 'judgment'
    }
  ]
} satisfies RubricFamily<GranolaRubricContext, GranolaRubricContext>
