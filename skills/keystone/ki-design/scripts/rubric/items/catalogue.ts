import { posix } from 'node:path'
import { AUTOMATIC_REMEDIATION, type AuditOutcome, type RubricItem } from '../../shared/rubric.ts'
import { type CatalogueEvidence, DESIGN_ROOT, isDesignFile, PAGE, SIDECAR, STANDINGS } from '../contexts/catalogue.ts'
import { type DesignContext, STRICT_LINE } from '../contexts/design.ts'

const SOURCE = 'standard-design.md#44-where-a-design-is-written-down'
const REQUIRED = ['kind', 'standing', 'maker', 'benefits'] as const
const REPOSITORY = /^[\w.-]+\/[\w.-]+$/
const QUALIFIED = /^([\w.-]+\/[\w.-]+):(\S+)$/
const SHOWN = 5
/** A Knowledge Base's Pillar zone, and any graph folder, one carrying `_graph.md`: knowledge, never design work the sidecar lists. */
/** A Pillar's path, under the lowercase `pillars/` zone or its old name `Pillars/` in a base not yet migrated. */
const isPillar = (path: string): boolean => path.startsWith('pillars/') || path.startsWith('Pillars/')

const notApplicable: AuditOutcome = {
  status: 'NOT_APPLICABLE',
  message: `no \`${DESIGN_ROOT}/\` folder`
}

/** A short list for a message: the first few, then how many more. */
const sample = (values: readonly string[]): string =>
  values.length > SHOWN ? `${values.slice(0, SHOWN).join(', ')} and ${values.length - SHOWN} more` : values.join(', ')

const passOr = (outcomes: AuditOutcome[], message: string): AuditOutcome[] =>
  outcomes.length ? outcomes : [{ status: 'PASS', message }]

const folderStructure = ({ catalogue }: DesignContext): AuditOutcome[] => {
  if (!catalogue.exists) return [notApplicable]
  const outcomes: AuditOutcome[] = []
  for (const folder of catalogue.folders) {
    const subject = `${folder.path}/`
    if (!folder.index)
      outcomes.push({
        status: 'VIOLATION',
        subject,
        message: `has no \`${SIDECAR}\` sidecar; conform adds an empty one`
      })
    if (folder.oldPage)
      outcomes.push({
        status: 'VIOLATION',
        level: 'WARN',
        subject: folder.oldPage,
        message: `is the old form of the folder page \`${posix.join(folder.path, PAGE)}\`; the one-time migration renames it`
      })
    else if (!folder.page)
      outcomes.push({ status: 'VIOLATION', subject, message: `has no page; conform adds \`${PAGE}\`` })
  }
  return passOr(outcomes, `every design folder has its page and \`${SIDECAR}\``)
}

/** A listed path ending in `/` is a folder entry: it lists every file beneath it, as a generated set of boards needs. */
const isListed = (listed: ReadonlySet<string>, file: string): boolean => {
  if (listed.has(file)) return true
  for (const path of listed) if (path.endsWith('/') && file.startsWith(path)) return true
  return false
}

const listing = ({ catalogue }: DesignContext): AuditOutcome[] => {
  if (!catalogue.exists) return [notApplicable]
  const outcomes: AuditOutcome[] = []
  for (const index of catalogue.indexes)
    if (index.problem) outcomes.push({ status: 'VIOLATION', subject: index.path, message: index.problem })
  for (const folder of catalogue.folders) {
    const unlisted = folder.files.filter((file) => !isListed(catalogue.listed, file))
    if (unlisted.length)
      outcomes.push({
        status: 'VIOLATION',
        subject: `${folder.path}/`,
        message: `${unlisted.length} design file(s) are not listed: ${sample(unlisted.map((file) => posix.relative(folder.path, file)))}`
      })
  }
  for (const { path, index } of catalogue.missing)
    outcomes.push({ status: 'VIOLATION', subject: index, message: `lists \`${path}\`, which does not exist` })
  const knowledge = new Map<string, string>()
  for (const index of catalogue.indexes)
    for (const { resolved } of index.includes)
      if (isPillar(resolved) || catalogue.graphed.has(resolved)) knowledge.set(resolved, index.path)
  for (const entry of catalogue.entries)
    for (const path of entry.paths) if (isPillar(path) || catalogue.graphed.has(path)) knowledge.set(path, entry.index)
  for (const [path, index] of knowledge)
    outcomes.push({
      status: 'VIOLATION',
      subject: index,
      message: `lists \`${path}\`, ${isPillar(path) ? 'Pillar' : 'knowledge graph'} material that stays with the knowledge it supports`
    })
  return passOr(outcomes, 'every design file is listed and every listed path exists')
}

