import { AUTOMATIC_REMEDIATION, type AuditOutcome, type RubricFamily, type RubricItem } from '../../shared/rubric.ts'
import type { ConsumedPackage } from '../contexts/consumer.ts'
import { DEFERRAL_RELEASES, WINDOW_DAYS, WINDOW_RELEASES, windowStanding } from '../contexts/consumer.ts'
import type { PackagesContext } from '../contexts/packages.ts'

const STANDARD = 'standard-package-repositories.md'
const RULES = `${STANDARD}#414-the-consumer-standard`
const WINDOW = `${STANDARD}#415-the-release-window-and-deferrals`
const FOLD_BACK = `${STANDARD}#416-folding-back`
const PARITY = `${STANDARD}#417-parity`

const NOT_RELEASED = (name: string): AuditOutcome => ({
  status: 'NOT_APPLICABLE',
  message: `The ${name} copy is built from a source that is not a packages-* repository, so it has no release tag or sync paragraph.`
})

const NO_CONSUMER: AuditOutcome = {
  status: 'NOT_APPLICABLE',
  message: 'The repository holds no `<package>-lock.json` beside a `packages/<package>/` folder.'
}

const plural = (count: number, one: string, many = `${one}s`): string => `${count} ${count === 1 ? one : many}`

/**
 * A lock outside the vendoring contract, one recording no release of a `packages-*` repository, is read the same way,
 * but its failures only warn, with the reason: the consumer standard binds the copies a package repository releases.
 */
const bound = (entry: ConsumedPackage, outcome: AuditOutcome): AuditOutcome =>
  entry.contract || outcome.status !== 'VIOLATION' || outcome.level !== undefined
    ? outcome
    : {
        ...outcome,
        level: 'WARN',
        message: `${outcome.message} It warns only: ${entry.lockFile} records no release of a packages-* repository.`
      }

const CONSUMER_1: RubricItem<PackagesContext> = {
  code: 'CONSUMER-1',
  title: 'AGENTS.md carries each sync paragraph word for word',
  description:
    "For each package it consumes, matched by its root `<package>-lock.json`, `AGENTS.md` carries that package's sync paragraph word for word, one paragraph for each vendored package, read from the paragraph for that package in the package repository's `AGENTS.md` at the locked revision or, offline, from a block quotation in the vendored copy's README; layout and quotation markers aside. Where neither can be read, a paragraph naming the vendored path, or a glob covering it, and `verify`, `drift`, `sync` and `defer` passes. Not applicable to a copy whose lock declares a verified source contract for a repository that is not a `packages-*` one (its `source`, the `path` inside it, the full 40-character `revision` and a hash for every file, with no `release`). A paragraph belongs to the package whose `packages/<name>/` path it names first, so a paragraph that only mentions another package as a dependency is not that package's. CONFORM replaces an older paragraph for the package, and no other package's, with the canonical words, or adds them under `## Vendored packages`.",
  sources: [RULES, `${STANDARD}#47-the-sync-paragraph`],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: AUTOMATIC_REMEDIATION,
    audit: {
      phase: 'INSPECT',
      run: ({ consumed }) => {
        if (!consumed.length) return [NO_CONSUMER]
        return consumed.map(
          (entry): AuditOutcome => (entry.derived ? NOT_RELEASED(entry.name) : bound(entry, syncOutcome(entry)))
        )
      }
    },
    conform: {
      phase: 'PRIMARY',
      run: ({ consumed, conformSyncParagraph }) => {
        for (const { name, derived } of consumed) if (!derived) conformSyncParagraph(name)
      }
    }
  }
}

const syncOutcome = ({ name, canonical, carriesExact, carriesStructural }: ConsumedPackage): AuditOutcome => {
  const subject = 'AGENTS.md'
  if (carriesExact === true)
    return { status: 'PASS', message: `AGENTS.md carries the ${name} sync paragraph word for word.`, subject }
  if (carriesExact === false)
    return {
      status: 'VIOLATION',
      message: `AGENTS.md does not carry the ${name} sync paragraph word for word, as ${canonical?.from} gives it; conform places it.`,
      subject
    }
  return carriesStructural
    ? {
        status: 'PASS',
        message: `The ${name} sync paragraph's canonical words cannot be read here; AGENTS.md carries a paragraph naming packages/${name}/ and every vendoring verb.`,
        subject
      }
    : {
        status: 'VIOLATION',
        message: `AGENTS.md carries no sync paragraph for packages/${name}/, and its canonical words cannot be read here, so conform cannot place it.`,
        subject
      }
}

