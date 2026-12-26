import type { AuditOutcome, RubricFamily, RubricItem, RubricOutcomes } from '../../shared/rubric.ts'
import { AUTOMATIC_REMEDIATION, judgment } from '../../shared/rubric.ts'
import { type KiShapeRubricContext, type KiSkillsRubricContext, selectKiSkillsContext } from '../contexts/contexts.ts'
import { findDependencyCycle } from '../contexts/dependencies.ts'

const KINDS: ReadonlySet<string> = new Set(['governance', 'process', 'knowledge'])
const CLOSED_REFERENCE =
  /^(?:exemplars|rubric|sources|standard-[a-z0-9]+(?:-[a-z0-9]+)*|mode-[a-z0-9]+|migration-[a-z0-9]+(?:-[a-z0-9]+)*|[a-z0-9]+(?:-[a-z0-9]+)*-proposal)\.md$/
/** A dated report is not a reference kind: its conclusions belong in the standard it supports, as current state. */
const DATED_REPORT = /^report-[0-9]{8}-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/
const GRAPH_ROOT = '_graph.md'
const CARD_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\.[a-z0-9]+(?:-[a-z0-9]+)*)*\.md$/

/** A card of a graph held in `knowledge/`, at any depth: named `<id>.md` with its front-matter `id` equal to that name. */
const isGraphCard = (path: string, ids: Readonly<Record<string, string>>): boolean => {
  const name = path.slice(path.lastIndexOf('/') + 1)
  return CARD_FILE.test(name) && ids[path] === name.slice(0, -'.md'.length)
}

const UNIVERSAL_MODES = ['AUDIT', 'CONFORM', 'EDUCATE', 'REFRESH'] as const
const REQUIRED_GOVERNANCE_VERBS = [...UNIVERSAL_MODES, 'HELP'] as const

const KI_SHAPE_1: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-1',
  title: 'standard skills resolve base bindings at runtime',
  description: 'A **standard** KI skill resolves base bindings at runtime and hard-codes **no single base**.',
  sources: ['ki-agent-backpack README', '`ki-repo-kb`'],
  judgment: judgment('Does this standard skill resolve base bindings at runtime without hard-coding one base?'),
  verdict: 'judgment'
}

const KI_SHAPE_2: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-2',
  title: 'skills compose or optionally augment rather than extend',
  description:
    '**Composition and optional augmentation are the only dependent inter-skill relationships — the base-coupled extension pattern is retired.** Formal composition means selecting one skill necessarily selects and runs another governance capability before adding its delta; declare it in `ki-depends-on:`. An optional augmentation is declared in `ki-optional-depends-on:` and applies only when the named capability is active in the same scope; it never makes that capability mandatory or claims composition. List order is not semantic. Separately coverage-detected standards are audited alongside, off-ramps are routing, and `ki-shared-dependencies:` is packaging — none is composition. What a base needs differently is **declared, not forked**: data in the repo\'s own `.ki.toml` table (read validate-down), prose in its `CLAUDE.md` — never a `<base>-kb`-style skill that takes the shared modes by name. _Delegation between two standards (kb → streams) is composition at sub-scope and is declared by the delegating parent._ The linter flags **endorsement of the retired pattern** (telling a base to ship/"prefer" an extension skill, or that a skill "delegates the modes back" / "extends this one") as a mechanical heuristic; the **[J]** gate is that every claimed composition has the matching dependency edge and no adjacent relationship is mislabeled as composition.',
  sources: ['ki-agent-backpack README', '`ki-engineering`'],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Replace the retired extension claim with the actual relationship: required composition, optional augmentation, routing, shared packaging, or repository-local configuration.'
    },
    heuristic: true,
    audit: {
      phase: 'INSPECT',
      run: ({ skill }) => {
        if (!skill)
          return [{ status: 'NOT_APPLICABLE', message: 'skill evidence is unavailable for composition inspection' }]
        const violations = skill.retiredExtensionFiles.map((file) => ({
          status: 'VIOLATION' as const,
          message:
            'endorses the retired base-coupled extension pattern (ship/"prefer" an extension skill, "delegates the modes back", "extends this one") — relationships are composition only; declare base differences in .ki.toml / CLAUDE.md, per KI-SHAPE-2',
          subject: file
        }))
        const [first, ...rest] = violations
        return first ? [first, ...rest] : [{ status: 'PASS', message: 'skills compose rather than extend' }]
      }
    }
  },
  judgment: judgment(
    'Does every claimed composition have a required dependency edge, every optional augmentation the correct optional edge, and coverage-detected standards, off-ramps, and shared-module packaging remain distinct?'
  )
}

const KI_SHAPE_3: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-3',
  title: 'the skill declares its kind',
  description:
    'Every KI skill declares its **kind** in exact frontmatter as `ki-kind: governance`, `ki-kind: process` or `ki-kind: knowledge`; a directory and prose never establish kind (ADR-KI-HARNESS-SKILLS-005). A **governance skill** holds a house standard and exposes the four universal acting modes plus the required HELP entry point (KI-SHAPE-5, KI-SHAPE-11). A **process skill** drives an action or lifecycle rather than holding a standard: it is lightweight, may bundle a helper `scripts/` and a `references/` procedure, and is exempt from universal governance modes — its mode count follows its own lifecycle and it exposes HELP only optionally. A **knowledge skill** only equips a session with a body of knowledge, held as a knowledge graph in its `knowledge/`: it audits and conforms nothing, publishes no rubric, and its modes are EDUCATE and REFRESH with HELP. Every kind uses the closed Knowledge Islands reference vocabulary (KI-SHAPE-6) and is dual-invocable (`/<name>` and model-triggered).',
  sources: ['ki-agent-backpack README', 'ADR-KI-HARNESS-SKILLS-005'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Decide whether the skill holds a governance standard, drives a process lifecycle or only holds a body of knowledge, then declare exactly ki-kind: governance, process or knowledge.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ skill }) => {
        if (!skill?.knowledgeIslandsSkill)
          return [{ status: 'NOT_APPLICABLE', message: 'the target is not a Knowledge Islands skill' }]
        if (!skill.kiKindPresent)
          return [
            {
              status: 'VIOLATION',
              message: 'missing required `ki-kind: governance | process | knowledge` frontmatter metadata'
            }
          ]
        if (!KINDS.has(skill.kiKind))
          return [{ status: 'VIOLATION', message: '`ki-kind:` must be exactly `governance`, `process` or `knowledge`' }]
        return [{ status: 'PASS', message: 'the skill declares an explicit governance, process or knowledge kind' }]
      }
    }
  },
  judgment: judgment('Does the explicit kind accurately match the skill’s concern and operating contract?')
}

