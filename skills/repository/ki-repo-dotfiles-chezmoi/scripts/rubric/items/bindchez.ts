import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { ChezmoiRubricContext } from '../contexts/chezmoi.ts'
import type { RenderContext } from '../contexts/render.ts'

const STANDARD = ['standard-chezmoi-mcp-rendering.md'] as const

const UNDECLARED = {
  status: 'NOT_APPLICABLE',
  message: 'ki-repo-dotfiles-chezmoi is not applicable, so its MCP render path is not checked.'
} as const
const NOT_RENDERING = {
  status: 'NOT_APPLICABLE',
  message:
    'The repository renders no MCP servers through chezmoi: it holds neither MCP render data nor the render partial.'
} as const

const BINDCHEZ_1: RubricItem<RenderContext> = {
  code: 'BINDCHEZ-1',
  title: 'Chezmoi source repository is inspectable',
  description:
    'The explicitly targeted chezmoi source repository is a physical directory that can supply render evidence.',
  sources: STANDARD,
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Select a safe chezmoi source repository or remove unsafe evidence before re-running the audit.'
    },
    audit: {
      phase: 'PREPARE',
      run: ({ repository, repositoryState, applicable, unsafePaths }) => {
        if (!applicable) return [UNDECLARED]
        if (repositoryState === 'absent')
          return [
            {
              status: 'VIOLATION',
              message: 'The targeted chezmoi source repository does not exist.',
              subject: repository
            }
          ]
        if (repositoryState === 'unsafe')
          return [
            {
              status: 'VIOLATION',
              message: 'The targeted chezmoi source repository is not a physical directory.',
              subject: repository
            }
          ]
        return unsafePaths.length
          ? unsafePaths.map((path) => ({
              status: 'VIOLATION' as const,
              message: 'Symlinked or non-regular render evidence is not inspected.',
              subject: path
            }))
          : [{ status: 'PASS', message: 'The chezmoi source repository is safely inspectable.', subject: repository }]
      }
    }
  }
}

const BINDCHEZ_2: RubricItem<RenderContext> = {
  code: 'BINDCHEZ-2',
  title: 'Render state is distinct from source structure',
  description: 'Structure evidence does not claim a rendered target, applied state, activation, or runtime health.',
  sources: STANDARD,
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Use authorised, secret-safe renderer evidence for render parity; configuration structure alone cannot prove it.'
    },
    audit: {
      phase: 'DERIVED',
      run: ({ applicable }) => [
        applicable
          ? {
              status: 'INFO',
              message:
                'Source structure is present or absent independently; render, apply, activation, and runtime health remain unavailable without authorised evidence.'
            }
          : UNDECLARED
      ]
    }
  }
}

const BINDCHEZ_3: RubricItem<RenderContext> = {
  code: 'BINDCHEZ-3',
  title: 'MCP source data is present',
  description:
    'The chezmoi repository carries MCP source data through either supported, explicitly chosen render pattern.',
  sources: STANDARD,
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Add or correct the explicitly chosen MCP data pattern through the repository owner.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ repositoryState, applicable, inUse, data }) => {
        if (!applicable) return [UNDECLARED]
        if (repositoryState !== 'physical')
          return [{ status: 'NOT_APPLICABLE', message: 'The chezmoi source repository is not safely inspectable.' }]
        if (!inUse) return [NOT_RENDERING]
        if (!data.length)
          return [
            {
              status: 'VIOLATION',
              message: 'No MCP source data was found in either supported render pattern.'
            }
          ]
        return data.map((entry) =>
          entry.source.kind === 'valid'
            ? {
                status: 'PASS' as const,
                message: `MCP source data uses the ${entry.pattern} pattern and has a valid canonical schema.`,
                subject: entry.path
              }
            : {
                status: 'VIOLATION' as const,
                message: `MCP source data uses the ${entry.pattern} pattern but is malformed or unsafe.`,
                subject: entry.path
              }
        )
      }
    }
  }
}

