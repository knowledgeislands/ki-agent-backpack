import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { AuthoringRubricContext } from '../contexts/authoring.ts'

const CURRENT: RubricItem<AuthoringRubricContext> = {
  code: 'DLV-current',
  title: 'delivered documents state only the current understanding',
  description:
    'A delivered document carries no process text, such as generated-from footers or build stamps, and no narrative of how a point was decided or changed.',
  sources: ['standard-delivered-documents.md#41-current-understanding-only'],
  judgment: {
    scope: 'Externally facing documents an agent or its runs produce; internal and historic records are excluded.',
    prompt:
      'Does the document state only what is now understood, with no process text and no account of how a point was decided or changed?',
    outcomes: ['conforming', 'revision required', 'not applicable'],
    guidance:
      'Remove process text and history; state each point as it now stands and leave its history to the working records and Git.'
  },
  verdict: 'judgment'
}

const SOURCES: RubricItem<AuthoringRubricContext> = {
  code: 'DLV-sources',
  title: 'delivered documents draw only on the latest documents',
  description:
    'Nothing in a delivered document refers to or draws on an archived or superseded document; the latest documents decide where things stand, and a change is flagged to the owner rather than left in the document.',
  sources: ['standard-delivered-documents.md#42-archived-and-superseded-documents'],
  judgment: {
    scope: 'The content of a delivered document and the documents it was drawn from.',
    prompt:
      'Does the document draw only on the latest documents, with no reference to or placeholder from an archived or superseded one, and were any changes flagged to the owner instead of written in?',
    outcomes: ['conforming', 'revision required', 'evidence unavailable', 'not applicable'],
    guidance:
      'Remove anything taken from an archived or superseded document, restate the point from the latest documents, and raise any change or gap with the owner.'
  },
  verdict: 'judgment'
}

const AUTHORSHIP: RubricItem<AuthoringRubricContext> = {
  code: 'DLV-authorship',
  title: 'delivered documents carry only people’s comments and name no tool',
  description:
    'No agent comments remain; no agent, model or tool is named in body, headers, footers, comments, tracked-change authors or properties; the author is the owning organisation.',
  sources: ['standard-delivered-documents.md#43-comments-and-authorship'],
  judgment: {
    scope: 'The body, comments, tracked changes and properties of a delivered document.',
    prompt:
      'Are the only comments those written by people, is no agent, model or tool named anywhere, and is the author the owning organisation?',
    outcomes: ['conforming', 'revision required', 'not applicable'],
    guidance:
      'Delete agent comments, rename tracked-change authors and properties to the owning organisation, and move any required production attribution to the supporting record.'
  },
  verdict: 'judgment'
}

const PLAIN: RubricItem<AuthoringRubricContext> = {
  code: 'DLV-plain',
  title: 'documents a person reads are in plain English',
  description:
    'Everything a bot writes that a person reads is in plain English and makes sense without knowing the bots’ system: no invented terms, tags, decision labels, change or step numbers or bot shorthand (a field’s own correct terms of art, whether legal, medical, financial or technical, stay in the word the rule, form or authority uses and are explained in plain words, never swapped for an everyday word), and each record or form named by its title with its full code in brackets after it, never by the code alone or a shortened one; outside references named by plain title first with the formal reference in brackets after it, and explained in plain words on first use; plain wording as accurate and as careful in tone as the original, never padded or softened, and any rewrite (legal text above all) reviewed point by point against the original; a filed court document keeps the court’s form with a short companion note.',
  sources: ['standard-authoring.md#47-plain-english-for-readers', 'standard-delivered-documents.md#45-plain-english'],
  judgment: {
    scope: 'Documents an agent or its runs write for a person to read, and those going out.',
    prompt:
      'Does the document make sense to a reader who does not know the bots’ system, with no invented terms, tags or numbers, is each record or form named by its title with its full code in brackets after it, never by the code alone or a shortened one, is every correct term of art kept and explained rather than swapped for an everyday word, is every outside reference named by plain title with the formal reference in brackets after it and explained in plain words, and is the plain wording as accurate and careful as the original, with a rewrite checked point by point against it so every point is covered?',
    outcomes: ['conforming', 'revision required', 'not applicable'],
    guidance:
      'Replace system language with plain words, name each record by its title with its full code in brackets after it, keep each correct term of art and explain it in plain words (a reviewer fails a correct term swapped for an everyday word), put any link on the plain words, name each outside reference by plain title with its formal reference in brackets after it and explain it, keep plain wording as accurate and as careful in tone as the original (never padded or softened) and review any rewrite, legal text above all, point by point against the original, and give a filed court document a short companion note.'
  },
  verdict: 'judgment'
}

const TITLES: RubricItem<AuthoringRubricContext> = {
  code: 'DLV-titles',
  title: 'titles and headings are names, never explainers',
  description:
    'Every title, heading, menu item, page, section, group, button and label a person reads names its subject with a noun or noun phrase, as the Wayfinder’s menu does (Inbox, Outbox, Escalations), and never explains or argues: “Contact”, not “Why contact should continue”; a name for what a group holds, not “Needs your attention”. An absolute rule (NOUN-TITLES a) that applies everywhere, above all in court documents and statements, change documents, reports, chats and apps; the explaining goes in the text beneath.',
  sources: ['standard-authoring.md#47-plain-english-for-readers', 'standard-delivered-documents.md#45-plain-english'],
  judgment: {
    scope:
      'Every title, heading, menu item, page, section, group, button and label in a document, chat or app a person reads.',
    prompt:
      'Does every title, heading, menu item, page, section, group, button and label name its subject with a noun or noun phrase, with none that explains, argues, asks or instructs, and does the explaining sit in the text beneath?',
    outcomes: ['conforming', 'revision required', 'not applicable'],
    guidance:
      'Rename each explainer title with a noun or noun phrase naming its subject (“Contact”, not “Why contact should continue”; a name for what a group holds, not “Needs your attention”) and move the explaining into the text beneath it.'
  },
  verdict: 'judgment'
}

const CHECK: RubricItem<AuthoringRubricContext> = {
  code: 'DLV-check',
  title: 'document briefs carry the rules and results are checked',
  description:
    'Every brief that produces a document carries these rules, and the producer checks the result, properties and comments included, before passing it on.',
  sources: ['standard-delivered-documents.md#44-briefs-and-the-check'],
  judgment: {
    scope: 'Run briefs that produce delivered documents, and the evidence of the check before delivery.',
    prompt: 'Did the brief carry these rules, and was the result checked against them before it was passed on?',
    outcomes: ['conforming', 'check required', 'evidence unavailable', 'not applicable'],
    guidance: 'Add the rules to the brief and check the result before delivery; record a missing check as unknown.'
  },
  verdict: 'judgment'
}

export const DELIVERED: RubricFamily<AuthoringRubricContext, AuthoringRubricContext> = {
  code: 'DLV',
  title: 'Delivered documents',
  description: 'Judgment for externally facing documents an agent produces, not internal or historic records.',
  standard: 'standard-delivered-documents.md',
  selectContext: (context) => context,
  items: [CURRENT, SOURCES, AUTHORSHIP, PLAIN, TITLES, CHECK]
}
