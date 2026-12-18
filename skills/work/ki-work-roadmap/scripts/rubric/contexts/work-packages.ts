/**
 * Read-only evidence from the Cairn store's work packages, for the trace-back between a record and the package it
 * was pulled into. The store is found through the local ki registry: the registered checkout that declares
 * `[skills.ki-work-package]` and holds a `work/` folder. Where the registry or the store cannot be read, the checks
 * that need it say nothing rather than fail, since the store may live on another rig.
 */
import { existsSync, lstatSync, readdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { isHeld, readHeldPaths } from '../../shared/held-paths.ts'

const ENTRY_FILE = '_index.md'
const HOLDER = /^work\/([A-Za-z0-9][A-Za-z0-9._+-]*)$/

const table = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : undefined

const directory = (path: string): boolean => existsSync(path) && lstatSync(path).isDirectory()

const toml = (path: string): Record<string, unknown> | undefined => {
  if (!existsSync(path)) return undefined
  try {
    return table(Bun.TOML.parse(readFileSync(path, 'utf8')))
  } catch {
    return undefined
  }
}

/** The local ki registry: `$KI_STATE_HOME`, else `$XDG_STATE_HOME/ki`, else `~/.local/state/ki`. */
const registryPath = (environment: NodeJS.ProcessEnv): string => {
  if (environment.KI_STATE_HOME) return join(environment.KI_STATE_HOME, 'registry.toml')
  if (environment.XDG_STATE_HOME) return join(environment.XDG_STATE_HOME, 'ki', 'registry.toml')
  return join(homedir(), '.local', 'state', 'ki', 'registry.toml')
}

/**
 * The store's declared held paths, read from its own tracked `.ki.toml`: the store, not the audited repository, owns
 * what in `work/` is held. A held path is never stat'd, listed or opened here, and a package in it is not evaluated.
 */
const storeHeld = (store: string): readonly string[] => readHeldPaths(store)

/** Whether a package named by id, or a folder above it, is held in the store, so that it was never read. */
export const packageHeld = (store: string, id: string): boolean => {
  const [top = '', ...strands] = id.split('+')
  const territory = top.split('.')[0] ?? ''
  const path = ['work', territory, top, ...strands].join('/')
  return isHeld(storeHeld(store), path)
}

/** The Cairn store's checkout, or undefined when the registry names none that can be read. */
export const cairnStore = (environment: NodeJS.ProcessEnv = process.env): string | undefined => {
  const repositories = table(toml(registryPath(environment))?.repositories) ?? {}
  for (const entry of Object.values(repositories)) {
    const path = table(entry)?.path
    if (typeof path !== 'string') continue
    if (!table(table(toml(join(path, '.ki.toml'))?.skills)?.['ki-work-package'])) continue
    // A store that holds all of `work/` has nothing here to read, so the checks that need it say nothing.
    if (isHeld(storeHeld(path), 'work') || !directory(join(path, 'work'))) continue
    return resolve(path)
  }
  return undefined
}

/** The package id a `work/<id>` holder names, or undefined for any other holder. */
export const heldBy = (assignee: string | undefined): string | undefined => HOLDER.exec(assignee ?? '')?.[1]

/** A package's entry file: `work/<territory>/<id>/`, a sub-package `<parent>+<slug>` one folder further down. */
export const packageEntry = (store: string, id: string): string | undefined => {
  const [top, ...strands] = id.split('+')
  const territory = top?.split('.')[0]
  if (!top || !territory || strands.some((strand) => !strand)) return undefined
  if (packageHeld(store, id)) return undefined
  const path = join(store, 'work', territory, top, ...strands, ENTRY_FILE)
  return existsSync(path) && lstatSync(path).isFile() ? path : undefined
}

const recordsOf = (path: string): readonly string[] => {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(readFileSync(path, 'utf8'))
  if (!match) return []
  try {
    const fields = table(Bun.YAML.parse(match[1] ?? ''))
    const records = fields?.['ki-records']
    return Array.isArray(records) ? records.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

/** Each record id named in a package's `ki-records`, with the ids of the packages that name it. */
export const packagesNaming = (store: string): ReadonlyMap<string, readonly string[]> => {
  const naming = new Map<string, string[]>()
  const held = storeHeld(store)
  if (isHeld(held, 'work')) return naming
  const walk = (folder: string, id: string, rel: string): void => {
    // A held package, sub-package or entry file is neither stat'd, listed nor opened.
    if (isHeld(held, rel) || isHeld(held, `${rel}/${ENTRY_FILE}`)) return
    const entry = join(folder, ENTRY_FILE)
    if (!existsSync(entry)) return
    for (const record of recordsOf(entry)) naming.set(record, [...(naming.get(record) ?? []), id])
    for (const child of readdirSync(folder, { withFileTypes: true }))
      if (child.isDirectory() && !isHeld(held, `${rel}/${child.name}`))
        walk(join(folder, child.name), `${id}+${child.name}`, `${rel}/${child.name}`)
  }
  for (const territory of readdirSync(join(store, 'work'), { withFileTypes: true })) {
    if (!territory.isDirectory() || isHeld(held, `work/${territory.name}`)) continue
    const path = join(store, 'work', territory.name)
    for (const item of readdirSync(path, { withFileTypes: true }))
      if (item.isDirectory() && !isHeld(held, `work/${territory.name}/${item.name}`))
        walk(join(path, item.name), item.name, `work/${territory.name}/${item.name}`)
  }
  return naming
}

type Pulled = { readonly id: string; readonly status: string | undefined; readonly assignee: string | undefined }
export type PackageFinding = {
  readonly area: 'ITEM-2' | 'ITEM-8'
  readonly msg: string
  readonly level?: 'INFO'
}

/**
 * ITEM-8: work in hand has a package, so an in-progress record is held by `work/<id>`. ITEM-2: that holder names a
 * package standing in the Cairn store, checked only where the registry finds the store.
 */
export const pulledRecordFindings = (record: Pulled, store: string | undefined): readonly PackageFinding[] => {
  if (record.status !== 'in-progress') return []
  const held = heldBy(record.assignee)
  if (held === undefined)
    return [
      {
        area: 'ITEM-8',
        msg: `in-progress record is held by ${record.assignee ?? 'no one'}, not a work package: everything in hand has a package, so pull it into one and name it as assignee work/<id>`
      }
    ]
  // A package the store holds is never read, so it is neither found nor missing: the check says nothing about it.
  if (store !== undefined && packageHeld(store, held))
    return [
      {
        area: 'ITEM-2',
        level: 'INFO',
        msg: `in-progress record's assignee work/${held} names a package the store holds, \`work/\` held in its \`held_paths\`: held, not evaluated, so nothing about it was read`
      }
    ]
  if (store === undefined || packageEntry(store, held)) return []
  return [
    {
      area: 'ITEM-2',
      msg: `in-progress record's assignee work/${held} names no package in the Cairn store at ${store}`
    }
  ]
}