const CONSUMER_2: RubricItem<PackagesContext> = {
  code: 'CONSUMER-2',
  title: 'the test script runs each package’s verify',
  description:
    "The `test` script runs `self:<package>:verify`, or the vendoring tool's `verify` directly, itself or through a script it runs, so a local edit to the vendored copy fails the tests. CONFORM adds `self:<package>:verify` from the vendored tool where it is missing and puts it at the head of `test`.",
  sources: [RULES, `${STANDARD}#46-the-vendoring-contract`],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: AUTOMATIC_REMEDIATION,
    audit: {
      phase: 'INSPECT',
      run: ({ consumed }) => {
        if (!consumed.length) return [NO_CONSUMER]
        return consumed.map(
          (entry): AuditOutcome =>
            entry.verifyInTest
              ? { status: 'PASS', message: `The test script runs ${entry.name}'s verify.`, subject: 'package.json' }
              : bound(entry, {
                  status: 'VIOLATION',
                  message: `The test script does not run self:${entry.name}:verify; conform adds it.`,
                  subject: 'package.json'
                })
        )
      }
    },
    conform: {
      phase: 'PRIMARY',
      run: ({ consumed, conformVerifyInTest }) => {
        for (const { name } of consumed) conformVerifyInTest(name)
      }
    }
  }
}

const CONSUMER_3: RubricItem<PackagesContext> = {
  code: 'CONSUMER-3',
  title: 'Turborepo lists each lock as a dependency',
  description:
    "Where the repository has a root `turbo.json`, it lists each `<package>-lock.json` in `globalDependencies`, or in a task's `inputs`, by name or by a glob that covers it, because the vendored copy is not a workspace and its lock is the cache key. Not applicable without Turborepo. CONFORM adds the lock to `globalDependencies`.",
  sources: [RULES],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    remediation: AUTOMATIC_REMEDIATION,
    audit: {
      phase: 'INSPECT',
      run: ({ consumed }) => {
        if (!consumed.length) return [NO_CONSUMER]
        return consumed.map((entry): AuditOutcome => {
          const { lockFile, turboListsLock, turboFault } = entry
          const subject = 'turbo.json'
          if (turboListsLock === null)
            return { status: 'NOT_APPLICABLE', message: 'The repository has no root turbo.json.', subject }
          if (turboFault) return bound(entry, { status: 'VIOLATION', message: turboFault, subject })
          return turboListsLock
            ? { status: 'PASS', message: `turbo.json lists ${lockFile}.`, subject }
            : bound(entry, {
                status: 'VIOLATION',
                message: `turbo.json does not list ${lockFile} as a dependency; conform adds it to globalDependencies.`,
                subject
              })
        })
      }
    },
    conform: {
      phase: 'PRIMARY',
      run: ({ consumed, conformTurboEntry }) => {
        for (const { name } of consumed) conformTurboEntry(name)
      }
    }
  }
}

const CONSUMER_4: RubricItem<PackagesContext> = {
  code: 'CONSUMER-4',
  title: 'each vendored copy matches its lock',
  description:
    'Every file under `packages/<package>/`, the names the lock tools skip aside (`node_modules`, `.DS_Store`, `dist`, `.cache`, `.turbo`), has the SHA-256 its lock records, and the lock records no file the copy lacks; the copy is never edited in place. A version 2 lock lists several package folders and groups its hashes by package, and each listed folder is read the same way; a `packages/<lock>*` folder it does not list is a failure. A file the lock lists under `host`, and a file Git ignores, is never extra.',
  sources: [RULES, `${STANDARD}#46-the-vendoring-contract`],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    cost: 2,
    remediation: {
      class: 'diagnostic',
      guidance:
        'Make the change upstream in the package repository, then re-vendor with `self:<package>:sync`; never edit the copy in place.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ consumed }) => {
        if (!consumed.length) return [NO_CONSUMER]
        return consumed.map((entry): AuditOutcome => bound(entry, lockOutcome(entry)))
      }
    }
  }
}

