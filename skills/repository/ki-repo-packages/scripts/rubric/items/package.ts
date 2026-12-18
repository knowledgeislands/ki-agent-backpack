import { AUTOMATIC_REMEDIATION, type AuditOutcome, type RubricFamily, type RubricItem } from '../../shared/rubric.ts'
import type { PackagesContext } from '../contexts/packages.ts'

const STANDARD = 'standard-package-repositories.md'

const NO_PACKAGE: AuditOutcome = {
  status: 'NOT_APPLICABLE',
  message: 'No vendored package is declared and present; CONFIG-1 reports why.'
}

const PKG_1: RubricItem<PackagesContext> = {
  code: 'PKG-1',
  title: 'each vendored package carries the release version',
  description:
    "Each vendored package's own `package.json` carries a semantic version, the version consumers lock, and where there are several they release together at one version.",
  sources: [`${STANDARD}#49-versions-and-releases`],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Give each `packages/<package>/package.json` the current release version, the same in every package; the root stays unreleased.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ packages, releaseVersion }) => {
        const present = packages.filter((entry) => entry.physical)
        if (!present.length) return [NO_PACKAGE]
        const outcomes: AuditOutcome[] = present.map(({ name, version }) => {
          const subject = `packages/${name}/package.json`
          return version
            ? { status: 'PASS', message: `packages/${name}/ is at ${version}.`, subject }
            : { status: 'VIOLATION', message: 'The vendored package.json carries no semantic version.', subject }
        })
        if (present.every((entry) => entry.version) && releaseVersion === null)
          outcomes.push({
            status: 'VIOLATION',
            message: `The vendored packages release together, but their versions differ: ${present
              .map(({ name, version }) => `${name} ${version}`)
              .join(', ')}.`,
            subject: 'packages/'
          })
        return outcomes
      }
    }
  }
}

const PKG_2: RubricItem<PackagesContext> = {
  code: 'PKG-2',
  title: 'the changelog records the current release',
  description: '`CHANGELOG.md` has a section headed with the vendored packages’ current version.',
  sources: [`${STANDARD}#49-versions-and-releases`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Add the release’s `CHANGELOG.md` section, marking breaking changes.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ releaseVersion, changelogHasVersion }) => {
        if (!releaseVersion) return [NO_PACKAGE]
        return [
          changelogHasVersion
            ? { status: 'PASS', message: `CHANGELOG.md has a section for ${releaseVersion}.`, subject: 'CHANGELOG.md' }
            : {
                status: 'VIOLATION',
                message: `CHANGELOG.md has no section for ${releaseVersion}.`,
                subject: 'CHANGELOG.md'
              }
        ]
      }
    }
  }
}

const PKG_3: RubricItem<PackagesContext> = {
  code: 'PKG-3',
  title: 'a Storybook, where kept, builds to static files',
  description:
    'A Storybook is optional; where `apps/storybook/` exists its `build` script writes static files, and the retired `apps/workbench/` is gone.',
  sources: [`${STANDARD}#42-layout`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Give `apps/storybook/`, where kept, a `build` script that writes static files, and retire `apps/workbench/`.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ storybook, storybookBuild, workbench }) => {
        const outcomes: AuditOutcome[] = [
          !storybook
            ? {
                status: 'NOT_APPLICABLE',
                message: 'There is no apps/storybook/; a Storybook is optional.',
                subject: 'apps/storybook'
              }
            : storybookBuild
              ? { status: 'PASS', message: 'The Storybook is present and builds.', subject: 'apps/storybook' }
              : {
                  status: 'VIOLATION',
                  message: 'apps/storybook/package.json has no build script to write the static Storybook.',
                  subject: 'apps/storybook/package.json'
                }
        ]
        if (workbench)
          outcomes.push({
            status: 'VIOLATION',
            message: 'apps/workbench/ is the retired workbench; the Storybook replaces it.',
            subject: 'apps/workbench'
          })
        return outcomes
      }
    }
  }
}

const PKG_4: RubricItem<PackagesContext> = {
  code: 'PKG-4',
  title: 'AGENTS.md publishes each sync paragraph',
  description:
    'For each vendored package, a block quotation in `AGENTS.md` names its path, or a glob such as `packages/<package>*/` that covers it, and the `verify`, `drift`, `sync` and `defer` tools, for every consumer of it to carry word for word.',
  sources: [`${STANDARD}#47-the-sync-paragraph`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Publish each package’s sync paragraph as a block quotation under its own heading in AGENTS.md.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ packages }) => {
        const present = packages.filter((entry) => entry.physical)
        if (!present.length) return [NO_PACKAGE]
        return present.map(({ name, syncParagraph }) =>
          syncParagraph
            ? {
                status: 'PASS' as const,
                message: `AGENTS.md publishes the sync paragraph for packages/${name}/.`,
                subject: 'AGENTS.md'
              }
            : {
                status: 'VIOLATION' as const,
                message: `AGENTS.md quotes no paragraph naming packages/${name}/ and all four vendoring tools.`,
                subject: 'AGENTS.md'
              }
        )
      }
    }
  }
}

