/**
 * No history in documents (standard-authoring.md 4.9). Three kinds of hit: `tag` (a decision tag with its option
 * letter, such as `NAME-STAYS a` or `FASTER a`, in any form; a name or a decision with a full date; a decider named),
 * `history` (history wording, or a full date in a change document's body) and `state` (an archive heading in meeting
 * minutes, an awaiting or approved state in a store record). Read: Markdown, and the comments of TOML and YAML, for tags and history alike. Git is
 * the only history. Not read: the exemptions 4.9 lists.
 */

export type ProvenanceKind = 'tag' | 'history' | 'state'
export type ProvenanceTagHit = { path: string; line: number; text: string; kind: ProvenanceKind }

export type ProvenanceOptions = {
  /** Repository-relative globs of material that keeps every event in order, declared in `.ki.toml`. */
  chronology?: readonly string[]
}

const MONTH =
  'January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept|Sep|Oct|Nov|Dec'
/** A full date: `3 December 2026`, `3 Dec. 2026`, `Dec 3, 2026`, `2026-12-03` or `03/12/2026`. */
export const DATE = String.raw`(?:\d{1,2}(?:st|nd|rd|th)? (?:${MONTH})\b\.?,? 20\d\d|(?:${MONTH})\b\.? \d{1,2}(?:st|nd|rd|th)?,? 20\d\d|20\d\d-\d{2}-\d{2}|\d{1,2}/\d{1,2}/20\d\d)`
/**
 * What may follow an option letter that is also an English word (`a`, `I`): the end of the line, closing or joining
 * punctuation, a dash, a slash, or a word that continues an answer. A letter that is no English word needs none.
 */
const AFTER_WORD_LETTER = String.raw`(?=\s*(?:$|[),;:.?!*\]\`"”’/=–—]|\(|-(?:\s|$))|\s+(?:or|and|is|because|on|as|wins|chosen|stands|was|to|in|for|from|with|at|of|by|over|into)\b)`
/**
 * What may follow an option letter after a colon, an equals sign or an arrow: a label's own article ("HNR: a plan", "HNR:
 * a `folder`") is no answer, so a quote or a code mark counts only when it touches the letter.
 */
const AFTER_SEPARATED_LETTER = String.raw`(?=\s*$|\s*[),;:.?!\]/=–—]|[*\`"”’]|\s*\(|\s*-(?:\s|$)|\s+(?:or|and|because|wins|chosen|stands)\b)`
/** An option letter, a to h, standing alone, not the start of a word or a contraction. */
const letter = (after: string): string => String.raw`(?:[b-h](?![\w'’])|[aA](?![\w'’])${after})`
/** What joins a tag to its answer: a space, or a colon, an equals sign or an arrow, after any closing mark. */
const SEPARATOR = String.raw`[*\`_)\]]*\s*(?:[:=→]|-+>|=+>)\s*`
const SPACE = String.raw`[*\`_)\]]*\s+`
/**
 * A decision tag, upper-case words joined by hyphens or a single upper-case word of three or more letters, then the
 * answer's option letter in any form: `TAG a`, `TAG: a`, `TAG (a)`, `TAG a — x`, `TAG a/b`, `TAG a or b`.
 */
export const DECISION_TAG = new RegExp(
  String.raw`\b(?:[A-Z][A-Z0-9]*(?:-[A-Z0-9]+)*-(?!\d+\b)[A-Z0-9]+|[A-Z]{3,}[0-9]*)(?:${SEPARATOR}${letter(AFTER_SEPARATED_LETTER)}|${SPACE}${letter(AFTER_WORD_LETTER)}|[*\`_]*\s+\([a-z]\))`
)
/** Words that make a bracketed capitalised phrase an event, a place in a plan or a day, not a person. */
const NOT_A_PERSON =
  'Tribunal|Court|Council|Commission|Authority|Board|Committee|Agency|Office|Ministry|Department|Company|Ltd|Limited|House|University|Bank|Trust|Chambers|Registry|Police|Solicitors|Partnership|Association|Institute|Society|Union|Workshop|Conference|Meeting|Summit|Forum|Symposium|Webinar|Event|Congress|Expo|Festival|Day|Week|Show|Fair|Hearing|Session|Call|Launch|Deadline|Kickoff|Demo|Review|Milestone|Release|Phase|Sprint|Deliverable|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday'