const KI_SHAPE_4: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-4',
  title: 'a skill validates only its own configuration table',
  description:
    "A skill that reads the shared `.ki.toml` consumes and **validates only its own `[<skill>]` table** — warns on a key it doesn't recognise, advises dropping one that merely restates a default — and never inspects another skill's table. Validate down, ignore across.",
  sources: ['contract defined by `ki-repo`'],
  judgment: judgment('Does this skill validate only its own configuration table and ignore unrelated tables?'),
  verdict: 'judgment'
}

const KI_SHAPE_5: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-5',
  title: 'governance skills expose universal modes',
  description:
    "A **governance skill** (one that holds a standard) exposes the universal modes **AUDIT** + **CONFORM** + **EDUCATE** + **REFRESH**. AUDIT and CONFORM run through the skill's hosted rubric; EDUCATE teaches or creates the governed artifact from that standard; REFRESH re-anchors the standard to its sources. Further modes (`OPTIMISE` to push a compliant artifact from the floor toward excellent, and operational modes like kb's note-ops) are skill-specific. Modes are named, not lettered, and ordered alphabetically in the body and `argument-hint`.",
  sources: ['ki-agent-backpack README'],
  judgment: judgment('Does this governance skill expose the universal modes with appropriate additional modes only?'),
  verdict: 'mechanical-unbuilt'
}

const KI_SHAPE_6: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-6',
  title: 'Knowledge Islands skills use the closed reference vocabulary',
  description:
    "_Closed reference vocabulary — Knowledge Islands skills only._ Every top-level Markdown reference is `standard-<topic>.md`, generated `rubric.md`, `sources.md`, optional `exemplars.md`, one-mode-only `mode-<verb>.md`, a `migration-<topic>.md` overlay holding the transition a standard leaves out, or a `<topic>-proposal.md` awaiting decision; a skill includes only the classes it needs. Normative formats, process doctrine, and shared mode contracts are standards, following the `ki-authoring` standard format; `sources.md` follows its sources format. A skill that holds a knowledge graph keeps it in `knowledge/` at the skill's top level, never in `references/`: the graph's root definition `knowledge/_graph.md` and its cards, each named `<id>.md` with its front-matter `id` equal to that name, in a folder for each subgraph or flat where the graph has none, under the `ki-knowledge-graph` standard; `knowledge/` holds nothing else, and a knowledge skill always holds a graph. A dated `report-<YYYYMMDD>-<topic>.md` is not a reference kind and is warned on: its conclusions go into the standard it supports, as current state, and the file is deleted. Combined mode names, the plural `standards-<topic>.md`, bare `standards.md`, `<topic>-standards.md`, nested references, and ad hoc guide, format, or contract filenames are retired. Templates and reusable output material live in `assets/`. A skill tracking a moving external spec keeps a current-state `## Last review` block in `sources.md`. Skills outside the Knowledge Islands set are exempt.",
  sources: ['ki-agent-backpack README'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Classify each nonstandard reference by reader need, rename or relocate it into the closed vocabulary or assets/, fold a dated report into the standard it supports and delete it, move each graph card into knowledge/ named from its front-matter id, and repair every affected link.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ skill }) => {
        if (!skill?.knowledgeIslandsSkill)
          return [{ status: 'NOT_APPLICABLE', message: 'the target is not a Knowledge Islands skill' }]
        const graph = skill.knowledgePaths.includes(GRAPH_ROOT)
        const violations: AuditOutcome[] = skill.referencePaths
          .filter((path) => path.endsWith('.md') && !CLOSED_REFERENCE.test(path))
          .map(
            (path): AuditOutcome =>
              DATED_REPORT.test(path)
                ? {
                    status: 'VIOLATION',
                    level: 'WARN',
                    message:
                      'a dated report is not a reference kind: fold its conclusions into the standard it supports, as current state, and delete it',
                    subject: `references/${path}`
                  }
                : {
                    status: 'VIOLATION',
                    message:
                      path === GRAPH_ROOT || CARD_FILE.test(path)
                        ? 'reference is outside the closed Knowledge Islands filename vocabulary; a graph card or `_graph.md` belongs in `knowledge/`'
                        : 'reference is outside the closed Knowledge Islands filename vocabulary',
                    subject: `references/${path}`
                  }
          )
        for (const path of skill.knowledgePaths) {
          if (path === GRAPH_ROOT || !path.endsWith('.md') || isGraphCard(path, skill.knowledgeIds)) continue
          violations.push({
            status: 'VIOLATION',
            message: '`knowledge/` holds only the graph: `_graph.md` at its root and cards named by their ids',
            subject: `knowledge/${path}`
          })
        }
        if (skill.knowledgePaths.length > 0 && !graph)
          violations.push({
            status: 'VIOLATION',
            message: '`knowledge/` holds a knowledge graph, opened by `knowledge/_graph.md`'
          })
        else if (skill.kiKind === 'knowledge' && !graph)
          violations.push({
            status: 'VIOLATION',
            message: 'a knowledge skill holds its knowledge graph in `knowledge/`, opened by `knowledge/_graph.md`'
          })
        const [first, ...rest] = violations
        return first
          ? [first, ...rest]
          : [{ status: 'PASS', message: 'reference files use the closed Knowledge Islands vocabulary' }]
      }
    }
  },
  judgment: judgment(
    'Does each retained reference class serve a distinct reader need, with templates and executable helpers elsewhere, does each standard and sources file follow its `ki-authoring` format standard, and does a graph in `knowledge/` have a folder for each subgraph its root definition declares, or sit flat where it declares none?'
  )
}

