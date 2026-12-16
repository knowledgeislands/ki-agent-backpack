import { AUTOMATIC_REMEDIATION, type RubricFamily, type RubricItem } from '../../shared/rubric.ts'
import type { PackagesContext } from '../contexts/packages.ts'

const SOURCE = 'standard-package-repositories.md#413-declaration'

const CONFIG_1: RubricItem<PackagesContext> = {
  code: 'CONFIG-1',
  title: 'the declaration names the vendored packages',
  description:
    '`packages` lists the folders under `packages/` that consumers vendor, one per layer; the legacy `package` names one. Exactly one of the two is set and each named folder is physical.',
  sources: [SOURCE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Set `packages` in `[skills.ki-repo-packages]` to the folders under `packages/` that consumers copy.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ declaration, declarationFault, packages }) => {
        if (declaration !== 'named')
          return [
            {
              status: 'VIOLATION',
              message: declarationFault ?? 'The declaration does not name the vendored package.',
              subject: '.ki.toml'
            }
          ]
        return packages.map(({ name, physical }) =>
          physical
            ? { status: 'PASS' as const, message: `The vendored package is packages/${name}/.`, subject: '.ki.toml' }
            : {
                status: 'VIOLATION' as const,
                message: `packages/${name}/ is not a physical folder.`,
                subject: '.ki.toml'
              }
        )
      }
    }
  }
}

const CONFIG_3: RubricItem<PackagesContext> = {
  code: 'CONFIG-3',
  title: 'the declaration uses the packages list',
  description:
    'The canonical declaration is `packages = [...]`, even for one package; the single `package` key is a legacy form that is still read. CONFORM rewrites the `package = "<name>"` line in `.ki.toml` as `packages = ["<name>"]`, keeping comments and every other line, where the file is plain enough to edit safely.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: AUTOMATIC_REMEDIATION,
    audit: {
      phase: 'INSPECT',
      run: ({ legacySingle }) =>
        legacySingle
          ? [
              {
                status: 'VIOLATION',
                message:
                  'The legacy `package` key is in use; conform rewrites it as `packages = ["<name>"]` in `[skills.ki-repo-packages]`.',
                subject: '.ki.toml'
              }
            ]
          : [{ status: 'PASS', message: 'The declaration uses the packages list.' }]
    },
    conform: {
      phase: 'PRIMARY',
      run: ({ conformDeclarationList }) => conformDeclarationList()
    }
  }
}

const CONFIG_4: RubricItem<PackagesContext> = {
  code: 'CONFIG-4',
  title: 'the declaration lists every vendored folder',
  description:
    'Every folder under `packages/` that ships its own lock tool is a vendored tree and appears in the declaration; repository-only workspaces carry no lock tool and are not listed.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Add each vendored folder to `packages` in `[skills.ki-repo-packages]`, or remove a lock tool from a folder that is not vendored.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ declaration, unlisted }) =>
        declaration !== 'named'
          ? [{ status: 'NOT_APPLICABLE', message: 'The declaration names no packages to compare.' }]
          : unlisted.length
            ? unlisted.map((name) => ({
                status: 'VIOLATION' as const,
                message: `packages/${name}/ ships a lock tool but the declaration does not list it.`,
                subject: '.ki.toml'
              }))
            : [{ status: 'PASS', message: 'The declaration lists every vendored folder.' }]
    }
  }
}

const CONFIG_2: RubricItem<PackagesContext> = {
  code: 'CONFIG-2',
  title: 'the declaration has no unknown keys',
  description: 'Every key in `[skills.ki-repo-packages]` other than `package` and `packages` is unknown and surfaced.',
  sources: [SOURCE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Remove the unknown key; `package` or `packages` is the only setting.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ unknownKeys }) =>
        unknownKeys.length
          ? unknownKeys.map((key) => ({
              status: 'VIOLATION' as const,
              message: `Unknown ki-repo-packages key: ${key}`,
              subject: '.ki.toml'
            }))
          : [{ status: 'PASS', message: 'The declaration has no unknown keys.' }]
    }
  }
}

export const CONFIG: RubricFamily<PackagesContext, PackagesContext> = {
  code: 'CONFIG',
  title: 'Package declaration',
  description: 'The overlay declaration that names the vendored packages.',
  standard: 'standard-package-repositories.md',
  selectContext: (context) => context,
  items: [CONFIG_1, CONFIG_2, CONFIG_3, CONFIG_4]
}