/**
 * A person's name then a full date in brackets: `(Robin, 13 November 2026)`. An event or an organisation, `(ESA Open
 * Industry Workshop, 6 October 2026)`, is content and not a decider: a phrase with an acronym or an event word is no name.
 */
const DATED_NAME = new RegExp(
  String.raw`\((?![^,()]*\b(?:[A-Z]{2,}|${NOT_A_PERSON})\b)[A-Z][\w'’-]*(?: [A-Z][\w'’-]*)*, (?:on )?${DATE}`
)
/**
 * A heading or an event line that opens with an event word ("## Hearing (Bristol, 12 March 2026)", "- Meeting [Robin, 3 Feb 2026]"):
 * its bracketed place, party and date name the event, not a decider. The line must say no decision verb.
 */
const EVENT_OPENER =
  'Hearing|Meeting|Call|Session|Conference|Workshop|Trial|Mediation|Appointment|Interview|Inquest|Conciliation|Webinar|Summit|Forum|Event|Deadline|Kickoff|Demo|Launch'
const EVENT_LINE = new RegExp(
  String.raw`^\s*(?:#{1,6}\s+|[-*+]\s+|\d+[.)]\s+)?(?:\*\*|__)?(?:[\w'’-]+\s+){0,3}?(?:${EVENT_OPENER})\b[^()\[\]|]{0,40}[(\[]`,
  'i'
)
/** A heading that opens with a decision word and carries a bracketed date, whatever the date: "## Decision (3 Dec 2026): we chose b". */
const DECISION_HEADING = new RegExp(
  String.raw`^\s*#{1,6}\s+(?:Decision|Decided|Agreed|Chosen)\b[^\n]*?[(\[][^()\[\]\n]*(?:20\d\d|\b(?:${MONTH})\b)[^()\[\]\n]*[)\]]`,
  'i'
)
const DECISION_VERB = /\b(?:agree\w*|approv\w*|decid\w*|chose|chosen|answer\w*|signed off)\b/i
/** A decision verb with its full date: "agreed on 3 Dec 2026", "approved 2026-12-03", "signed off (23 Dec 2026". */
const DATED_DECISION = new RegExp(
  String.raw`\b(?:agreed|approv(?:ed|es)|decid(?:ed|es)|chose|chosen|answered|signed off)\b[^.\n|]{0,40}?${DATE}`,
  'gi'
)
/** A decision with its decider named: "decided by Robin". A question word ("Who decides:") names no one. */
const DECIDED_BY =
  /\b(?!(?:Who|Whoever|Whom|Which|What|Not|Never|No)\b)[A-Z][a-z]+ (?:agrees|agreed|approves|approved|decides|decided|chooses|chose|answers|answered)\s*:|\b(?:[Aa]greed|[Aa]pproved|[Dd]ecided|[Cc]hosen|[Aa]nswered|[Ss]igned off) by [A-Z][a-z]+|(?:^|[.!?]\s+)(?:[-*]\s+)?(?!(?:Who|Whoever|Whom|Which|What|It|This|That|These|Those|They|We|He|She|You|I|Both|All|Each|Everyone|Everybody|Nobody|Someone|Anyone|Some|Many|Most|Few|Several|There|Here|Then|If|When|Once|Until|Unless|Not|Never|No)\b)[A-Z][a-z]+ (?:agreed|approved|decided|chose|answered)\s*(?:[.!]|$)/g
/** Words that make a date the day something applies from, "applies from 1 January 2027", not the day it was decided. */
const EFFECTIVE_CUE = /\b(?:applies|applying|apply|effective|takes? effect|in force|valid|starts?|starting|begins?)\b/i
/** A decision stated as a label and its answer: "Agreed: use X", "**Decided:** keep Y". The answer must open with a verb. */
const DECISION_LABEL =
  /(?:^|[.!?]\s+)(?:[-*]\s+)?\**(?:Agreed|Decided|Decision|Chosen)(?:\s*:\**|\*{1,2}\s*:)\s*(?:use|keep|go|adopt|drop|move|make|add|remove|stay|switch|ship|build|defer|skip|merge|split|rename|replace|set|pick|take|run|call|name|follow|hold|leave|put|start|stop|allow|ban)\b/g