const PKG_5: RubricItem<PackagesContext> = {
  code: 'PKG-5',
  title: 'each vendored tsconfig stands alone',
  description:
    'No vendored package’s `tsconfig.json` extends another configuration, which would resolve against each consumer’s root.',
  sources: [`${STANDARD}#412-code-form-and-the-engineering-standard`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Inline the compiler options the vendored tsconfig.json inherits and drop its `extends`.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ packages }) => {
        const present = packages.filter((entry) => entry.physical)
        if (!present.length) return [NO_PACKAGE]
        return present.map(({ name, tsconfigExtends }): AuditOutcome => {
          const subject = `packages/${name}/tsconfig.json`
          if (tsconfigExtends === null)
            return { status: 'NOT_APPLICABLE', message: 'The vendored package has no tsconfig.json.', subject }
          return tsconfigExtends
            ? { status: 'VIOLATION', message: 'The vendored tsconfig.json extends another configuration.', subject }
            : { status: 'PASS', message: 'The vendored tsconfig.json stands alone.', subject }
        })
      }
    }
  }
}

const PKG_6: RubricItem<PackagesContext> = {
  code: 'PKG-6',
  title: 'no consumer register',
  description: 'The repository keeps no list of its consumers; they are found by the lock file they hold.',
  sources: [`${STANDARD}#48-consumers`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Find consumers by scanning the local estate for the package’s lock file, then retire the register.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ registers }) =>
        registers.length
          ? registers.map((subject) => ({
              status: 'VIOLATION' as const,
              message: 'A consumer register names the repositories that use the package.',
              subject
            }))
          : [{ status: 'PASS', message: 'The repository keeps no consumer register.' }]
    }
  }
}

const ELEMENTS_NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*-elements$/

const PKG_7: RubricItem<PackagesContext> = {
  code: 'PKG-7',
  title: 'each web component package is named for its elements',
  description:
    'A vendored package that ships `custom-elements.json` is named `<name>-elements` after the thing it serves, or `<name>-<subset>-elements` for a subset of the atomic design levels, never plain `elements`.',
  sources: [`${STANDARD}#45-the-custom-elements-manifest`],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Rename the package `<name>-elements`, or `<name>-<subset>-elements` for a subset, with its lock file, scripts and sync paragraph.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ packages }) => {
        const present = packages.filter((entry) => entry.physical)
        if (!present.length) return [NO_PACKAGE]
        return present.map(({ name, elementsManifest }): AuditOutcome => {
          const subject = `packages/${name}/`
          if (!elementsManifest)
            return { status: 'NOT_APPLICABLE', message: 'The package ships no custom-elements.json.', subject }
          return ELEMENTS_NAME.test(name)
            ? { status: 'PASS', message: `The web component package is named ${name}.`, subject }
            : {
                status: 'VIOLATION',
                message: `The web component package is named ${name}, not <name>-elements or <name>-<subset>-elements.`,
                subject
              }
        })
      }
    }
  }
}

const CATALOGUE_STANDARD = 'standard-toolkit-catalogue.md'

