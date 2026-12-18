import { existsSync, lstatSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ConformProposal, ConformWrite } from '../../shared/rubric.ts'
import { ASSIGNEE_RE } from './assignee-lock.ts'
import {
  type Finding,
  hasIssueLedger,
  ISSUE_LEDGER,
  issueLedger,
  ledgerAllocation,
  oldRoadmapStands,
  ROADMAP_FOLDER,
  roadmapHeld,
  rootRoadmap,
  workItemsFor
} from './roadmap-evidence.ts'
import { cairnStore, packageEntry, packagesNaming } from './work-packages.ts'

export type RoadmapDraft = {
  normaliseRoot: () => void
  scaffoldIssueLedger: () => void
  repairIssueLedger: () => void
  holdInPackage: () => void
  proposal: () => ConformProposal
}

const safeToDraft = (repository: string, findings: readonly Finding[]): boolean => {
  const ledgerMissing = !hasIssueLedger(join(repository, ROADMAP_FOLDER))
  return !findings.some(
    (finding) => finding.level === 'FAIL' && finding.area !== 'ROOT-1' && !(finding.area === 'ROAD-7' && ledgerMissing)
  )
}

export const createRoadmapDraft = (
  _repository: string,
  findings: readonly Finding[],
  environment: NodeJS.ProcessEnv = process.env
): RoadmapDraft | undefined => {
  // A roadmap with any held path is audited but never conformed: a write could read or overwrite what is held.
  if (roadmapHeld(_repository).length > 0) return undefined
  if (!safeToDraft(_repository, findings)) return undefined
  const writes: ConformWrite[] = []
  const addWrite = (path: string, content: string, create = false): void => {
    if (!writes.some((write) => write.path === path))
      writes.push(create ? { path, content, create: true } : { path, content })
  }
  // The ledger is scaffolded only where it is absent and no old position of it, or of the records, still stands.
  const scaffoldIssueLedger = (): void => {
    if (hasIssueLedger(join(_repository, ROADMAP_FOLDER)) || oldRoadmapStands(_repository)) return
    const items = workItemsFor(_repository)
    const areas = new Map<string, number>()
    for (const item of items) {
      if (!item.area) continue
      areas.set(item.area, Math.max(areas.get(item.area) ?? 0, item.serial))
    }
    const highestRetained = Math.max(0, ...items.map((item) => item.serial))
    addWrite(`docs/roadmap/${ISSUE_LEDGER}`, issueLedger(areas.size ? areas : highestRetained), true)
  }
  // Rewrites only a ledger whose body exactly matches a superseded canonical form, preserving its allocation and work package.
  const repairIssueLedger = (): void => {
    const path = join(_repository, ROADMAP_FOLDER, ISSUE_LEDGER)
    if (!existsSync(path) || !lstatSync(path).isFile()) return
    const ledger = ledgerAllocation(readFileSync(path, 'utf8'))
    if (ledger?.form !== 'superseded') return
    addWrite(`docs/roadmap/${ISSUE_LEDGER}`, issueLedger(ledger.allocation, ledger.work))
  }
  // An in-progress record with no assignee, named in exactly one standing package's ki-records, is held by that
  // package. The assignee lock lets an absent assignee be filled in once; any other holder is left to its owner.
  const holdInPackage = (): void => {
    const unheld = workItemsFor(_repository).filter((item) => item.status === 'in-progress' && !item.assignee)
    if (unheld.length === 0) return
    const store = cairnStore(environment)
    if (!store) return
    const naming = packagesNaming(store)
    for (const item of unheld) {
      const holders = naming.get(item.id) ?? []
      const holder = holders.length === 1 ? holders[0] : undefined
      if (!holder || !packageEntry(store, holder) || !ASSIGNEE_RE.test(`work/${holder}`)) continue
      const text = readFileSync(join(_repository, item.file), 'utf8')
      const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text)
      if (!match) continue
      const front = match[1] ?? ''
      const line = `ki-assignee: work/${holder}`
      const next = /^ki-assignee:.*$/m.test(front)
        ? front.replace(/^ki-assignee:.*$/m, line)
        : front.replace(/^(ki-status:.*)$/m, `$1\n${line}`)
      if (next !== front) addWrite(item.file, text.replace(front, next))
    }
  }
  return {
    holdInPackage,
    normaliseRoot: () => {
      addWrite('ROADMAP.md', rootRoadmap())
    },
    scaffoldIssueLedger,
    repairIssueLedger,
    proposal: () => ({ writes })
  }
}