const KI_SHAPE_7: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-7',
  title: 'behaviour-changing skills define and check their anchor',
  description:
    '_A behaviour-changing skill defines its gate — and checks the anchor._ A skill that changes a **default behaviour** — installs a gate, a standing "always do X before Y" rule, or a routing intercept — cannot rely on its own `description` to fire it, because skills load **on demand** and the triggering request often won\'t mention the skill (e.g. "edit this note" never says "proposal"). Such a skill must **anchor the behaviour in always-loaded context** (the base/repo `CLAUDE.md` / `AGENTS.md`, or a companion skill that _does_ reliably load handing off to it), **and its rubric must verify the anchor is present** so it can\'t be silently lost. The hosted audit surfaces candidates mechanically (strong gate phrasing in the body or a reference file — body + references scanned as one unit, since mode-routing lifts procedures out of the body — without an anchor its rubric reads); the **[J]** call is whether the skill genuinely changes a default and so _needs_ a gate. Realised as `ki-repo-kb`\'s **ENACT-1** (the Enactment gate) and `ki-repo-kb`\'s **MEM-2** (the memory cascade); `ki-repo`\'s `.ki.toml` marker is the same pattern (anchor + checked).',
  sources: ['standard-knowledge-islands.md §4.2', 'standard-rubric-authoring.md#410-context-and-evidence'],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Confirm that the skill changes default behaviour, then choose an appropriate always-loaded anchor and add rubric evidence that verifies that specific anchor.'
    },
    heuristic: true,
    audit: {
      phase: 'INSPECT',
      run: ({ skill }) => {
        if (!skill)
          return [{ status: 'NOT_APPLICABLE', message: 'skill evidence is unavailable for anchor inspection' }]
        if (!skill.strongGate)
          return [{ status: 'NOT_APPLICABLE', message: 'the skill does not appear to change default behaviour' }]
        return skill.anchorMentioned && skill.rubricReadsAnchor
          ? [{ status: 'PASS', message: 'the behaviour-changing skill defines and checks its anchor' }]
          : [
              {
                status: 'VIOLATION',
                message:
                  'reads as behaviour-changing (a gate / standing rule) but does not evidence an always-on anchor verified by its rubric — anchor it in CLAUDE.md/AGENTS.md and check the anchor, per KI-SHAPE-7'
              }
            ]
      }
    }
  },
  judgment: judgment(
    'Does a behaviour-changing skill have an appropriate always-loaded anchor that its rubric verifies?'
  )
}

const KI_SHAPE_9: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-9',
  title: 'mechanical work belongs in the structured rubric',
  description:
    '_Mechanical work belongs in the structured rubric, not in tokens._ A criterion a script can decide deterministically — no judgment, no AI benefit — is tagged **[M]** and implemented in `scripts/rubric/items/`; a **[J]** tag is earned by the judgment a criterion genuinely needs, never by "no implementation written yet". The reader\'s context is spent only on the **[J]** items, so a mechanical criterion left to prose, or a **[J]** the rubric already decides, is drift — it **moves into the structured rubric and flips to [M]**. The linter surfaces the mechanical heuristic — a rubric carrying **[M]** criteria but shipping no structured rubric (nor a documented toolchain delegation to a skill-scoped audit) — as a WARN; the **[J]** gate is whether each remaining **[J]** genuinely needs a reader rather than a script.',
  sources: ['[Rubric authoring](standard-rubric-authoring.md)'],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Implement each genuinely deterministic criterion in the structured rubric, or document the actual skill-scoped toolchain owner; retain judgment only where review is necessary.'
    },
    heuristic: true,
    audit: {
      phase: 'INSPECT',
      run: ({ skill }) => {
        if (!skill || skill.mechanicalRubricCount === 0)
          return [{ status: 'NOT_APPLICABLE', message: 'the skill declares no mechanical rubric criteria' }]
        return skill.hasMechanicalImplementation || skill.documentsMechanicalDelegation
          ? [{ status: 'PASS', message: 'mechanical work belongs in the structured rubric' }]
          : [
              {
                status: 'VIOLATION',
                message: `rubric tags ${skill.mechanicalRubricCount} criteria [M] but the skill ships no structured rubric (nor a documented toolchain delegation) — mechanical work belongs in the structured rubric, not in tokens, per KI-SHAPE-9`
              }
            ]
      }
    }
  },
  judgment: judgment('Do remaining judgment criteria genuinely require review rather than deterministic checking?')
}

const KI_SHAPE_10: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-10',
  title: 'skills do not assume private user configuration',
  description:
    "_A skill must not assume personal runtime configuration._ A Knowledge Islands skill is installed by any contributor, not only its author. It must not assume the user has any particular private configuration or imported topic files — plan-mode gates, house style rules, footnote conventions, workflow preferences. Any behaviour a skill requires beyond what the open spec guarantees must be **anchored in always-loaded repo context** (`CLAUDE.md`, `AGENTS.md`, or a KI-SHAPE-7-style companion hook) — not in the author's private config. Where a skill cross-checks a convention that _might_ live in personal config, it must degrade gracefully rather than silently rely on that content being present.",
  sources: ['standard-knowledge-islands.md §4.2'],
  judgment: judgment('Does the skill avoid assuming private personal configuration?'),
  verdict: 'judgment'
}

const KI_SHAPE_11: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-11',
  title: 'governance skills expose the HELP entry point',
  description:
    "_Exposes the required non-acting HELP entry point._ Every governance skill's `argument-hint` lists a `help` verb, so the no-mode default and the `help` / `-h` / `?` pure-explain form are discoverable (ADR-KI-HARNESS-SKILLS-001). A skill derives its help from its own frontmatter and operating-mode prose; it carries no generated wrapper or separate HELP payload. The linter verifies the `help` token; the prose HELP semantics are KI-INVOKE-1 **[J]**.",
  sources: ['ADR-KI-HARNESS-SKILLS-001'],
  mechanical: {
    level: 'FAIL',
    remediation: AUTOMATIC_REMEDIATION,
    audit: {
      phase: 'INSPECT',
      run: ({ skill }) => {
        if (!skill || skill.argumentHint === undefined)
          return [
            { status: 'NOT_APPLICABLE', message: '`argument-hint` is unavailable for HELP-entry-point inspection' }
          ]
        return skill.hintVerbs.includes('HELP')
          ? [{ status: 'PASS', message: 'governance skills expose the HELP entry point' }]
          : [
              {
                status: 'VIOLATION',
                message: '`argument-hint` does not expose the required `help` entry point (ADR-KI-HARNESS-SKILLS-001)'
              }
            ]
      }
    },
    conform: {
      phase: 'NORMALISE',
      run: ({ skill, addArgumentHintVerbs }) => {
        if (skill?.governanceSkill && skill.argumentHint && !skill.hintVerbs.includes('HELP'))
          addArgumentHintVerbs?.(['help'])
      }
    }
  }
}

const auditKiShape12 = ({ skill }: KiShapeRubricContext): RubricOutcomes<AuditOutcome> => {
  if (!skill?.governanceSkill) return [{ status: 'NOT_APPLICABLE', message: 'the target is not a governance skill' }]
  const violations: AuditOutcome[] = []
  const missing = REQUIRED_GOVERNANCE_VERBS.filter((verb) => !skill.hintVerbs.includes(verb))
  if (missing.length > 0)
    violations.push({
      status: 'VIOLATION',
      message: `\`argument-hint\` is missing the required verb(s) ${missing.map((verb) => verb.toLowerCase()).join(', ')} — a governance skill exposes the four acting modes AUDIT, CONFORM, EDUCATE, and REFRESH plus the HELP entry point (ADR-KI-HARNESS-SKILLS-001)`
    })
  const [first, ...rest] = violations
  return first
    ? [first, ...rest]
    : [{ status: 'PASS', message: 'governance mode vocabulary is canonical and complete' }]
}