const entryFields = ({ catalogue }: DesignContext): AuditOutcome[] => {
  if (!catalogue.exists) return [notApplicable]
  const outcomes: AuditOutcome[] = []
  const owners = new Map<string, string[]>()
  for (const entry of catalogue.entries)
    if (entry.id) owners.set(entry.id, [...(owners.get(entry.id) ?? []), entry.index])
  for (const [id, indexes] of owners)
    if (indexes.length > 1)
      outcomes.push({
        status: 'VIOLATION',
        subject: id,
        message: `id is used ${indexes.length} times: ${sample(indexes)}`
      })

  const byIndex = new Map<string, { unnamed: number; short: string[]; standing: string[] }>()
  const record = (index: string) => {
    const found = byIndex.get(index) ?? { unnamed: 0, short: [], standing: [] }
    byIndex.set(index, found)
    return found
  }
  for (const entry of catalogue.entries) {
    if (!entry.id) record(entry.index).unnamed += 1
    if (typeof entry.effective.moved_to === 'string') continue
    const absent = REQUIRED.filter((field) =>
      field === 'benefits' ? !Array.isArray(entry.effective.benefits) : !entry.effective[field]
    )
    if (absent.length) record(entry.index).short.push(`${entry.id ?? '(no id)'} (${absent.join(', ')})`)
    const standing = entry.effective.standing
    if (standing !== undefined && !(STANDINGS as readonly unknown[]).includes(standing))
      record(entry.index).standing.push(`${entry.id ?? '(no id)'} (${String(standing)})`)
  }
  for (const [index, found] of byIndex) {
    if (found.unnamed)
      outcomes.push({
        status: 'VIOLATION',
        subject: index,
        message: `${found.unnamed} entry(ies) have neither id nor file`
      })
    if (found.short.length)
      outcomes.push({
        status: 'VIOLATION',
        subject: index,
        message: `${found.short.length} entry(ies) lack required fields: ${sample(found.short)}`
      })
    if (found.standing.length)
      outcomes.push({
        status: 'VIOLATION',
        subject: index,
        message: `${found.standing.length} standing value(s) are not ${STANDINGS.join(', ')}: ${sample(found.standing)}`
      })
  }
  return passOr(outcomes, 'every entry has a unique id, its required fields and an agreed standing')
}