/**
 * A named person's account of a decision: "Robin decided to use X", "Robin has decided to", "Robin finally chose to".
 * Pronouns, question words and plural common nouns ("Customers chose to stay") name no one.
 */
const NAME_DECIDED_TO =
  /\b(?!(?:Who|Whoever|Whom|Which|What|It|This|That|These|Those|They|We|He|She|You|I|Both|All|Each|Everyone|Everybody|Nobody|Someone|Anyone|Some|Many|Most|Few|Several|There|Here|Then|If|When|Once|Until|Unless|Not|Never|No|Users?|Authors?|Owners?|Agents?|Teams|Members|Groups|People|Staff)\b)[A-Z][a-z]+(?<!(?:er|or|ant|ent|ist)s) (?:(?:has|have|had|finally|then|also|now|just|later|eventually|ultimately) )*(?:decided|chose|agreed|resolved) (?:to|on|that)\b/g
/**
 * A decision-making body's account of a decision: "Directors decided to adopt B", "the board agreed". Collective
 * decision-makers decide, so they are deciders, unlike the plural nouns the heuristic above spares.
 */
const BODY_DECIDED =
  /\b(?:(?:[Tt]he|[Oo]ur) (?:[Bb]oard|[Cc]ommittee|[Mm]embers)(?: (?:has|have|had|finally|then|also|now|just|later|eventually|ultimately))* (?:decided|chose|agreed|resolved|voted) (?:to|on|that)\b|(?:[Dd]irectors|[Tt]rustees|[Gg]overnors|[Pp]artners|[Oo]wners)(?: (?:has|have|had|finally|then|also|now|just|later|eventually|ultimately))* (?:decided|chose|agreed|resolved)(?: (?:to|on|that)\b|\s*(?:[.!]|$)))/g
/** A first-person account of a decision: "We decided to ship", "we agreed on B". */
const WE_DECIDED = /\b[Ww]e (?:decided|agreed|chose|resolved) (?:to|on|that)\b/g
/** Inline code and double-quoted text. */
const QUOTED = /`[^`]*`|"[^"]*"|“[^”]*”/g
/** What makes a decision still ahead: "if approved by", "once agreed", "to be decided". */
const FORWARD =
  /\b(?:if|when|once|until|unless|before|pending|awaits?|requires?|needs?|will|to be|must|should|shall|can|may|needs? to)\s+(?:\w+\s+){0,3}$/i
/**
 * Open or negated wording ahead of a decision: "not (yet) been approved by", "whether Robin decided to", "has Kim agreed to",
 * "never agreed". The negation must touch the decision words, so "decided not to" and a later "Robin agreed." are still read.
 */
const OPEN_WORDING =
  /\b(?:not|never|neither|nor|whether|yet to|n['’]t)\s+(?:(?:yet|been|be|currently|formally|actually|ever|still)\s+){0,3}$|\b(?:has|have|did|does|do)\s+$/i
/** A clause that itself says the answer is still to come: "a dependency on an answer still to come". */
const STILL_AHEAD =
  /\b(?:still to (?:come|be)|yet to (?:come|be)|not yet|depend(?:s|ent|ency|encies)? on|waiting (?:on|for)|awaiting|blocked on)\b/i
/** An external body's own approval, such as a regulator's or a funder's, which is a fact about the subject. */
const BODY =
  'Authority|Commission|Commissioner|Council|Board|Agency|Office|Ministry|Department|Regulator|Committee|Tribunal|Court|Government|Parliament|Ofcom|Ofsted|FCA|ICO|HMRC'
const DECIDING = 'agreed|approv(?:ed|es|al)|decid(?:ed|es)|chose|chosen|answered|signed off'
const NOT_DECIDING = `(?!(?:${DECIDING}|signed)\\b)`
/** The words of an outside body's or an outside document's own approval, removed from a line before it is read. */
const EXTERNAL = new RegExp(
  [
    String.raw`\b(?:${DECIDING})\s+(?:by|from)\s+(?:the\s+)?(?:${NOT_DECIDING}\w[\w&'’-]*\s+){0,3}(?:${BODY})\b`,
    String.raw`\b(?:by|from)\s+(?:the\s+)?(?:${NOT_DECIDING}\w[\w&'’-]*\s+){0,3}(?:${BODY})\b`,
    String.raw`\b(?:the\s+)?(?:${NOT_DECIDING}[A-Z][\w&'’-]*\s+){0,2}(?:${BODY})\s+(?:has |have |had )?(?:agreed|approv\w*|decid\w*|chose|signed)\b`,
    String.raw`\b(?:outside|external|third-party|supplier|vendor|client|customer|partner|funder|regulator|consortium)\S*\s+(?:\w+\s+){0,2}(?:document|policy|contract|specification|proposal|paper|agreement|statement|standard|licence|plan|report|deliverable|work package)s?(?:['’]s)?\s+(?:\w+\s+){0,2}(?:approval(?: route| status| chain)?|status|approvers?)(?:\s*(?:,|and)\s*(?:approval(?: route| status| chain)?|status|approvers?))*`
  ].join('|'),
  'gi'
)
/**
 * Facts about an outside document or a route, removed from a line before it is read: a status with its issue date ("status
 * Approved, issued 16 October 2026"), a byline ("prepared by X and approved by Y") and an approval route ("checked by X,
 * pre-approved by Y, then to Z"). A decider named on its own, "approved by Y", is still read.
 */