const KI_SHAPE_12: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-12',
  title: 'governance mode vocabulary is canonical and complete',
  description:
    '_Mode vocabulary is canonical and complete._ A governance skill exposes the four acting modes **AUDIT**, **CONFORM**, **EDUCATE**, and **REFRESH**, plus the non-acting **HELP** entry point, all spelled exactly so — a governance skill missing any required verb from its `argument-hint` (EDUCATE is the common gap) **WARNs**; `NEW`, `OPTIMISE`, and operational verbs are additive, never substitutes for a universal mode (a collection skill exposes both EDUCATE and NEW). The current source-entrypoint migration invariant is validated by KI-SHAPE-15; direct delivery resolves registered operations from the verified collection. Process skills are exempt throughout.',
  sources: ['ADR-KI-HARNESS-SKILLS-001', 'ADR-KI-HARNESS-SKILLS-005', 'ADR-KI-HARNESS-007'],
  mechanical: {
    level: 'WARN',
    remediation: AUTOMATIC_REMEDIATION,
    audit: { phase: 'INSPECT', run: auditKiShape12 },
    conform: {
      phase: 'PRIMARY',
      run: ({ skill, addArgumentHintVerbs }) => {
        if (!skill?.governanceSkill || !skill.argumentHint || !addArgumentHintVerbs) return
        const missing = REQUIRED_GOVERNANCE_VERBS.filter((verb) => !skill.hintVerbs.includes(verb))
        if (missing.length > 0) addArgumentHintVerbs(missing.map((verb) => verb.toLowerCase()))
      }
    }
  }
}

const KI_SHAPE_13: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-13',
  title: 'mode headings have a canonical structure',
  description:
    '_Mode-heading structure._ A governance skill presents its modes under a **single `## Operating modes` H2** (the home for the shared no-mode/HELP intro), with each mode as a **`### Mode <NAME>` H3** or — for router skills with many operational verbs — a **`| Mode | … |` dispatch table** inside that section. The linter WARNs on a flat `## Mode X` H2, a bare `### X` heading missing the `Mode` prefix, and any `argument-hint` verb absent from the Operating-modes body (hint ⊆ body). Process skills are exempt.',
  sources: ['ADR-KI-HARNESS-SKILLS-001'],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Restructure the authored mode prose under one Operating modes section and reconcile argument-hint with the modes that remain, preserving each procedure’s meaning.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ skill }) => {
        if (!skill?.governanceSkill)
          return [{ status: 'NOT_APPLICABLE', message: 'the target is not a governance skill' }]
        const violations: AuditOutcome[] = []
        if (skill.operatingModesSection === null)
          violations.push({
            status: 'VIOLATION',
            message: 'no `## Operating modes` H2 — modes live under a single wrapper H2 (ADR-KI-HARNESS-SKILLS-001)'
          })
        for (const heading of skill.flatModeHeadings)
          violations.push({
            status: 'VIOLATION',
            message: `flat \`## Mode ${heading}\` H2 — demote to \`### Mode ${heading}\` inside the \`## Operating modes\` wrapper`
          })
        for (const heading of skill.bareModeHeadings)
          violations.push({
            status: 'VIOLATION',
            message: `bare \`### ${heading}\` inside \`## Operating modes\` — mode headings carry the \`Mode \` prefix`
          })
        if (skill.operatingModesSection !== null)
          for (const verb of skill.hintVerbs) {
            if (skill.bodyModes.has(verb)) continue
            if (verb === 'HELP' && /\bhelp\b/i.test(skill.operatingModesIntro)) continue
            violations.push({
              status: 'VIOLATION',
              message: `\`argument-hint\` verb \`${verb.toLowerCase()}\` has no mode in the \`## Operating modes\` section (hint ⊆ body)`
            })
          }
        const [first, ...rest] = violations
        return first ? [first, ...rest] : [{ status: 'PASS', message: 'mode headings have a canonical structure' }]
      }
    }
  }
}

const KI_SHAPE_14: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-14',
  title: 'REFRESH states its ownership precondition',
  description:
    "_REFRESH states its ownership precondition._ REFRESH's write target is normally the skill's own canonical files under `skills/<name>/` in `ki-agent-backpack` — or in a compatible source backpack that declares `ki-repo-backpack` and its canonical repository identity. A governance skill's `### Mode REFRESH` section (or, per REF-5, its `references/mode-refresh.md`) must name that exact source owner as the only place it writes, and instruct the agent to stop and redirect when invoked from an installed copy (to the backpack, or — for a pattern recurring across bases — to `ki-repo-kb`'s IMPROVE mode). The one committed repository-local source at `.agents/skills/ki-self/` instead names that local source and stops to promote reusable rules to their shared owner. Missing either half **WARNs**. Process skills (KI-SHAPE-3) are exempt; a skill with no REFRESH section at all is already caught by KI-SHAPE-12.",
  sources: ['ADR-KI-HARNESS-SKILLS-001', 'ADR-KI-HARNESS-SKILLS-005'],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Author the REFRESH ownership precondition for the actual source location, including the correct stop-and-redirect or promotion boundary.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ skill }) => {
        if (!skill?.governanceSkill || !skill.refreshText)
          return [{ status: 'NOT_APPLICABLE', message: 'the target has no governance REFRESH procedure to inspect' }]
        const owner = skill.sourceBackpackName ?? 'ki-agent-backpack'
        const ownerPattern = new RegExp(
          `(?:^|[^a-z0-9-])${owner.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^a-z0-9-])`,
          'i'
        )
        const namesOwner = skill.localGovernanceSource
          ? /\.agents\/skills\/ki-self/.test(skill.refreshText)
          : ownerPattern.test(skill.refreshText)
        const stopsAndRedirects = skill.localGovernanceSource
          ? /\bstop(s)?\b[\s\S]{0,160}\bpromot\w*/i.test(skill.refreshText)
          : /\bstop(s)?\b[\s\S]{0,160}\b(redirect|names?|route)/i.test(skill.refreshText)
        return namesOwner && stopsAndRedirects
          ? [
              {
                status: 'PASS',
                message: skill.localGovernanceSource
                  ? 'REFRESH states the repository-local ownership precondition'
                  : `REFRESH states its ${owner} ownership precondition`
              }
            ]
          : [
              {
                status: 'VIOLATION',
                message: skill.localGovernanceSource
                  ? 'REFRESH section does not state the repository-local ownership precondition — it should name `.agents/skills/ki-self/` and instruct stopping to promote reusable rules to their shared owner'
                  : `REFRESH section does not state the ${owner} ownership precondition — it should name \`${owner}\` as the only place it writes and instruct stopping/redirecting when invoked from an installed copy`
              }
            ]
      }
    }
  }
}