/** The relative link targets a page draws or links, without anchors or queries. */
const linkTargets = (text: string): string[] =>
  [...text.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)|\bsrc="([^"]+)"/g)]
    .map((match) => (match[1] ?? match[2] ?? '').replace(/[#?].*$/, ''))
    .filter((target) => target && !target.includes('://') && !target.startsWith('/') && !target.startsWith('mailto:'))

const pageAgreement = ({ catalogue }: DesignContext): AuditOutcome[] => {
  if (!catalogue.exists) return [notApplicable]
  const outcomes: AuditOutcome[] = []
  for (const folder of catalogue.folders) {
    if (!folder.page) continue
    const text = catalogue.pages.get(folder.page) ?? ''
    const unnamed = catalogue.entries
      .filter((entry) => entry.folder === folder.path && entry.effective.standing === 'current' && entry.id)
      .filter(
        (entry) =>
          !text.includes(entry.id as string) && !entry.paths.some((path) => text.includes(posix.basename(path)))
      )
      .map((entry) => entry.id as string)
    if (unnamed.length)
      outcomes.push({
        status: 'VIOLATION',
        subject: folder.page,
        message: `${unnamed.length} current design(s) are not named on the page: ${sample(unnamed)}`
      })
    const unlisted = linkTargets(text)
      .map((target) => posix.normalize(posix.join(posix.dirname(folder.page as string), target)))
      .filter((path) => isDesignFile(path) && !catalogue.listed.has(path))
    if (unlisted.length)
      outcomes.push({
        status: 'VIOLATION',
        subject: folder.page,
        message: `names design file(s) with no entry: ${sample([...new Set(unlisted)])}`
      })
  }
  return passOr(outcomes, 'each page and its sidecar name the same designs')
}

const ownRepositories = (catalogue: CatalogueEvidence): Set<string> =>
  new Set(catalogue.indexes.flatMap((index) => (index.repo ? [index.repo] : [])))

const references = ({ catalogue }: DesignContext): AuditOutcome[] => {
  if (!catalogue.exists) return [notApplicable]
  const outcomes: AuditOutcome[] = []
  const ids = new Set(catalogue.entries.flatMap((entry) => (entry.id ? [entry.id] : [])))
  const own = ownRepositories(catalogue)
  for (const overlay of catalogue.overlays)
    if (!ids.has(overlay.id))
      outcomes.push({
        status: 'VIOLATION',
        subject: overlay.index,
        message: `overlays \`${overlay.id}\`, which no entry has`
      })
  for (const entry of catalogue.entries) {
    const subject = `${entry.index}#${entry.id ?? '(no id)'}`
    const relations = entry.effective.relations
    const targets = (
      relations && typeof relations === 'object' && !Array.isArray(relations) ? Object.values(relations) : []
    )
      .flatMap((value) => (Array.isArray(value) ? value : [value]))
      .filter((value): value is string => typeof value === 'string')
    for (const target of targets) {
      const qualified = QUALIFIED.exec(target)
      if (target.includes(':') && !qualified)
        outcomes.push({
          status: 'VIOLATION',
          subject,
          message: `relation \`${target}\` is not \`<owner>/<repo>:<id>\``
        })
      else if (!qualified && !ids.has(target))
        outcomes.push({
          status: 'VIOLATION',
          subject,
          message: `relation \`${target}\` names no entry in this repository`
        })
      else if (qualified?.[1] && own.has(qualified[1]) && !ids.has(qualified[2] as string))
        outcomes.push({
          status: 'VIOLATION',
          subject,
          message: `relation \`${target}\` names no entry in this repository`
        })
    }
    const benefits = entry.effective.benefits
    if (Array.isArray(benefits))
      for (const benefit of benefits)
        if (typeof benefit !== 'string' || !REPOSITORY.test(benefit))
          outcomes.push({
            status: 'VIOLATION',
            subject,
            message: `benefit \`${String(benefit)}\` is not \`<owner>/<repo>\``
          })
  }
  return passOr(outcomes, 'every overlay and relation resolves, and every cross-repository reference is well formed')
}

type Check = (context: DesignContext) => AuditOutcome[]

/** Every finding of DESIGN-7 to DESIGN-11 warns until the repository's `strict` switch is on, and fails after. */
const graded =
  (check: Check): Check =>
  (context) => {
    const outcomes = check(context)
    return context.strict.on
      ? outcomes
      : outcomes.map((outcome) => (outcome.status === 'VIOLATION' ? { ...outcome, level: 'WARN' } : outcome))
  }

const CHECKS: readonly Check[] = [folderStructure, listing, entryFields, pageAgreement, references]

/** The repository passes DESIGN-7 to DESIGN-11 and its switch is unset, so conform may turn it on. */
const readyForStrict = (context: DesignContext): boolean =>
  context.catalogue.exists &&
  !context.strict.set &&
  CHECKS.every((check) => check(context).every((outcome) => outcome.status !== 'VIOLATION'))

const structureAndSwitch = (context: DesignContext): AuditOutcome[] => {
  const outcomes = graded(folderStructure)(context)
  const problem = context.strict.problem
  if (problem)
    return [
      ...outcomes.filter((outcome) => outcome.status !== 'PASS'),
      { status: 'VIOLATION', level: 'FAIL', subject: '.ki.toml', message: problem }
    ]
  if (readyForStrict(context))
    return [
      {
        status: 'INFO',
        message: `every design folder passes DESIGN-7 to DESIGN-11; conform sets \`${STRICT_LINE}\` under \`[skills.ki-design]\`, and they fail from then on`
      }
    ]
  return outcomes
}

const DESIGN_7: RubricItem<DesignContext> = {
  code: 'DESIGN-7',
  title: 'each design folder has its page and its `_index.json` sidecar',
  description:
    '`docs/design/` and each design folder below it, one holding an `_index.json` sidecar, have a readable page, `_index.md`, and the metadata sidecar beside it, `_index.json`, the only index name the checks read. A `README.md` standing as the page of a design folder is the old form: it warns, naming the `_index.md` that replaces it, is not read as the page, and CONFORM creates no `_index.md` beside it. CONFORM adds an empty sidecar to a `docs/design/` that has none and adds each missing page; it never moves or renames files. `docs/design/` is read alike in a project repository and a Knowledge Base. DESIGN-7 to DESIGN-11 warn until the `strict` switch under `[skills.ki-design]` is `true` and fail after it; CONFORM sets it once the repository passes all five, and leaves a `strict = false` the owner set alone. A value other than a boolean fails.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: AUTOMATIC_REMEDIATION,
    audit: { phase: 'INSPECT', run: structureAndSwitch },
    conform: { phase: 'PRIMARY', run: (context) => context.conformCatalogue(readyForStrict(context)) },
    conformOn: ['INFO']
  }
}

const DESIGN_8: RubricItem<DesignContext> = {
  code: 'DESIGN-8',
  title: 'every design file is listed and every listed path exists',
  description:
    "Each sidecar and the indexes it includes parse as JSON; every design file in a design folder, a visual file, a design tool's source or a `*.design.md` document, is listed by a file, source or preview path or an include; every path an index lists exists in the repository; and no listed path is under a Knowledge Base's `Pillars/` or inside a graph folder (one carrying `_graph.md`), whose material is knowledge, not the repository's design work. Prose locations and store pointers are not read as paths; no checksum is compared.",
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Add an entry, or a path on an existing entry, for each unlisted design file, correct or remove each listed path that does not exist, and drop each `pillars/` path and each path inside a graph folder (one carrying `_graph.md`) from the sidecar; a file set aside is deleted, with its entry, and Git holds it, while current, proposed and live alternative work keeps its entry with its standing.'
    },
    audit: { phase: 'INSPECT', run: graded(listing) }
  }
}

