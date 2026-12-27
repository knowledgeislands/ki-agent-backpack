import type { AuditOutcome, RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { ClaudeContext, ClaudeDefinition } from '../contexts/claude.ts'
import { CLAUDE_KEY, undeclaredRuntime } from '../contexts/runtimes.ts'
import type { SubagentsContext } from '../contexts/session.ts'

const STANDARD = 'standard-runtime-claude.md'
const fields = new Set([
  'name',
  'description',
  'tools',
  'disallowedTools',
  'model',
  'permissionMode',
  'maxTurns',
  'autoCompactWindow',
  'skills',
  'mcpServers',
  'hooks',
  'memory',
  'background',
  'omitClaudeMd',
  'effort',
  'isolation',
  'color',
  'initialPrompt',
  'experimental'
])
// House grammar: lowercase words of letters and digits joined by single hyphens, which also keeps
// within Claude Code's own limits (no leading hyphen, no colon, at most 256 characters).
const validName = (name: unknown): boolean =>
  typeof name === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) && name.length <= 256
const unavailable = (context: ClaudeContext): readonly AuditOutcome[] | null => {
  if (!context.declared) return [undeclaredRuntime('claude-code', CLAUDE_KEY, 'subagents/')]
  if (context.unsafePath)
    return [
      {
        status: 'VIOLATION',
        message: 'The Claude source path is unreadable, non-physical, or a symbolic link.',
        subject: context.unsafePath
      }
    ]
  if (context.rootState === 'absent')
    return [
      {
        status: 'NOT_APPLICABLE',
        message:
          'No candidate Claude source payload exists at subagents/. Publication and activation remain unavailable.',
        subject: 'subagents/'
      }
    ]
  if (context.rootState === 'unsafe')
    return [{ status: 'VIOLATION', message: 'subagents/ is not a physical directory.', subject: 'subagents/' }]
  if (!context.definition)
    return [
      { status: 'NOT_APPLICABLE', message: 'No physical Claude source definition is available.', subject: 'subagents/' }
    ]
  return null
}
const source = (definition: ClaudeDefinition): string => definition.file
const CLAUDE_1: RubricItem<ClaudeContext> = {
  code: 'CLAUDE-1',
  title: 'Markdown and parseable YAML',
  description: 'Each candidate is a physical Markdown file with a parseable mapping frontmatter block.',
  sources: [`${STANDARD}#411-source-format`, 'CC'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Repair the `claude-code` source payload through its owner; do not publish it from this audit.'
    },
    audit: {
      phase: 'INSPECT',
      run: (context) => {
        const blocked = unavailable(context)
        if (blocked) return blocked
        const definition = context.definition as ClaudeDefinition
        return [
          {
            status: definition.raw !== null && definition.parseError === null ? 'PASS' : 'VIOLATION',
            message:
              definition.raw === null
                ? 'No YAML frontmatter block exists at the top of the Markdown source.'
                : definition.parseError
                  ? `YAML frontmatter does not parse: ${definition.parseError}`
                  : 'Markdown and YAML source shape is valid.',
            subject: source(definition)
          }
        ]
      }
    }
  }
}
const CLAUDE_2: RubricItem<ClaudeContext> = {
  code: 'CLAUDE-2',
  title: 'Required `claude-code` fields and name grammar',
  description:
    'The `claude-code` source has string name and description fields; its name uses lowercase letters, digits and hyphens, at most 256 characters.',
  sources: [`${STANDARD}#412-required-fields`, 'CC'],
  mechanical: {
    level: 'FAIL',
    remediation: { class: 'diagnostic', guidance: 'Repair required `claude-code` fields through the payload owner.' },
    audit: {
      phase: 'PRIMARY',
      run: (context) => {
        const blocked = unavailable(context)
        if (blocked || !context.definition || context.definition.parseError)
          return blocked ?? [{ status: 'NOT_APPLICABLE', message: 'Malformed source cannot provide field evidence.' }]
        const definition = context.definition
        const name = definition.keys.get('name')
        const description = definition.keys.get('description')
        const nameValid = validName(name)
        return [
          {
            status: typeof description === 'string' && description.trim() && nameValid ? 'PASS' : 'VIOLATION',
            message:
              typeof description !== 'string' || !description.trim()
                ? 'Claude source requires a non-empty string description.'
                : !nameValid
                  ? 'Claude name must use lowercase letters, digits and hyphens only, at most 256 characters; Claude Code skips a colon, a leading hyphen or a longer name.'
                  : 'Required Claude fields and name grammar are valid.',
            subject: source(definition)
          }
        ]
      }
    }
  }
}
const CLAUDE_3: RubricItem<ClaudeContext> = {
  code: 'CLAUDE-3',
  title: 'Supported `claude-code` field set',
  description: 'The source contains only current `claude-code` subagent fields.',
  sources: [`${STANDARD}#413-supported-fields`, 'CC'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Remove or route an unsupported `claude-code` field through the source-payload owner.'
    },
    audit: {
      phase: 'PRIMARY',
      run: (context) => {
        const blocked = unavailable(context)
        if (blocked || !context.definition || context.definition.parseError)
          return blocked ?? [{ status: 'NOT_APPLICABLE', message: 'Malformed source cannot provide field evidence.' }]
        const unsupported = [...context.definition.keys.keys()].filter((key) => !fields.has(key))
        return [
          {
            status: unsupported.length ? 'VIOLATION' : 'PASS',
            message: unsupported.length
              ? `Unsupported Claude fields: ${unsupported.join(', ')}.`
              : 'All source fields are supported by the current Claude specification.',
            subject: source(context.definition)
          }
        ]
      }
    }
  }
}
const CLAUDE_4: RubricItem<ClaudeContext> = {
  code: 'CLAUDE-4',
  title: 'Native prompt projection present',
  description: 'The Markdown source carries a non-empty body; its semantic quality is owned by the portable parent.',
  sources: [`${STANDARD}#411-source-format`],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Add the approved portable core instructions through the source-payload owner.'
    },
    audit: {
      phase: 'PRIMARY',
      run: (context) => {
        const blocked = unavailable(context)
        if (blocked || !context.definition) return blocked ?? []
        return [
          {
            status: context.definition.body.trim() ? 'PASS' : 'VIOLATION',
            message: context.definition.body.trim()
              ? 'The Markdown source includes a native projection of the instructions.'
              : 'The Markdown source has no instruction body.',
            subject: source(context.definition)
          }
        ]
      }
    }
  }
}
const CLAUDE_5: RubricItem<ClaudeContext> = {
  code: 'CLAUDE-5',
  title: 'Unique source names',
  description: 'Physical `claude-code` source files do not duplicate a declared name.',
  sources: [`${STANDARD}#414-source-discovery-and-host-boundary`],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance: 'Resolve the duplicate with the source-payload owner; a filename is not authority to rename an agent.'
    },
    audit: {
      phase: 'DERIVED',
      run: (context) => {
        const blocked = unavailable(context)
        if (blocked || !context.definition || context.definition.parseError) return blocked ?? []
        const name = context.definition.keys.get('name')
        const duplicates =
          typeof name === 'string'
            ? context.definitions.filter((candidate) => candidate.keys.get('name') === name).length
            : 0
        return [
          {
            status: duplicates > 1 ? 'VIOLATION' : 'PASS',
            message: duplicates > 1 ? `Claude source name "${name}" is duplicated.` : 'Claude source name is unique.',
            subject: source(context.definition)
          }
        ]
      }
    }
  }
}
export const CLAUDE: RubricFamily<SubagentsContext, ClaudeContext> = {
  code: 'CLAUDE',
  title: '`claude-code` runtime binding',
  description:
    'Where the repository declares the `claude-code` runtime, holds its sources or sets `claude_sources`, native Markdown/YAML source shape only; no host publication or activation assurance.',
  standard: STANDARD,
  selectContext: ({ claude }) => claude,
  items: [CLAUDE_1, CLAUDE_2, CLAUDE_3, CLAUDE_4, CLAUDE_5]
}