const auditKiShape15 = ({ skill }: KiShapeRubricContext): RubricOutcomes<AuditOutcome> => {
  if (!skill?.governanceSkill)
    return [{ status: 'NOT_APPLICABLE', message: 'the target is not a direct governance capability' }]
  const violations: AuditOutcome[] = []
  if (!skill.rubricCatalogue)
    violations.push({
      status: 'VIOLATION',
      message: '`scripts/rubric/items/index.ts` catalogue is required for direct governance operations'
    })
  for (const script of ['govern.ts', 'educate.ts', 'audit.ts', 'conform.ts'])
    if (skill.scriptNames.includes(script))
      violations.push({
        status: 'VIOLATION',
        message: `\`scripts/${script}\` is retired — expose the catalogue only through \`scripts/rubric/items/index.ts\``
      })
  const [first, ...rest] = violations
  return first
    ? [first, ...rest]
    : [{ status: 'PASS', message: 'governance skills expose no legacy runner entrypoints' }]
}

const KI_SHAPE_15: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-15',
  title: 'governance skills expose no legacy runner entrypoints',
  description:
    '_Direct governance operation shape._ A governance skill exposes its rubric catalogue from `scripts/rubric/items/index.ts`; `ki` resolves and hosts that catalogue from a verified installed backpack or the exact explicitly declared repository-local `.agents/skills/ki-self/` source. `scripts/govern.ts`, `scripts/educate.ts`, `scripts/audit.ts`, and `scripts/conform.ts` are retired, with no compatibility runner or fallback. Process skills are exempt.',
  sources: ['standard-knowledge-islands.md §4.2', 'ADR-KI-HARNESS-007'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Migrate any still-required behaviour to its catalogue, context, host, or EDUCATE owner before removing the retired governance runner entrypoint.'
    },
    audit: { phase: 'INSPECT', run: auditKiShape15 }
  }
}

const KI_SHAPE_16: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-16',
  title: 'target files have declared ownership',
  description:
    "_Declared file ownership, three tiers._ A skill whose rubric reads or changes a house-standard file in the **target repository's** working tree declares that relationship in frontmatter, alongside `ki-depends-on:`, under one of three keys: `ki-requires:` (must exist, doesn't create/control it — any number of skills may share a `ki-requires:` filename), `ki-contributes:` (writes/expects only its own section of a shared file — any number of skills may share a `ki-contributes:` filename, e.g. `.ki.toml`, `package.json`), or `ki-owns:` (sole author of the whole file — **exclusive**, at most one skill per filename). The older bare `requires:`, `contributes:` and `owns:` are read under these names while the skills are swept, as SKILL-FMT-3 warns. The mechanical heuristic verifies that declared filenames occur in the skill's production implementation and that no filename is owned by more than one skill. Judgment confirms that every session proposal and governed read has the appropriate declaration.",
  sources: ['KI'],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Trace the skill’s real target-file reads and writes, choose ki-requires, ki-contributes, or ki-owns accordingly, and resolve exclusive ownership collisions with the affected skills.'
    },
    heuristic: true,
    audit: {
      phase: 'INSPECT',
      run: ({ skill, ownershipCollisions }) => {
        if (!skill && ownershipCollisions.length === 0)
          return [{ status: 'NOT_APPLICABLE', message: 'skill and ownership-collision evidence are unavailable' }]
        const violations: AuditOutcome[] = []
        if (skill) {
          if (skill.implementationSource !== null)
            for (const file of [...skill.owns, ...skill.contributes, ...skill.requires])
              if (!skill.implementationSource.includes(file))
                violations.push({
                  status: 'VIOLATION',
                  message: `declares \`${file}\` (ki-owns/ki-contributes/ki-requires) but its production implementation does not reference it`
                })
        }
        for (const collision of ownershipCollisions)
          violations.push({
            status: 'VIOLATION',
            message: `\`ki-owns: ${collision.file}\` is declared by ${[...collision.skills].sort().join(', ')} — ki-owns: is exclusive; split into a single owner plus ki-contributes:/ki-requires: on the rest`
          })
        const sorted = violations.sort((left, right) => left.message.localeCompare(right.message))
        const [first, ...rest] = sorted
        return first ? [first, ...rest] : [{ status: 'PASS', message: 'target files have declared ownership' }]
      }
    }
  },
  judgment: judgment(
    'Do all governed target-file reads and session proposals carry the appropriate ownership declaration?'
  )
}

const KI_SHAPE_17: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-17',
  title: 'dependencies are declared explicitly',
  description:
    "_Explicit dependency declaration._ Every skill declares `ki-depends-on:` as a single-line flow list. `ki-depends-on: []` is the required explicit form when a skill has no governance dependencies. The listed capability names and a governed repository's matching `.ki.toml` tables are validated by the dependency graph and bootstrap; the skill checker enforces the local declaration shape.",
  sources: ['ADR-KI-HARNESS-SKILLS-005'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Determine the skill’s genuine governance prerequisites and author ki-depends-on as a single-line flow list, using [] only when none are required.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ skill }) => {
        if (!skill)
          return [{ status: 'NOT_APPLICABLE', message: 'skill evidence is unavailable for dependency inspection' }]
        if (!skill.dependsOnPresent)
          return [
            {
              status: 'VIOLATION',
              message:
                'frontmatter carries no `ki-depends-on:` declaration — declare `ki-depends-on: []` when the skill has no governance dependencies'
            }
          ]
        return /^\[[^\]]*\]$/.test(skill.dependsOn)
          ? [{ status: 'PASS', message: 'dependencies are declared explicitly' }]
          : [
              {
                status: 'VIOLATION',
                message: `\`ki-depends-on:\` must be a single-line flow list (got \`${skill.dependsOn}\`)`
              }
            ]
      }
    }
  }
}

