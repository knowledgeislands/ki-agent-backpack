import { createRubricPublicationFamily } from '../../shared/rubric.ts'
import type { WebsiteRubricContext } from '../contexts/rubric.ts'

export const RUBRIC = createRubricPublicationFamily<WebsiteRubricContext>(
  ({ rubric }) => rubric,
  '../../../keystone/ki-skills/references/standard-rubric-authoring.md',
  ['../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication']
)
