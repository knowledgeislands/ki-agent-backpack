import { judgment, type RubricFamily, type RubricItem } from '../../shared/rubric.ts'
import type { EnvironmentContext } from '../contexts/environment.ts'

const ENV_1: RubricItem<EnvironmentContext> = {
  code: 'ENV-1',
  title: "each environment concern reaches its family's lead",
  description:
    "Tools and access, limits, and the state agent hosts leave are each governed through their family's portable lead, never through a runtime reference or runtime skill alone.",
  sources: ['standard-environment.md#41-what-the-guild-covers'],
  judgment: judgment("Does each environment concern the repository governs reach its family's lead?"),
  verdict: 'judgment'
}

const ENV_2: RubricItem<EnvironmentContext> = {
  code: 'ENV-2',
  title: "each runtime reference adds only its host's delta",
  description:
    "A rule that holds for every runtime sits in the family lead's portable text, and each runtime reference, under its Runtime binding heading, holds only what is true of its own agent host; a new agent host gains a runtime reference, never a separate skill.",
  sources: ['standard-environment.md#42-families'],
  judgment: judgment(
    "Does any runtime reference or runtime skill restate a rule its family lead's portable text holds, or does that portable text hold a rule true of only one runtime?"
  ),
  verdict: 'judgment'
}

export const ENV: RubricFamily<EnvironmentContext, EnvironmentContext> = {
  code: 'ENV',
  title: 'Environment families',
  description:
    "Each environment concern reaches its family's lead, and each runtime reference adds only its agent host's delta.",
  standard: 'standard-environment.md',
  selectContext: (context) => context,
  items: [ENV_1, ENV_2]
}