const KI_SHAPE_18: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-18',
  title: 'runtime compatibility is explicit and bounded',
  description:
    'A vendor-bound skill declares `ki-supported-runtimes:` as a non-empty, duplicate-free flow list of recognised repository runtime identifiers and also declares `ki-runtime-binding: true`; an absent list means the skill is portable across supported runtimes.',
  sources: ['standard-knowledge-islands.md §4.2'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Decide whether the skill is portable or vendor-bound; for a binding, declare the recognised runtime list and ki-runtime-binding: true without duplicates.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ skill }) => {
        if (!skill)
          return [{ status: 'NOT_APPLICABLE', message: 'skill evidence is unavailable for runtime inspection' }]
        if (!skill.supportedRuntimesPresent)
          return [{ status: 'PASS', message: 'the skill declares no runtime compatibility restriction' }]
        if (!/^\[[^\]]+\]$/.test(skill.supportedRuntimes))
          return [
            {
              status: 'VIOLATION',
              message: '`ki-supported-runtimes:` must be a non-empty single-line flow list'
            }
          ]
        const runtimes = skill.supportedRuntimes
          .slice(1, -1)
          .split(',')
          .map((runtime) => runtime.trim())
          .filter(Boolean)
        if (new Set(runtimes).size !== runtimes.length)
          return [{ status: 'VIOLATION', message: '`ki-supported-runtimes:` must not repeat a runtime' }]
        const retired = runtimes.filter((runtime) => runtime === 'codex')
        if (retired.length > 0)
          return [
            {
              status: 'VIOLATION',
              message: `\`ki-supported-runtimes:\` names retired runtime(s): ${retired.join(', ')}; use chatgpt-codex`
            }
          ]
        const recognised = new Set(['claude-code', 'chatgpt-codex'])
        const unknown = runtimes.filter((runtime) => !recognised.has(runtime))
        if (unknown.length > 0)
          return [
            {
              status: 'VIOLATION',
              message: `\`ki-supported-runtimes:\` names unknown runtime(s): ${unknown.join(', ')}`
            }
          ]
        if (!skill.runtimeBinding)
          return [
            {
              status: 'VIOLATION',
              message: 'a runtime-restricted skill must also declare `ki-runtime-binding: true`'
            }
          ]
        return [{ status: 'PASS', message: 'runtime compatibility is explicit and bounded' }]
      }
    }
  }
}

const APPLICABILITY = new Set(['baseline', 'detected', 'declaration-only', 'invocation-only'])
const BASELINE_SKILLS = new Set(['ki-repo', 'ki-authoring', 'ki-keystone'])

const flowList = (value: string): string[] | null => {
  if (!/^\[[^\]]*]$/.test(value)) return null
  const entries = value
    .slice(1, -1)
    .split(',')
    .map((entry) => entry.trim().replace(/^(?:"([\s\S]*)"|'([\s\S]*)')$/, '$1$2'))
    .filter(Boolean)
  return entries
}

const KI_SHAPE_19: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-19',
  title: 'repository applicability is explicit',
  description:
    'Every canonical Knowledge Islands skill declares one orthogonal `ki-applicability: baseline | detected | declaration-only | invocation-only`. Only `ki-repo`, `ki-authoring` and `ki-keystone` are baseline; every process and knowledge skill is invocation-only; governance skills are detected or declaration-only. `ki-repo` alone declares a non-empty, duplicate-free `ki-detects:` flow list.',
  sources: ['ADR-KI-HARNESS-SKILLS-013', 'standard-knowledge-islands.md §4.2'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Classify the skill against the approved applicability vocabulary; keep detector ownership solely on ki-repo and reconcile its registry through ki-repo-backpack.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ skill }) => {
        if (!skill?.knowledgeIslandsSkill)
          return [{ status: 'NOT_APPLICABLE', message: 'the target is not a Knowledge Islands skill' }]

        const violations: AuditOutcome[] = []
        if (!skill.applicabilityPresent)
          violations.push({ status: 'VIOLATION', message: 'missing required `ki-applicability:` metadata' })
        else if (!APPLICABILITY.has(skill.applicability))
          violations.push({
            status: 'VIOLATION',
            message: '`ki-applicability:` must be exactly baseline, detected, declaration-only, or invocation-only'
          })

        const baseline = BASELINE_SKILLS.has(skill.name)
        if (baseline && skill.applicability !== 'baseline')
          violations.push({
            status: 'VIOLATION',
            message: `${skill.name} must declare \`ki-applicability: baseline\``
          })
        if (!baseline && skill.applicability === 'baseline')
          violations.push({
            status: 'VIOLATION',
            message: 'baseline applicability is reserved for ki-repo, ki-authoring and ki-keystone'
          })
        if (skill.kiKind === 'process' && skill.applicability !== 'invocation-only')
          violations.push({
            status: 'VIOLATION',
            message: 'every process skill must declare `ki-applicability: invocation-only`'
          })
        if (skill.kiKind === 'governance' && skill.applicability === 'invocation-only')
          violations.push({
            status: 'VIOLATION',
            message: 'a governance skill cannot declare invocation-only applicability'
          })
        if (skill.kiKind === 'knowledge' && skill.applicability !== 'invocation-only')
          violations.push({
            status: 'VIOLATION',
            message: 'every knowledge skill must declare `ki-applicability: invocation-only`'
          })

        if (skill.name === 'ki-repo') {
          if (!skill.detectsPresent)
            violations.push({ status: 'VIOLATION', message: 'ki-repo must declare `ki-detects:`' })
          else {
            const detects = flowList(skill.detects)
            if (!detects || detects.length === 0)
              violations.push({
                status: 'VIOLATION',
                message: '`ki-detects:` must be a non-empty single-line flow list'
              })
            else if (new Set(detects).size !== detects.length)
              violations.push({ status: 'VIOLATION', message: '`ki-detects:` must not repeat a skill' })
          }
        } else if (skill.detectsPresent)
          violations.push({
            status: 'VIOLATION',
            message: '`ki-detects:` is reserved for the sole detector owner ki-repo'
          })

        const [first, ...rest] = violations
        return first
          ? [first, ...rest]
          : [{ status: 'PASS', message: 'repository applicability is explicit and locally consistent' }]
      }
    }
  }
}