const folderList = (folders: readonly string[]): string =>
  folders.length === 1 ? `packages/${folders[0]}/` : `${folders.map((folder) => `packages/${folder}/`).join(', ')}`

const lockOutcome = ({ folders, lockFile, lockFault, tree }: ConsumedPackage): AuditOutcome => {
  if (!tree) return { status: 'VIOLATION', message: `${lockFile}: ${lockFault}.`, subject: lockFile }
  const { modified, missing, extra } = tree
  const count = modified.length + missing.length + extra.length
  if (!count) return { status: 'PASS', message: `${folderList(folders)} matches ${lockFile}.`, subject: lockFile }
  const sample = [
    ...modified.map((file) => `modified ${file}`),
    ...missing.map((file) => `missing ${file}`),
    ...extra.map((file) => `extra ${file}`)
  ].slice(0, 5)
  return {
    status: 'VIOLATION',
    message: `${folderList(folders)} differs from ${lockFile} in ${plural(count, 'file')}: ${sample.join('; ')}${count > sample.length ? '; …' : ''}.`,
    subject: folderList(folders)
  }
}

const CONSUMER_5: RubricItem<PackagesContext> = {
  code: 'CONSUMER-5',
  title: 'no vendored file is copied outside its folder',
  description:
    'No tracked source or asset file outside every vendored folder (scripts, styles, markup templates, images and fonts of 128 bytes or more) has the SHA-256 of a file a lock records, in any of the package folders it lists; a site takes a package from its locked copy, not from a second copy beside it.',
  sources: [RULES],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    cost: 3,
    remediation: {
      class: 'diagnostic',
      guidance:
        'Serve or import the file from `packages/<package>/`, or, where the site needs it elsewhere, raise that need upstream and remove the copy.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ consumed }) => {
        if (!consumed.length) return [NO_CONSUMER]
        return consumed.flatMap((entry): AuditOutcome[] =>
          entry.copies.length
            ? entry.copies.map(({ path, of }) =>
                bound(entry, { status: 'VIOLATION', message: `${path} is a copy of ${of}.`, subject: path })
              )
            : [
                {
                  status: 'PASS',
                  message: `No file of ${folderList(entry.folders)} is copied outside ${entry.folders.length === 1 ? 'it' : 'them'}.`
                }
              ]
        )
      }
    }
  }
}

const CONSUMER_6: RubricItem<PackagesContext> = {
  code: 'CONSUMER-6',
  title: 'each package is within the release window or deferred on record',
  description: `Read against the package's own checkout and its release tags, found at the lock's \`source\` from the repository, else where the local registry lists that repository, else by the checkout variable the vendored tool reads, such as \`STOA_CHECKOUT\`, each locked release is within the window — no more than ${WINDOW_RELEASES} releases behind the newest tag, or the oldest release not taken no more than ${WINDOW_DAYS} days old — or the lock records a deferral, with a reason, of a release newer than the locked one. A deferral followed by more than ${DEFERRAL_RELEASES} releases warns, as a query to the owner; where the checkout is absent, the release cannot be read and the item warns. The window is a working default, ${WINDOW_RELEASES} releases or ${WINDOW_DAYS} days, set in one place. Not applicable to a copy whose lock declares a \`source\` that is not a \`packages-*\` repository.`,
  sources: [WINDOW, `${STANDARD}#49-versions-and-releases`],
  mechanical: {
    level: 'FAIL',
    overrideLevels: ['WARN'],
    cost: 2,
    remediation: {
      class: 'diagnostic',
      guidance:
        'Take the release with `self:<package>:sync`, or decline it with `self:<package>:defer <version> --reason "<why>"`; raise a deferral older than two releases with the owner.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ consumed }) => {
        if (!consumed.length) return [NO_CONSUMER]
        return consumed.map((entry): AuditOutcome => {
          if (entry.derived) return NOT_RELEASED(entry.name)
          const subject = entry.lockFile
          const locked = entry.lock?.release
          const standing = windowStanding(entry)
          switch (standing.state) {
            case 'no-checkout':
              return {
                status: 'VIOLATION',
                level: 'WARN',
                message: `The ${entry.name} package's checkout is not found at the lock's source, in the local registry or by its tool's checkout variable, so its release cannot be read.`,
                subject
              }
            case 'no-release':
              return {
                status: 'VIOLATION',
                level: 'WARN',
                message: locked
                  ? `The ${entry.name} package's checkout has no release tag to compare with.`
                  : `${subject} records no release.`,
                subject
              }
            case 'current':
              return { status: 'PASS', message: `${entry.name} is on the newest release, ${locked}.`, subject }
            case 'within':
              return {
                status: 'PASS',
                message: `${entry.name} ${locked} is ${plural(standing.behind, 'release')} behind ${standing.latest}, within the window.`,
                subject
              }
            case 'deferred':
              return {
                status: 'PASS',
                message: `${entry.name} ${locked} is ${plural(standing.behind, 'release')} behind ${standing.latest}, with ${standing.deferral.version} deferred: ${standing.deferral.reason}`,
                subject
              }
            case 'stale-deferral':
              return {
                status: 'VIOLATION',
                level: 'WARN',
                message: `${entry.name}'s deferral of ${standing.deferral.version} has ${plural(standing.since, 'release')} after it; raise it with the owner.`,
                subject
              }
            default:
              return bound(entry, {
                status: 'VIOLATION',
                message: `${entry.name} ${locked} is ${plural(standing.behind, 'release')} behind ${standing.latest}, the oldest not taken ${plural(standing.days, 'day')} old, with no deferral on record.`,
                subject
              })
          }
        })
      }
    }
  }
}