const PKG_8: RubricItem<PackagesContext> = {
  code: 'PKG-8',
  title: 'a toolkit repository keeps the canonical catalogue schema and each package ships its catalogue',
  description:
    'In a repository that holds `docs/design/catalogue.schema.json`: the copy is byte-identical to the canonical `catalogue.schema.json`; each workspace package under `packages/` ships `catalogue.json` at its root, listed in `package.json` `exports` and `files`; and that catalogue’s `catalogue` is 1 and its `package.name` and `package.version` match the package’s own `package.json`. Full schema validation stays with each package’s own drift test. A repository without the copy is not a toolkit repository and is not checked. CONFORM copies the canonical schema over a drifted copy.',
  sources: [`${CATALOGUE_STANDARD}#49-where-the-files-sit`, `${CATALOGUE_STANDARD}#411-validation`],
  mechanical: {
    level: 'WARN',
    remediation: AUTOMATIC_REMEDIATION,
    audit: {
      phase: 'INSPECT',
      run: ({ catalogue }) => {
        if (!catalogue)
          return [
            {
              status: 'NOT_APPLICABLE',
              message: 'The repository holds no docs/design/catalogue.schema.json, so it is not a toolkit repository.'
            }
          ]
        const subject = 'docs/design/catalogue.schema.json'
        const outcomes: AuditOutcome[] = [
          catalogue.copy === 'match'
            ? { status: 'PASS', message: 'The schema copy is byte-identical to the canonical schema.', subject }
            : catalogue.copy === 'drift'
              ? {
                  status: 'VIOLATION',
                  message: 'The schema copy differs from the canonical catalogue.schema.json; conform copies it over.',
                  subject
                }
              : {
                  status: 'INFO',
                  message: 'The canonical schema cannot be read here, so the copy is not compared.',
                  subject
                }
        ]
        for (const entry of catalogue.packages) {
          const where = `packages/${entry.folder}/catalogue.json`
          const faults: string[] = []
          if (!entry.present) faults.push('is missing')
          else if (entry.fault) faults.push(entry.fault)
          if (!entry.inExports) faults.push('is not named in package.json exports as ./catalogue.json')
          if (!entry.inFiles) faults.push('is not listed in package.json files')
          if (entry.present && !entry.fault) {
            if (entry.major !== 1) faults.push('has a catalogue property other than 1')
            if (!entry.name || entry.catalogueName !== entry.name)
              faults.push(`has package.name ${entry.catalogueName ?? '(none)'}, not ${entry.name ?? '(none)'}`)
            if (!entry.version || entry.catalogueVersion !== entry.version)
              faults.push(`has package.version ${entry.catalogueVersion ?? '(none)'}, not ${entry.version ?? '(none)'}`)
          }
          outcomes.push(
            faults.length
              ? { status: 'VIOLATION', message: `The catalogue ${faults.join('; ')}.`, subject: where }
              : {
                  status: 'PASS',
                  message: `${where} is listed, at catalogue 1, and matches its package.`,
                  subject: where
                }
          )
        }
        return outcomes
      }
    },
    conform: {
      phase: 'PRIMARY',
      run: ({ conformCatalogueSchema }) => conformCatalogueSchema()
    }
  }
}

const PKG_J1: RubricItem<PackagesContext> = {
  code: 'PKG-J1',
  title: 'units stay generic',
  description:
    'Consumer or organisation detail reaches a unit only through configuration, a slot, a namespaced custom property or the consumer’s adapter, and no consumer’s name or brand appears in the vendored tree, the package’s own brand in its assets layer aside.',
  sources: [`${STANDARD}#411-generic-units`],
  judgment: {
    scope: 'Every unit, style and vendoring tool in the vendored tree.',
    prompt:
      'Does any unit hold a constant, name or branch that serves one consumer or organisation rather than a configurable, generic behaviour?',
    outcomes: ['conforming', 'generalisation required', 'owner decision required'],
    guidance:
      'Move the consumer-specific detail behind configuration, a slot, a custom property or the consumer’s adapter, and remove any consumer name from the vendored tree.'
  },
  verdict: 'judgment'
}

const PKG_J2: RubricItem<PackagesContext> = {
  code: 'PKG-J2',
  title: 'releases follow the release and re-vendor rule',
  description:
    'Each release bumps the agreeing version locations, adds its changelog section, is tagged `v<version>` and sends no notice, each consumer finding it with its own `drift`; a deferral older than two releases is raised with the owner.',
  sources: [`${STANDARD}#49-versions-and-releases`],
  judgment: {
    scope: 'The latest releases: version locations, changelog sections, tags, and the deferrals in consumers’ locks.',
    prompt:
      'Do the version locations agree with the tag and changelog, does the release send no notice, and is any deferral older than two releases still unraised?',
    outcomes: ['conforming', 'release correction required', 'owner query required'],
    guidance:
      'Bring the version locations, changelog and tag into agreement; drop any notice step or consumer list; raise stale deferrals with the owner.'
  },
  verdict: 'judgment'
}

const PKG_J3: RubricItem<PackagesContext> = {
  code: 'PKG-J3',
  title: 'unit changes carry tests and, where a Storybook is kept, a story',
  description:
    'Every unit change has its tests in the vendored tree; where the repository keeps `apps/storybook/`, every unit also has one story with editable inputs and logged events, and a changed unit is reviewed there.',
  sources: [`${STANDARD}#410-changing-the-package`],
  judgment: {
    scope:
      'Recent unit changes against the unit manifest and, where `apps/storybook/` exists, its stories, inputs and event logging.',
    prompt:
      'Does each changed unit carry tests in the vendored tree and, where the repository keeps a Storybook, was the unit reviewed there, and does every unit in the manifest have exactly one story with editable inputs and logged events?',
    outcomes: ['conforming', 'test coverage required', 'story required'],
    guidance:
      'Add the missing tests beside the unit and, where a Storybook is kept, the missing story, inputs and event logging.'
  },
  verdict: 'mechanical-unbuilt'
}