const KI_SHAPE_20: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-20',
  title: 'dependency declarations resolve and are acyclic',
  description:
    'Every name in `ki-depends-on:` and `ki-optional-depends-on:` is a sibling skill of the same collection, is not the skill itself, and appears in only one of the two lists; `ki-optional-depends-on:`, when present, is a single-line flow list. No skill lies on a cycle over the union of hard and optional edges, because the edges define a prerequisite partial order. The declared edge set is the source of the published skill graph, so a stale or dangling declaration misdraws the graph.',
  sources: ['ADR-KI-HARNESS-SKILLS-005', 'standard-knowledge-islands.md §4.2'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Correct the declaration to the sibling skill’s current name, move an optional augmentation out of ki-depends-on, or break the cycle by making one direction routing instead of composition.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ skill }) => {
        if (!skill)
          return [{ status: 'NOT_APPLICABLE', message: 'skill evidence is unavailable for dependency resolution' }]
        const findings: AuditOutcome[] = []
        if (skill.optionalDependsOnPresent && flowList(skill.optionalDependsOn) === null)
          findings.push({
            status: 'VIOLATION',
            message: `\`ki-optional-depends-on:\` must be a single-line flow list (got \`${skill.optionalDependsOn}\`)`
          })
        const hard = flowList(skill.dependsOn) ?? []
        const optional = flowList(skill.optionalDependsOn) ?? []
        for (const name of [...hard, ...optional])
          if (name === skill.name)
            findings.push({ status: 'VIOLATION', message: `\`${name}\` declares itself as a dependency` })
        for (const name of hard)
          if (optional.includes(name))
            findings.push({
              status: 'VIOLATION',
              message: `\`${name}\` appears in both ki-depends-on and ki-optional-depends-on — a dependency is either composition or optional augmentation`
            })
        if (findings.length > 0) return findings
        if (skill.dependencyGraph === undefined)
          return [
            {
              status: 'NOT_APPLICABLE',
              message:
                'sibling skill evidence is unavailable, so dependency names resolve only through the host dependency graph'
            }
          ]
        const siblings = new Set(skill.dependencyGraph.map((node) => node.name))
        for (const [field, names] of [
          ['ki-depends-on', hard],
          ['ki-optional-depends-on', optional]
        ] as const)
          for (const name of names)
            if (!siblings.has(name))
              findings.push({
                status: 'VIOLATION',
                message: `${field} names \`${name}\`, which is not a skill in this collection`
              })
        if (findings.length > 0) return findings
        const cycle = findDependencyCycle(skill.dependencyGraph, skill.name)
        if (cycle)
          return [
            {
              status: 'VIOLATION',
              message: `dependency declarations form a cycle: ${cycle.map((name) => `\`${name}\``).join(' → ')}`
            }
          ]
        return [{ status: 'PASS', message: 'dependency declarations resolve to sibling skills and are acyclic' }]
      }
    }
  }
}

const KI_SHAPE_21: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-21',
  title: 'body references to sibling skills are declared or routed',
  description:
    'Every backticked `ki-*` skill name in the `SKILL.md` body resolves to a skill in the same collection, the skill itself, or the source backpack, so a rename leaves no dangling reference. A mention preceded by a reliance cue — "composes", "follow", "per", "apply", "according to", "defined by", "as defined in", "consult" — expresses reliance on that skill’s standard and must be declared in `ki-depends-on:` or `ki-optional-depends-on:`. Other mentions are routing or off-ramps and need no declaration.',
  sources: ['ADR-KI-HARNESS-SKILLS-005', 'standard-knowledge-islands.md §4.2'],
  mechanical: {
    level: 'WARN',
    heuristic: true,
    remediation: {
      class: 'diagnostic',
      guidance:
        'Rename the reference to the sibling skill’s current name, declare the reliance in ki-depends-on or ki-optional-depends-on, or reword a routing mention so it no longer reads as reliance.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ skill }) => {
        if (!skill)
          return [{ status: 'NOT_APPLICABLE', message: 'skill evidence is unavailable for body reference inspection' }]
        if (skill.dependencyGraph === undefined)
          return [
            { status: 'NOT_APPLICABLE', message: 'sibling skill evidence is unavailable for body reference inspection' }
          ]
        const siblings = new Set(skill.dependencyGraph.map((node) => node.name))
        const declared = new Set([...(flowList(skill.dependsOn) ?? []), ...(flowList(skill.optionalDependsOn) ?? [])])
        const findings: AuditOutcome[] = []
        const reported = new Set<string>()
        for (const mention of skill.skillMentions) {
          if (mention.name === skill.name || mention.name === skill.sourceBackpackName) continue
          if (!siblings.has(mention.name)) {
            if (reported.has(`missing:${mention.name}`)) continue
            reported.add(`missing:${mention.name}`)
            findings.push({
              status: 'VIOLATION',
              message: `line ${mention.line} references \`${mention.name}\`, which is not a skill in this collection`
            })
            continue
          }
          if (mention.reliance && !declared.has(mention.name)) {
            if (reported.has(`undeclared:${mention.name}`)) continue
            reported.add(`undeclared:${mention.name}`)
            findings.push({
              status: 'VIOLATION',
              message: `line ${mention.line} relies on \`${mention.name}\` without declaring it in ki-depends-on or ki-optional-depends-on`
            })
          }
        }
        return findings.length > 0
          ? findings
          : [{ status: 'PASS', message: 'body references to sibling skills resolve and reliance is declared' }]
      }
    }
  },
  judgment: judgment(
    'Does each undeclared body mention of a sibling skill route the reader elsewhere, or does the skill actually apply that sibling’s standard and need a declaration?'
  )
}

const GUILD_NAME = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/

const KI_SHAPE_22: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-22',
  title: 'guild membership is declared',
  description:
    'Every canonical Knowledge Islands skill declares the guild it belongs to, `ki-guild: <guild>`, a kebab-case guild name; the folder it sits in is storage and never declares membership. A lead skill also declares the guild it leads, `ki-leads: <guild>`, and is itself a member of Keystone, `ki-guild: keystone`; only `ki-keystone` leads Keystone. A repository-local `ki-self` is outside every guild.',
  sources: ['standard-knowledge-islands.md §4.2', 'standard-guilds.md §4.4'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Declare the guild the skill works with, from the guild map in ki-keystone; give a lead skill its ki-leads key and Keystone membership, and never infer either from the folder.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ skill }) => {
        if (!skill?.knowledgeIslandsSkill || skill.name === 'ki-self' || skill.localGovernanceSource)
          return [{ status: 'NOT_APPLICABLE', message: 'the target is not a canonical Knowledge Islands skill' }]
        const violations: AuditOutcome[] = []
        if (!skill.guildPresent || skill.guild === '')
          violations.push({ status: 'VIOLATION', message: 'missing required `ki-guild:` metadata' })
        else if (!GUILD_NAME.test(skill.guild))
          violations.push({ status: 'VIOLATION', message: '`ki-guild:` must be one kebab-case guild name' })
        if (skill.leadsPresent) {
          if (!GUILD_NAME.test(skill.leads))
            violations.push({ status: 'VIOLATION', message: '`ki-leads:` must be one kebab-case guild name' })
          if (skill.guild !== 'keystone')
            violations.push({
              status: 'VIOLATION',
              message: 'a lead skill is a member of Keystone and declares `ki-guild: keystone`'
            })
          if (skill.leads === 'keystone' && skill.name !== 'ki-keystone')
            violations.push({ status: 'VIOLATION', message: 'only `ki-keystone` leads Keystone' })
        } else if (skill.name === 'ki-keystone')
          violations.push({ status: 'VIOLATION', message: '`ki-keystone` must declare `ki-leads: keystone`' })
        const [first, ...rest] = violations
        return first ? [first, ...rest] : [{ status: 'PASS', message: 'guild membership is declared' }]
      }
    }
  }
}