const CONSUMER_J1: RubricItem<PackagesContext> = {
  code: 'CONSUMER-J1',
  title: 'what two consumers share is folded back',
  description:
    'Local code or style that two or more consumers of a package carry belongs in a package: it goes upstream by a record on the package’s roadmap, and once released each consumer re-vendors and deletes its copy. The audit counts the code and style files this repository shares byte for byte with another consumer among the checkouts the local `ki` registry lists, and reports them; it never fails them.',
  sources: [FOLD_BACK],
  mechanical: {
    level: 'WARN',
    heuristic: true,
    cost: 3,
    remediation: {
      class: 'diagnostic',
      guidance: 'Raise each shared unit as a record on the package’s roadmap, naming every consumer that carries it.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ consumed }) => {
        if (!consumed.length) return [NO_CONSUMER]
        return consumed.map(
          ({ name, shared, siblings }): AuditOutcome => ({
            status: 'INFO',
            message: siblings.length
              ? `${plural(shared.length, 'file')} shared byte for byte with another of ${plural(siblings.length, 'consumer')} of ${name}${
                  shared.length
                    ? `: ${shared
                        .slice(0, 5)
                        .map(({ path, with: others }) => `${path} (${others.join(', ')})`)
                        .join('; ')}${shared.length > 5 ? '; …' : ''}`
                    : ''
                }.`
              : `The local ki registry lists no other consumer of ${name} to compare with.`,
            subject: `packages/${name}/`
          })
        )
      }
    }
  },
  judgment: {
    scope:
      'The repository’s own code and style beside each vendored package, and the same in the other consumers of that package.',
    prompt:
      'Does this repository carry code or style, identical or a close variant, that another consumer of the package also carries, or a temporary copy of a capability the package should own, and is each such unit raised on the package’s roadmap?',
    outcomes: ['conforming', 'fold-back record required', 'site-specific'],
    guidance:
      'Raise a record on the package’s roadmap for each unit two consumers carry, naming them; once released, re-vendor and delete the local copy. Keep a site’s brand and content in the site.'
  }
}