const PKG_J5: RubricItem<PackagesContext> = {
  code: 'PKG-J5',
  title: 'each web component package publishes its manifest',
  description:
    'A vendored package of custom elements ships `custom-elements.json`, generated by the Custom Elements Manifest analyser and named by its `package.json`; where the repository keeps a Storybook, it builds its controls and docs from the manifest.',
  sources: [`${STANDARD}#45-the-custom-elements-manifest`],
  judgment: {
    scope:
      'Each vendored package that defines custom elements, its build of the manifest and, where `apps/storybook/` exists, the Storybook.',
    prompt:
      'Does each web component package ship a current `custom-elements.json` from the analyser, named by `customElements` in its `package.json` and, where the repository keeps a Storybook, does it read the manifest for controls and docs rather than describing the elements by hand?',
    outcomes: ['conforming', 'manifest required', 'not a web component package'],
    guidance:
      'Generate the manifest with the analyser as part of the package’s checks, name it in `package.json` under `customElements` and, where a Storybook is kept, point it at the manifest.'
  },
  verdict: 'mechanical-unbuilt'
}

const PKG_J4: RubricItem<PackagesContext> = {
  code: 'PKG-J4',
  title: 'plain JavaScript meets the engineering intent',
  description:
    'Where the package is plain JavaScript, it is typed with JSDoc and checked by `tsc --checkJs`, uses `.js` modules, keeps fixed-name tool configurations in TypeScript and uses the house script names.',
  sources: [`${STANDARD}#412-code-form-and-the-engineering-standard`],
  judgment: {
    scope: 'Workspace tsconfig files, module extensions, tool configurations, the boundary proof and package scripts.',
    prompt:
      'Does each workspace type-check its JavaScript with `checkJs` under the house invariants, and do the scripts and boundary proof meet the engineering standard’s intent?',
    outcomes: ['conforming', 'toolchain revision required', 'engineering exception to record'],
    guidance:
      'Enable `allowJs` and `checkJs`, rename `.mjs` to `.js`, keep fixed-name configurations in TypeScript and use the house script names; record any exception where it is raised.'
  },
  verdict: 'judgment'
}

const PKG_J6: RubricItem<PackagesContext> = {
  code: 'PKG-J6',
  title: 'a rendering consumer renders from its locked copy and filters at render time',
  description:
    'A consuming site that takes a layer of a layered design package vendors each layer it uses whole, under a lock, and renders from that copy with its offline build intact; package assets reach it only through a locked layer; it excludes the copy from its own checks; it withholds proposed symbols only where it presents them, never by leaving them out of the copy or a snapshot of it.',
  sources: [`${STANDARD}#48-consumers`],
  judgment: {
    scope:
      'Each consuming site found by its lock: the vendored layers and locks, the build step that renders from them, and how brand art and other package assets arrive, the exclusions in its lint, format, typecheck, unused-code, dependency and workspace configuration, and any filter on proposed symbols.',
    prompt:
      'Does the site vendor every layer it renders whole under a lock and render from that copy, with no fetch or sibling checkout in its build, do package assets arrive only through a locked layer, is the copy excluded from the site’s own checks, and are proposed symbols withheld only in its rendered data or templates rather than by trimming the copy or its snapshots?',
    outcomes: ['conforming', 'vendoring required', 'filter belongs at render time', 'not a rendering consumer'],
    guidance:
      'Vendor each layer whole and lock it, take package assets only through a locked layer, exclude the copy from the site’s own checks, render from it at sync or build time with no network or outside checkout, and withhold proposed symbols only in rendered data or templates so the copy and its snapshots stay whole.'
  },
  verdict: 'judgment'
}

export const PKG: RubricFamily<PackagesContext, PackagesContext> = {
  code: 'PKG',
  title: 'Package repository shape',
  description: 'The vendored packages, any Storybook, sync paragraphs, consumers, releases, manifests and code form.',
  standard: STANDARD,
  selectContext: (context) => context,
  items: [PKG_1, PKG_2, PKG_3, PKG_4, PKG_5, PKG_6, PKG_7, PKG_8, PKG_J1, PKG_J2, PKG_J3, PKG_J4, PKG_J5, PKG_J6]
}