const CARD_STATUSES: ReadonlySet<string> = new Set(['proposal', 'future-concept', 'agreed'])

const KI_SHAPE_23: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-23',
  title: 'a knowledge graph’s cards are well formed',
  description:
    'In a skill that holds a knowledge graph, the root definition `knowledge/_graph.md` is a card of type `graph` that declares its card types; every other card has a front-matter `id` equal to its file name, a `type` its root definition declares and a `status` of `proposal`, `future-concept` or `agreed`; and every relative link in the graph, outside code, resolves to a file, under the `ki-knowledge-graph` standard.',
  sources: ['standard-knowledge-islands.md §4.2'],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Name each card from its front-matter id, give it a type its root definition declares and a status from the closed list, declare any missing type in the root definition’s Card types table, and repair or remove each link that resolves to nothing.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ skill }) => {
        if (!skill?.knowledgeIslandsSkill || !skill.knowledgePaths.includes(GRAPH_ROOT))
          return [{ status: 'NOT_APPLICABLE', message: 'the skill holds no knowledge graph' }]
        const violations: AuditOutcome[] = []
        const declared = new Set(skill.knowledgeCardTypes)
        const root = skill.knowledgeCards[GRAPH_ROOT]
        if (root?.type !== 'graph')
          violations.push({
            status: 'VIOLATION',
            message: 'the root definition is a card of type `graph`',
            subject: `knowledge/${GRAPH_ROOT}`
          })
        if (declared.size === 0)
          violations.push({
            status: 'VIOLATION',
            message: 'the root definition declares the graph’s card types in a `## Card types` table',
            subject: `knowledge/${GRAPH_ROOT}`
          })
        for (const [path, card] of Object.entries(skill.knowledgeCards)) {
          const subject = `knowledge/${path}`
          if (path !== GRAPH_ROOT) {
            const name = path.slice(path.lastIndexOf('/') + 1, -'.md'.length)
            const id = skill.knowledgeIds[path]
            if (id !== name)
              violations.push({
                status: 'VIOLATION',
                message: id
                  ? `the card's id \`${id}\` differs from its file name`
                  : 'the card has no front-matter `id`',
                subject
              })
            if (!card.type || (declared.size > 0 && !declared.has(card.type)))
              violations.push({
                status: 'VIOLATION',
                message: card.type
                  ? `the card's type \`${card.type}\` is not one its root definition declares`
                  : 'the card has no front-matter `type`',
                subject
              })
          }
          if (!card.status || !CARD_STATUSES.has(card.status))
            violations.push({
              status: 'VIOLATION',
              message: card.status
                ? `the card's status \`${card.status}\` is not \`proposal\`, \`future-concept\` or \`agreed\``
                : 'the card has no front-matter `status`',
              subject
            })
          for (const link of card.brokenLinks)
            violations.push({ status: 'VIOLATION', message: `the link to \`${link}\` resolves to no file`, subject })
        }
        const [first, ...rest] = violations
        return first ? [first, ...rest] : [{ status: 'PASS', message: 'the knowledge graph’s cards are well formed' }]
      }
    }
  }
}

const KI_SHAPE_24: RubricItem<KiShapeRubricContext> = {
  code: 'KI-SHAPE-24',
  title: 'a card read in order links the next',
  description:
    'A card with a `## Next` section is read in order, and that section links the next card of its graph; the last card of a chain, which another card’s Next section reaches, may end it without a link. The check only warns, since the order is the graph’s to settle.',
  sources: ['standard-knowledge-islands.md §4.2'],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Link the next card in the Next section, or, where the card ends its chain, link it from the card before it.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ skill }) => {
        if (!skill?.knowledgeIslandsSkill || !skill.knowledgePaths.includes(GRAPH_ROOT))
          return [{ status: 'NOT_APPLICABLE', message: 'the skill holds no knowledge graph' }]
        const cards = Object.entries(skill.knowledgeCards).filter(([, card]) => card.next !== null)
        if (cards.length === 0) return [{ status: 'NOT_APPLICABLE', message: 'no card in the graph is read in order' }]
        const reached = new Set(cards.flatMap(([, card]) => card.next ?? []))
        const findings: AuditOutcome[] = cards
          .filter(([path, card]) => card.next?.length === 0 && !reached.has(path))
          .map(([path]) => ({
            status: 'VIOLATION' as const,
            message: 'the Next section links no card, and no card’s Next section reaches this one as a chain’s end',
            subject: `knowledge/${path}`
          }))
        const [first, ...rest] = findings
        return first
          ? [first, ...rest]
          : [{ status: 'PASS', message: 'every card read in order links the next or ends its chain' }]
      }
    }
  }
}

export const KI_SHAPE: RubricFamily<KiSkillsRubricContext, KiShapeRubricContext> = {
  code: 'KI-SHAPE',
  title: 'Knowledge Islands skill shape',
  description: 'The common shape of a Knowledge Islands governance skill.',
  standard: 'standard-knowledge-islands.md#42-skill-shape',
  selectContext: (context: KiSkillsRubricContext) => selectKiSkillsContext(context, 'shape'),
  items: [
    KI_SHAPE_1,
    KI_SHAPE_2,
    KI_SHAPE_3,
    KI_SHAPE_4,
    KI_SHAPE_5,
    KI_SHAPE_6,
    KI_SHAPE_7,
    KI_SHAPE_9,
    KI_SHAPE_10,
    KI_SHAPE_11,
    KI_SHAPE_12,
    KI_SHAPE_13,
    KI_SHAPE_14,
    KI_SHAPE_15,
    KI_SHAPE_16,
    KI_SHAPE_17,
    KI_SHAPE_18,
    KI_SHAPE_19,
    KI_SHAPE_20,
    KI_SHAPE_21,
    KI_SHAPE_22,
    KI_SHAPE_23,
    KI_SHAPE_24
  ]
}
