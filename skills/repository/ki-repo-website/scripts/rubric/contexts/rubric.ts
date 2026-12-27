import type {
  ConformWrite,
  RubricContextOptions,
  RubricPublicationContext,
  RubricSession
} from '../../shared/rubric.ts'
import { createWebsiteSession, type WebsiteContext } from './content.ts'
import { createWebsiteAppSession, type WebsiteAppContext } from './interactive.ts'
import { createWebsiteCoreSession, type WebsiteCoreContext } from './website.ts'

/**
 * One website session: the generator-neutral core, then the content and interactive implementations.
 * Each implementation's evidence is gathered for every repository; the implementation that
 * `[skills.ki-repo-website].implementation` does not select reports its items not applicable.
 */
export type WebsiteRubricContext = {
  readonly rubric: RubricPublicationContext
  readonly core: WebsiteCoreContext
  readonly content: WebsiteContext
  readonly interactive: WebsiteAppContext
}

type Subject<Context> = RubricSession<Context>['subjects'][number]

const once = <Value>(read: () => Value): (() => Value) => {
  let value: { readonly current: Value } | null = null
  return () => {
    value ??= { current: read() }
    return value.current
  }
}

const familySubjects = <Context>(session: RubricSession<Context>, family: string): readonly Subject<Context>[] =>
  session.subjects.filter((subject) => subject.families.includes(family))

export const createWebsiteRubricSession = (options: RubricContextOptions): RubricSession<WebsiteRubricContext> => {
  const core = createWebsiteCoreSession(options)
  const content = createWebsiteSession(options)
  const interactive = createWebsiteAppSession(options)
  const primary = <Context>(session: RubricSession<Context>): (() => Context) => {
    const subject = familySubjects(session, 'RUBRIC')[0]
    if (!subject) throw new Error('website session exposed no primary subject')
    return subject.context
  }
  const corePrimary = primary(core)
  const contentPrimary = primary(content)
  const interactivePrimary = primary(interactive)
  const root = (parts: Partial<Omit<WebsiteRubricContext, 'rubric'>>): WebsiteRubricContext => {
    const coreContext = parts.core ?? corePrimary()
    return {
      rubric: coreContext.rubric,
      core: coreContext,
      content: parts.content ?? contentPrimary(),
      interactive: parts.interactive ?? interactivePrimary()
    }
  }
  return {
    subjects: [
      { families: ['RUBRIC'], context: once(() => root({})) },
      ...familySubjects(core, 'SITE').map((subject) => ({
        ...subject,
        context: once(() => root({ core: subject.context() }))
      })),
      ...familySubjects(content, 'WEB').map((subject) => ({
        ...subject,
        context: once(() => root({ content: subject.context() }))
      })),
      ...familySubjects(interactive, 'APP').map((subject) => ({
        ...subject,
        context: once(() => root({ interactive: subject.context() }))
      }))
    ],
    proposal: () => {
      const writes: ConformWrite[] = [core, content, interactive].flatMap((session) => [...session.proposal().writes])
      return { writes }
    }
  }
}