const OUTSIDE_FACT = new RegExp(
  [
    String.raw`\bstatus:?\s+\*{0,2}(?:Approved|Agreed)\*{0,2}\s*,\s*(?:issued|dated|published|released)\s+${DATE}`,
    String.raw`\b(?:prepared|written|authored|drafted|compiled) by\b(?:\[[^\]\n]*\]\([^)\n]*\)|\.(?=\w)|[^.;\n]){0,160}?,?\s+and approved by (?:[A-Z][\w'’-]*)(?: [A-Z][\w'’-]*)*`,
    String.raw`\b(?:checked|reviewed|drafted) by [A-Z][\w'’-]*,\s*(?:pre-)?(?:approved|signed off) by [A-Z][\w'’-]*(?: [A-Z][\w'’-]*)*,?\s+then (?:on )?(?:to|by|goes to|passes to)\b`
  ].join('|'),
  'gi'
)
/** A rule that holds for every case, "each approved by Robin", states how work is approved, not a decision made. */
const STANDING_RULE = /\b(?:each|every)\b((?:\s+\w+){0,3})\s+(?:approved|agreed|signed off) by\b(?=([^.;\n]*))/gi
/** Past tense, or a date or a relative time, makes a "each approved by" clause an account of what happened, not a rule. */
const PAST_OR_DATED = new RegExp(
  String.raw`\b(?:was|were|had|has|have|been|got)\b|${DATE}|\b(?:yesterday|today|tonight|recently|earlier|ago|last (?:week|month|year|night|time)|this (?:morning|week|month)|on (?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday))\b`,
  'i'
)
/** The text of a line without its standing rules, which are present tense with no date or relative time. */
const withoutStandingRules = (line: string): string =>
  line.replace(STANDING_RULE, (whole, between: string, rest: string) =>
    PAST_OR_DATED.test(`${between} ${rest}`) ? whole : ' '
  )
/** A field label that makes everything to the end of its field a dependency still ahead: "**Depends on:** U1; X answered by Robin." */
const DEPENDENCY_LABEL = /^(?:depends on|blocked (?:on|by)|waiting (?:on|for)|awaiting|until then|requires|needs)$/i
/** A reference-list entry, `[B] The Bubo specification, ...`, which cites a source and its own status; a task box `[x]` is not one. */
const CITATION = /^\s*(?:[-*]\s+)?\[(?![xX ]\])[A-Za-z0-9]{1,3}\](?!\()\s+\S/

/** History wording; quoted and inline-code text is not read. */
const HISTORY_WORDS =
  /\b(?:formerly (?:called|named|known|termed|titled)|was renamed|previously (?:called|named|known|was|were|had|used|stated|decided|agreed))\b/i
/** A decision account, case-sensitive: "Option A was chosen", "Robin chose B". Current-state prose ("chosen by the caller") is not read. */
const DECISION_ACCOUNT =
  /\bOption [A-H] (?:chosen|selected|picked|agreed)\s*(?:$|[.,;:)—–]|-(?:\s|$))|\bOption [A-H]\b[^.\n]{0,20}\b(?:was|has been) (?:chosen|selected|picked|taken|agreed)\b|\b[A-Z][a-z]+ chose (?:option )?(?:[B-H]\b|A(?=\s*(?:$|[.,;:)—–-])))/
