import type { AuditOutcome, RubricFamily } from '../../shared/rubric.ts'
import { judgment } from '../../shared/rubric.ts'
import { LEGACY_REGISTER_PATH, type PortableContext, REGISTER_PATH } from '../contexts/portable.ts'

const SOURCE = 'standard-portable-subagents.md#45-register-and-install'

export const REGISTER: RubricFamily<PortableContext, PortableContext> = {
  code: 'REGISTER',
  title: 'Role register',
  description: 'Every role source is registered, so the install run picks every one up.',
  standard: 'standard-portable-subagents.md',
  selectContext: (context) => context,
  items: [
    {
      code: 'REGISTER-1',
      title: 'Every role source is registered',
      description:
        "subagents/_index.md, the folder's own page, links every role source under subagents/, each source declares a name, and every link resolves to a source; a folder page, _index.md or README.md, is never a role source. A subagents/README.md register is read while no _index.md stands and warned on until it is renamed to subagents/_index.md, and one left beside _index.md is warned on.",
      sources: [SOURCE],
      mechanical: {
        level: 'WARN',
        remediation: {
          class: 'diagnostic',
          guidance:
            'Rename a subagents/README.md register to subagents/_index.md, add a link to each unregistered role source in it, give each source a frontmatter name, and remove or correct each link that resolves to no source.'
        },
        audit: {
          phase: 'INSPECT',
          run: (context) => {
            const register = context.register()
            if (!register.present)
              return [{ status: 'NOT_APPLICABLE', message: 'The repository has no subagents/ role sources.' }]
            if (!register.registerExists)
              return [
                {
                  status: 'VIOLATION',
                  message: `subagents/ has no register: add ${REGISTER_PATH} linking every role source.`,
                  subject: REGISTER_PATH
                }
              ]
            const outcomes: AuditOutcome[] = []
            const registerPath = register.registerPath ?? REGISTER_PATH
            if (register.legacyRegister)
              outcomes.push({
                status: 'VIOLATION',
                message:
                  registerPath === LEGACY_REGISTER_PATH
                    ? `The register is ${LEGACY_REGISTER_PATH}, read until it is renamed: rename it to ${REGISTER_PATH}, the folder's own page.`
                    : `${LEGACY_REGISTER_PATH} stands beside the register, ${REGISTER_PATH}, and is not read: fold it into ${REGISTER_PATH} and remove it.`,
                subject: LEGACY_REGISTER_PATH
              })
            const registered = new Set(register.registered)
            const sourcePaths = new Set(register.sources.map((source) => source.path))
            for (const source of register.sources) {
              if (source.name === null)
                outcomes.push({
                  status: 'VIOLATION',
                  message: `The role source declares no frontmatter name.`,
                  subject: source.path
                })
              if (!registered.has(source.path))
                outcomes.push({
                  status: 'VIOLATION',
                  message: `The role source is not registered: ${registerPath} does not link it.`,
                  subject: source.path
                })
            }
            for (const path of register.registered)
              if (!sourcePaths.has(path))
                outcomes.push({
                  status: 'VIOLATION',
                  message: `The register links ${path}, which is not a role source.`,
                  subject: registerPath
                })
            return outcomes.length
              ? outcomes
              : [
                  {
                    status: 'PASS',
                    message: `All ${register.sources.length} role sources are registered.`,
                    subject: registerPath
                  }
                ]
          }
        }
      },
      judgment: judgment(
        'The register gives each role its lane, so the install run and a reader can tell the roles apart without opening each source.'
      )
    }
  ]
}