const BINDCHEZ_4: RubricItem<RenderContext> = {
  code: 'BINDCHEZ-4',
  title: 'Render template is present',
  description: 'An mcp-servers-json render template partial exists in the chezmoi source repository.',
  sources: STANDARD,
  mechanical: {
    level: 'WARN',
    remediation: { class: 'diagnostic', guidance: 'Add or correct the render partial through the repository owner.' },
    audit: {
      phase: 'INSPECT',
      run: ({ repositoryState, applicable, inUse, templates }) => {
        if (!applicable) return [UNDECLARED]
        if (repositoryState !== 'physical')
          return [{ status: 'NOT_APPLICABLE', message: 'The chezmoi source repository is not safely inspectable.' }]
        if (!inUse) return [NOT_RENDERING]
        return templates.length
          ? templates.map((path) => ({
              status: 'PASS' as const,
              message: 'The render template is present.',
              subject: path
            }))
          : [{ status: 'VIOLATION', message: 'No mcp-servers-json render template was found.' }]
      }
    }
  }
}

const BINDCHEZ_5: RubricItem<RenderContext> = {
  code: 'BINDCHEZ-5',
  title: 'Render template is wired',
  description: 'At least one surface target template references the mcp-servers-json partial.',
  sources: STANDARD,
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: 'Wire the render partial into an intended surface target through the repository owner.'
    },
    audit: {
      phase: 'DERIVED',
      run: ({ repositoryState, applicable, inUse, wiredTargets }) => {
        if (!applicable) return [UNDECLARED]
        if (repositoryState !== 'physical')
          return [{ status: 'NOT_APPLICABLE', message: 'The chezmoi source repository is not safely inspectable.' }]
        if (!inUse) return [NOT_RENDERING]
        return wiredTargets.length
          ? wiredTargets.map((path) => ({
              status: 'PASS' as const,
              message: 'A surface target references the render template.',
              subject: path
            }))
          : [{ status: 'VIOLATION', message: 'No surface target template references mcp-servers-json.' }]
      }
    }
  }
}

const BINDCHEZ_6: RubricItem<RenderContext> = {
  code: 'BINDCHEZ-6',
  title: 'Render parity',
  description: 'A previewed chezmoi apply reproduces the surfaces that ki-env-binding audits.',
  sources: STANDARD,
  judgment: {
    scope: 'The reviewed chezmoi preview and the intended renderer-neutral surface state.',
    prompt: 'Does a reviewed chezmoi diff reproduce exactly the intended renderer-neutral surface state?',
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance:
      'Revise the source data or templates through the responsible owner, record a named gap, or record an explicit justified exclusion.'
  },
  verdict: 'judgment'
}

const BINDCHEZ_7: RubricItem<RenderContext> = {
  code: 'BINDCHEZ-7',
  title: 'Contract coherence',
  description: 'The render standard, structured rubric, provenance, and sibling ownership boundaries remain coherent.',
  sources: STANDARD,
  judgment: {
    scope: 'The render standard, structured rubric, source list, and sibling composition instructions.',
    prompt:
      'Do the standard, rubric, sources, and composition instructions describe the same render contract without duplicating sibling policy?',
    outcomes: ['conforming', 'gap', 'exclusion'],
    guidance:
      'Reconcile the authoritative documents with their owners, record a named gap, or record an explicit justified exclusion.'
  },
  verdict: 'judgment'
}

export const BINDCHEZ: RubricFamily<ChezmoiRubricContext, RenderContext> = {
  code: 'BINDCHEZ',
  title: 'Chezmoi binding render path',
  description:
    'The renderer-specific delta connecting MCP source data, a chezmoi partial, and rendered surface targets.',
  standard: 'standard-chezmoi-mcp-rendering.md',
  selectContext: (context) => context.render,
  items: [BINDCHEZ_1, BINDCHEZ_2, BINDCHEZ_3, BINDCHEZ_4, BINDCHEZ_5, BINDCHEZ_6, BINDCHEZ_7]
}