/**
 * A sentence that opens by setting the document against an earlier state: "Previously the tool…", "This replaces the
 * old flow", "Formerly Foo", "Renamed from Foo", "Superseded by X", "Update 2026-12-03:", "Decision D-12:".
 */
const EARLIER_STATE = new RegExp(
  String.raw`(?:^|[.!?]\s+)(?:[-*]\s+)?(?:Formerly\b|Renamed from\b|Superseded by\b|(?:Update|Updated)\s*[(\[]?\s*${DATE}\s*[)\]]?\s*[:—–-]|Decision\s+[A-Z0-9-]*\d[A-Z0-9-]*\s*[:—–-]|Previously,?\s+(?:the|this|these|it|we|a|an|our|all)\b|This (?:replaces|supersedes)\s*(?:$|[.:;,—–-])|This (?:replaces|supersedes) (?:the |our |an? )?(?:old|earlier|previous|prior|former|original|legacy|existing)\b)`
)
/** A reader-facing idiom, not an account of the document's own history. */
const READER_IDIOM = /\b(?:as|is|was|were) previously stated\b/gi
const ARCHIVE_HEADING = /^#{1,6}\s*(?:agreed|decided|decisions?|outcomes?)\b/i
const RECORD_STATE = /\b(?:awaiting|approved|sign-?off)\b/i
/** "not (yet) approved" says the approval has not happened: an open state, not an account of one. */
const NOT_APPROVED = /\b(?:not|never|n['’]t)\s+(?:(?:yet|been|be|currently)\s+){0,2}(?:approved|signed off)\b/gi
const FRONTMATTER = /^---\n([\s\S]*?)\n---(?:\n|$)/
/** Folders, at any depth, whose Markdown is installed rather than authored. */
const NOT_OPERATIONAL = new Set(['node_modules'])
/**
 * Top-level folders only, as 4.9 names them: the repository's inbound captures (`+/`), source material (`resources/`
 * and `sources/`), the `sources-*` mirrors, the journal zone, and the review, fixture, vendored and knowledge folders.
 * The same names deeper in the tree are authored text, except the review records under `docs/reviews/`. Changelogs are
 * `changelogPath`'s, since their added lines are read for decision codes.
 */
const ROOT_NOT_OPERATIONAL =
  /^(?:\+|resources|sources|journal|sources-[\w-]+|vendor|vendored|fixtures|__fixtures__|testdata|knowledge|reviews|[^/]+\.review)$/

/** Site copy and content describe their subject, an organisation's own past included: history wording is not read there. */
const SUBJECT_MATTER = /^(?:apps\/[^/]+\/)?(?:src\/)?(?:content|public)\//

/** Whether a repository-relative path, or a folder above it, matches one of the declared globs. */
const matchesGlobs = (path: string, globs: readonly string[]): boolean => {
  const parts = path.split('/')
  return globs.some((glob) => {
    const matcher = new Bun.Glob(glob.replace(/\/+$/, ''))
    return parts.some((_, index) => matcher.match(parts.slice(0, index + 1).join('/')))
  })
}

/**
 * Whether a document is authored operational Markdown: any Markdown file except a changelog, a review artefact, a
 * fixture, vendored, knowledge, source or inbound material, a journal note, or a path the repository declares as keeping every event in order.
 */
export const provenanceInScope = (path: string, options: ProvenanceOptions = {}): boolean =>
  /\.(?:md|toml|ya?ml)$/i.test(path) && !changelogPath(path) && !exemptPath(path, options)

/** Whether a path is a changelog: a top-level `changelog/` or `changelogs/` folder, or a file named `CHANGELOG`, `HISTORY` or `RELEASES` at any depth. */
export const changelogPath = (path: string): boolean => {
  const parts = path.split('/')
  if (parts.length > 1 && /^changelogs?$/i.test(parts[0] ?? '')) return true
  const name = parts[parts.length - 1] ?? ''
  return (
    /^(?:CHANGELOG|HISTORY|RELEASES?)(?:\..+)?\.md$/i.test(name) ||
    /^(?:CHANGELOG|HISTORY|RELEASES?)(?:\.txt|\.rst)?$/i.test(name)
  )
}

/**
 * Whether a path sits where 4.9 reads nothing: a top-level review, fixture, vendored, knowledge, source, inbound or journal
 * folder, the review records under `docs/reviews/`, installed `node_modules` at any depth, or a declared chronology path.
 */
export const exemptPath = (path: string, options: ProvenanceOptions = {}): boolean => {
  const folders = path.split('/').slice(0, -1)
  if (folders.length > 0 && ROOT_NOT_OPERATIONAL.test(folders[0] ?? '')) return true
  if (folders[0] === 'docs' && folders[1] === 'reviews') return true
  if (folders.some((part) => NOT_OPERATIONAL.has(part))) return true
  return options.chronology !== undefined && matchesGlobs(path, options.chronology)
}

/** A table row, and the divider under a table's header. */
const TABLE_ROW = /^\s*\|/
const TABLE_DIVIDER = /^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)*\|?\s*$/
/**
 * A header cell that makes a table a layout of options: an Option, Choice or Alternative column, or a cell that is one option letter
 * ("| Option | a | b |").
 */
const OPTION_HEADER = /^(?:options?|choices?|alternatives?|variants?|opt|[a-h])$/i
/** What makes a row of an options table record a choice: a stated confidence, or a chosen, decided or recommended word. */
const TABLE_CHOICE =
  /\((?:very )?(?:high|medium|low)(?: confidence)?\)|\b(?:chosen|selected|picked|decided|agreed|approved|adopted|recommended)\b/i

/** The indexes of the lines that are rows of a table laying out options, found by its header row. */
const optionTableRows = (lines: readonly string[]): ReadonlySet<number> => {
  const rows = new Set<number>()
  for (let start = 0; start < lines.length; start += 1) {
    if (!TABLE_ROW.test(lines[start] ?? '') || (start > 0 && TABLE_ROW.test(lines[start - 1] ?? ''))) continue
    let end = start
    while (end + 1 < lines.length && TABLE_ROW.test(lines[end + 1] ?? '')) end += 1
    if (end === start || !TABLE_DIVIDER.test(lines[start + 1] ?? '')) continue
    const cells = (lines[start] ?? '')
      .trim()
      .replace(/^\||\|$/g, '')
      .split('|')
      .map((cell) => cell.replace(/[*`_]/g, '').trim())
    if (cells.some((cell) => OPTION_HEADER.test(cell)))
      for (let index = start; index <= end; index += 1) rows.add(index)
  }
  return rows
}

/** A Decision Record's file name, `GDR-KI-PRINCIPAL-011-the-capital.md`: the one document whose subject is a decision. */
const DECISION_RECORD = /^[A-Z]DR-[A-Z0-9]+(?:-[A-Z0-9]+)*-(?:\d{3,}|XXX)-[^/]+\.md$/

/**
 * Whether one line of prose carries a decision tag with its option letter, a dated name or a dated decision. In a Decision
 * Record the decision and its ratification, "On 2026-10-18 Robin decided", are the record's own content, so only the tag with
 * its letter and a dated name are read there.
 */
export const provenanceLine = (
  line: string,
  options: { decisionRecord?: boolean; optionTable?: boolean; quote?: boolean } = {}
): boolean => {
  // A trailing HTML comment hides nothing: the line is read without it and with its words left in.
  const bare = line.replace(/^\s*(?:>\s*)+/, '')
  const variants = /<!--/.test(bare) ? [bare.replace(/<!--.*?-->/g, ' '), bare.replace(/<!--|-->/g, ' ')] : [bare]
  return variants.some((text) => {
    // A row of a table that lays out options is content; a row that also says which was chosen is still read.
    const layout = options.optionTable === true && !TABLE_CHOICE.test(text)
    const event = EVENT_LINE.test(text) && !DECISION_VERB.test(text)
    // A quotation of someone else, whose own "agreed" or "decided" is not this document's account.
    const own = options.quote === true ? [] : [DECIDED_BY, NAME_DECIDED_TO, BODY_DECIDED, WE_DECIDED, DECISION_LABEL]
    return (
      (!layout && DECISION_TAG.test(text)) ||
      (!event && DATED_NAME.test(text)) ||
      (!options.decisionRecord && DECISION_HEADING.test(text)) ||
      (!options.decisionRecord &&
        (pastDecision(text, DATED_DECISION) ||
          // Quoted and inline-code text is a mention of the wording, not a use of it.
          own.some((pattern) => pastDecision(text.replace(QUOTED, ''), pattern))))
    )
  })
}

/** Whether a line holds a decision already made by this work: not one still ahead, nor an external body's. */
const pastDecision = (line: string, pattern: RegExp): boolean => {
  // A decision-making body, "the board", decides: its own account is not an outside body's approval.
  const external = (pattern === BODY_DECIDED ? line : line.replace(EXTERNAL, ' ')).replace(OUTSIDE_FACT, ' ')
  const own = withoutStandingRules(external)
  if (pattern === DATED_DECISION && CITATION.test(line)) return false
  return [...own.matchAll(pattern)].some((match) => {
    if (pattern === DATED_DECISION && EFFECTIVE_CUE.test(match[0])) return false
    const before = own.slice(0, match.index)
    const clause = `${before.split(/[.;]/).pop() ?? ''}${own.slice(match.index).split(/[.;]/)[0] ?? ''}`
    const label = [...before.matchAll(/\*\*([^*:]+):\*\*/g)].pop()?.[1]?.trim()
    const field =
      label !== undefined && DEPENDENCY_LABEL.test(label) && !/\.\s/.test(before.slice(before.lastIndexOf(label)))
    return !FORWARD.test(before) && !OPEN_WORDING.test(before) && !STILL_AHEAD.test(clause) && !field
  })
}

/**
 * A line marked `<!-- subject-history -->` is about its subject's own past, such as a community's founding or an old product
 * name. The marker spares naming and earlier-state wording only: a decision account, "previously decided", a log opener
 * ("Update 2026-12-03:", "Decision D-12:", "Superseded by") and "This replaces" stay read, so it cannot hide decision history.
 */
const SUBJECT_MARKER = /<!--\s*subject-history\s*-->/
const DOCUMENT_LOG = new RegExp(
  String.raw`\bpreviously (?:stated|decided|agreed)\b|(?:^|[.!?]\s+)(?:[-*]\s+)?(?:Superseded by\b|(?:Update|Updated)\s*[(\[]?\s*${DATE}|Decision\s+[A-Z0-9-]*\d[A-Z0-9-]*\s*[:—–-])|\bThis (?:replaces|supersedes)\b`,
  'i'
)

/** Whether a line words how a document got to its state; text in backticks or double quotes is not read. */
export const historyLine = (line: string): boolean => {
  const marked = SUBJECT_MARKER.test(line)
  const text = line
    .replace(SUBJECT_MARKER, '')
    .replace(/`[^`]*`|"[^"]*"|“[^”]*”/g, '')
    .replace(READER_IDIOM, '')
  if (marked) return DECISION_ACCOUNT.test(text) || DOCUMENT_LOG.test(text)
  return HISTORY_WORDS.test(text) || DECISION_ACCOUNT.test(text) || EARLIER_STATE.test(text)
}

/** Whether a commit subject carries a decision tag with its option letter. */
export const commitSubjectCarriesTag = (subject: string): boolean => DECISION_TAG.test(subject)

/** The kind of hit one body line is, if any. */
const lineKind = (
  path: string,
  line: string,
  context: { optionTable?: boolean; quote?: boolean } = {}
): ProvenanceKind | undefined => {
  if (provenanceLine(line, { decisionRecord: DECISION_RECORD.test(path.split('/').pop() ?? ''), ...context }))
    return 'tag'
  if (/\.change\.md$/i.test(path) && new RegExp(DATE).test(line)) return 'history'
  if (!SUBJECT_MATTER.test(path) && historyLine(line)) return 'history'
  if (/(?:^|\/)meetings\//.test(path) && ARCHIVE_HEADING.test(line)) return 'state'
  if (/^record\/[^/]+\.md$/.test(path) && RECORD_STATE.test(line.replace(NOT_APPROVED, ' '))) return 'state'
  return undefined
}

/** An attribution line in a blockquote: "> — Robin", "> -- Robin". */
const ATTRIBUTION = /^\s*>\s*(?:—|–|--)\s*\S/
const OPENS_QUOTE = /^["“]/
const CLOSES_QUOTE = /["”]$/

/**
 * The indexes of blockquote lines that clearly quote someone else: a block that carries an attribution line, or whose
 * text opens and closes in quotation marks. An author's own callout blockquote is read like prose.
 */
const quotationLines = (lines: readonly string[]): ReadonlySet<number> => {
  const found = new Set<number>()
  for (let start = 0; start < lines.length; start += 1) {
    if (!/^\s*>/.test(lines[start] ?? '') || (start > 0 && /^\s*>/.test(lines[start - 1] ?? ''))) continue
    let end = start
    while (end + 1 < lines.length && /^\s*>/.test(lines[end + 1] ?? '')) end += 1
    const block = lines.slice(start, end + 1)
    const text = block
      .filter((line) => !ATTRIBUTION.test(line))
      .map((line) => line.replace(/^\s*>\s?/, '').trim())
      .join(' ')
      .trim()
    if (block.some((line) => ATTRIBUTION.test(line)) || (OPENS_QUOTE.test(text) && CLOSES_QUOTE.test(text)))
      for (let index = start; index <= end; index += 1) found.add(index)
  }
  return found
}

/** Each line of an authored operational document that carries a provenance hit, outside fenced blocks. */
export const provenanceTagHits = (
  path: string,
  content: string,
  options: ProvenanceOptions = {}
): readonly ProvenanceTagHit[] => {
  if (!provenanceInScope(path, options)) return []
  const hits: ProvenanceTagHit[] = []
  if (!/\.md$/i.test(path)) {
    for (const [index, line] of content.split('\n').entries()) {
      const comment = /(?:^|\s)#\s.*$/.exec(line)?.[0]
      if (!comment) continue
      const kind: ProvenanceKind | undefined = provenanceLine(comment)
        ? 'tag'
        : historyLine(comment)
          ? 'history'
          : undefined
      if (kind) hits.push({ path, line: index + 1, text: line.trim(), kind })
    }
    return hits
  }
  const frontmatter = FRONTMATTER.exec(content)
  const skip = frontmatter ? frontmatter[0].split('\n').length - 1 : 0
  let fence = ''
  let fenceFrom = 0
  const lines = content.split('\n')
  const tables = optionTableRows(lines)
  const quotes = quotationLines(lines)
  const read = (index: number, line: string): void => {
    const kind = lineKind(path, line, { optionTable: tables.has(index), quote: quotes.has(index) })
    if (kind) hits.push({ path, line: index + 1, text: line.trim(), kind })
  }
  for (const [index, line] of lines.entries()) {
    if (index < skip) {
      if (DECISION_TAG.test(line)) hits.push({ path, line: index + 1, text: line.trim(), kind: 'tag' })
      continue
    }
    const marker = /^\s*(`{3,}|~{3,})(.*)$/.exec(line)
    if (marker) {
      const run = marker[1] ?? ''
      if (!fence) {
        fence = run
        fenceFrom = index + 1
        continue
      }
      // A closing fence uses the opener's character, at least as many times, and carries no info string.
      if (run[0] === fence[0] && run.length >= fence.length && (marker[2] ?? '').trim() === '') {
        fence = ''
        continue
      }
    }
    if (fence) continue
    read(index, line)
  }
  // An unclosed fence hides nothing: its lines are read as prose.
  if (fence) for (let index = fenceFrom; index < lines.length; index++) read(index, lines[index] ?? '')
  return hits
}