const CONSUMER_J2: RubricItem<PackagesContext> = {
  code: 'CONSUMER-J2',
  title: 'a package is shaped through its extension points',
  description:
    'A site shapes a package only through the extension points its README lists, such as its namespaced custom properties, slots, render configuration and the site’s own bridge layer; a rule on the package’s own classes is a recorded tweak with a fold-back request, and one that sets what a token could is a token the package should offer. The audit counts the rules in the site’s own styles whose selectors name a class of the package’s family, such as `.stoa-header__brand`, beside its custom property declarations and `!important` flags, and reports them; it never fails them, and a rule where the package offers no extension point is a request, not a fault.',
  sources: [RULES],
  mechanical: {
    level: 'WARN',
    heuristic: true,
    remediation: {
      class: 'diagnostic',
      guidance:
        'Move each rule to a token or other extension point the package offers; where none exists, record the tweak and raise a fold-back request upstream.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ consumed, styles }) => {
        if (!consumed.length) return [NO_CONSUMER]
        return styles.map(({ family, rules, tokens, important }): AuditOutcome => {
          const total = rules.reduce((sum, { count }) => sum + count, 0)
          const worst = [...rules].sort((a, b) => b.count - a.count).slice(0, 3)
          return {
            status: 'INFO',
            message: `${plural(total, 'rule')} on .${family}- classes in ${plural(rules.length, 'stylesheet')}${
              worst.length ? ` (${worst.map(({ path, count }) => `${path} ${count}`).join(', ')})` : ''
            }; ${plural(tokens, `--${family}-* declaration`)}; ${plural(important, '!important flag')} in those stylesheets.`
          }
        })
      }
    }
  },
  judgment: {
    scope:
      'The site’s own stylesheets and scripts beside each vendored package, read against the package README’s extension points.',
    prompt:
      'Does each rule on the package’s classes set something a listed extension point could, and is every rule that has no extension point recorded as a tweak with a fold-back request?',
    outcomes: ['conforming', 'use the extension point', 'fold-back request required'],
    guidance:
      'Replace a rule with the token, slot or configuration that does the same; record the rest as tweaks and raise each upstream as a request for an extension point.'
  }
}

const CONSUMER_J3: RubricItem<PackagesContext> = {
  code: 'CONSUMER-J3',
  title: 'a fold-back or roll-forward loses nothing',
  description:
    'No fold-back or roll-forward drops a feature a site needs or brings back a rendering problem that took effort to fix. Its run report keeps before and after screenshots of the affected pages, compared, and a record of the owner’s approval of every visible difference. The audit counts the changes of release in each lock’s history, the runs whose reports the review reads; it never fails them.',
  sources: [PARITY],
  mechanical: {
    level: 'WARN',
    heuristic: true,
    remediation: {
      class: 'diagnostic',
      guidance:
        'Keep before and after screenshots of the affected pages with each run report, and the owner’s approval of each visible difference.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ consumed }) => {
        if (!consumed.length) return [NO_CONSUMER]
        return consumed.map(
          ({ name, lockFile, rollForwards }): AuditOutcome => ({
            status: 'INFO',
            message:
              rollForwards === null
                ? `${lockFile} has no Git history to count ${name}'s roll-forwards in.`
                : `${plural(rollForwards.length, 'change')} of ${name}'s release in ${lockFile}'s history${
                    rollForwards[0] ? `, the latest on ${rollForwards[0]}` : ''
                  }; each run report needs its screenshots and approvals.`,
            subject: lockFile
          })
        )
      }
    }
  },
  judgment: {
    scope:
      'The run report of each fold-back and roll-forward of a vendored package: its before and after screenshots of the affected pages and its record of approved visible differences.',
    prompt:
      'Does each run report keep before and after screenshots of the affected pages, compared, show that no feature the site needs was dropped and no fixed rendering problem returned, and record the owner’s approval of every visible difference?',
    outcomes: ['conforming', 'screenshots required', 'owner approval required'],
    guidance:
      'Take the missing screenshots of the affected pages before and after the run, compare them, and put any visible difference to the owner before it lands.'
  }
}

export const CONSUMER: RubricFamily<PackagesContext, PackagesContext> = {
  code: 'CONSUMER',
  title: 'Package consumer',
  description:
    "A repository that vendors a package: each root `<package>-lock.json` beside its `packages/<package>/` copy, read against the consumer standard. A lock that records no release of a `packages-*` repository, such as a graph vendored from another kind of repository, is read the same way, and its failures warn with that reason. A copy whose lock declares a verified source contract for a repository that is not a `packages-*` one (its `source`, the `path` inside it, the full 40-character `revision` and a hash for every file, with no `release`), such as a graph generated from a principal repository's folder, has no release tag or sync paragraph, so CONSUMER-1 and CONSUMER-6 do not apply to it; its lock may list `host` files, which CONSUMER-4 never counts as extra, and CONSUMER-4 never counts a file Git ignores.",
  standard: STANDARD,
  selectContext: (context) => context,
  items: [CONSUMER_1, CONSUMER_2, CONSUMER_3, CONSUMER_4, CONSUMER_5, CONSUMER_6, CONSUMER_J1, CONSUMER_J2, CONSUMER_J3]
}