const DESIGN_9: RubricItem<DesignContext> = {
  code: 'DESIGN-9',
  title: 'ids are unique and each entry carries its required fields',
  description: `Every entry, after its include defaults and overlay, has an id unique in the repository (its \`id\`, or its \`file\` without \`.html\`), a kind, a standing, a maker and its benefiting repositories as a \`benefits\` list; each standing is one of ${STANDINGS.map((standing) => `\`${standing}\``).join(', ')}. An entry carrying \`moved_to\` is a stub and needs no other field.`,
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Give each entry a unique id, and add its kind, standing, maker and benefits, in the entry or, for an included legacy export, in an overlay in the including sidecar; use only the agreed standing values.'
    },
    audit: { phase: 'INSPECT', run: graded(entryFields) }
  }
}

const DESIGN_10: RubricItem<DesignContext> = {
  code: 'DESIGN-10',
  title: 'each page and its sidecar name the same designs',
  description:
    'Every current entry a design folder owns is named on its page, by its id or the name of one of its files, and every design file the page links or draws has an entry. The page tells the narrative: what stands, the decisions.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Name each current design on its folder page, and add an entry for each design file the page links or draws, or remove the link.'
    },
    audit: { phase: 'INSPECT', run: graded(pageAgreement) }
  },
  judgment: {
    scope: 'Each design folder page and its sidecar.',
    prompt:
      'Does each page tell what stands, and the decisions, and does every design it names in prose, not only by link, have an entry?',
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance: 'Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.'
  }
}

const DESIGN_11: RubricItem<DesignContext> = {
  code: 'DESIGN-11',
  title: 'every catalogue reference resolves',
  description:
    'Every overlay names an entry; every relation is a bare id or `<owner>/<repo>:<id>`, and one in this repository names an entry here; every benefit is `<owner>/<repo>`. Whether a cross-repository reference names a design that exists in that repository is reviewed by judgment, since the audit reads only this repository.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: {
      class: 'diagnostic',
      guidance:
        'Correct each overlay key and relation to an existing id, write cross-repository relations as `<owner>/<repo>:<id>` and benefits as `<owner>/<repo>`.'
    },
    audit: { phase: 'INSPECT', run: graded(references) }
  },
  judgment: {
    scope: 'Each sidecar entry that names another repository.',
    prompt: 'Does each cross-repository relation and benefit name a repository, and a design entry, that exists there?',
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance: 'Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.'
  }
}

export const CATALOGUE_ITEMS: readonly RubricItem<DesignContext>[] = [
  DESIGN_7,
  DESIGN_8,
  DESIGN_9,
  DESIGN_10,
  DESIGN_11
]
