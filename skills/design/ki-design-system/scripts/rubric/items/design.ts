import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { DesignRubricContext } from '../contexts/design.ts'

const PLACEMENT = 'standard-design-system.md#41-where-design-knowledge-lives'
const FOLDER = 'standard-design-system.md#411-the-design-system-folder'
const TOKENS = 'standard-design-system.md#42-the-token-source'
const GUIDE = 'standard-design-system.md#43-the-design-guide'
const CHECKS = 'standard-design-system.md#49-checks'
const FLOOR = 'standard-design-system.md#410-the-floor'
const WORK = 'standard-design-system.md#48-design-work-from-brief-to-rule'
const PROJECTIONS = 'standard-design-system.md#411-projections'
const CONFIGURATION = 'standard-design-system.md#412-configuration'
const COMPONENTS = 'standard-design-system.md#44-the-component-library'
const CAPTURE = 'standard-design-system.md#441-capture-overlays'
const SHELLS = 'standard-design-system.md#45-shells-and-their-state'
const CHROME = 'standard-design-system.md#451-page-chrome'
const LEVELS = 'standard-design-levels.md'

const DSYS_1: RubricItem<DesignRubricContext> = {
  code: 'DSYS-1',
  title: 'the declaration is valid and its token sources exist',
  description:
    '`[skills.ki-design-system]` in `.ki.toml` declares `tokens`, `guide` and `checks` and no other key, and every declared token source is a regular file inside the repository.',
  sources: [CONFIGURATION, TOKENS],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Declare `tokens`, `guide` and `checks` under `[skills.ki-design-system]`, remove any other key, and point `tokens` at the files that hold the design values, then rerun the audit.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ declaration, files }) => {
        const problems = [
          ...declaration.issues.map((issue) => `.ki.toml [skills.ki-design-system]: ${issue}`),
          ...files.missingTokens.map((path) => `token source missing: ${path}`)
        ]
        return problems.length === 0
          ? [
              {
                status: 'PASS',
                message: `The declaration is valid and its ${declaration.tokens.length} token sources exist.`
              }
            ]
          : problems.map((subject) => ({
              status: 'VIOLATION',
              message: 'The declaration must be valid and name token sources that exist.',
              subject
            }))
      }
    }
  }
}

const DSYS_2: RubricItem<DesignRubricContext> = {
  code: 'DSYS-2',
  title: 'the design guide is a guide in an audience folder',
  description:
    'The declared `guide` is a regular Markdown file inside the repository, below `docs/guides/` in an audience folder.',
  sources: [GUIDE],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        "Write the design guide in the audience folder of the people who build the interface, such as `docs/guides/developer/`, from the skill's guide skeleton, declare its path as `guide`, then rerun the audit."
    },
    audit: {
      phase: 'INSPECT',
      run: ({ files }) =>
        files.guideIssues.length === 0
          ? [{ status: 'PASS', message: 'The design guide is a guide in an audience folder.' }]
          : files.guideIssues.map((subject) => ({
              status: 'VIOLATION',
              message: 'The design guide must be an ordinary guide in an audience folder.',
              subject
            }))
    }
  }
}

const DSYS_3: RubricItem<DesignRubricContext> = {
  code: 'DSYS-3',
  title: 'the declared design checks exist',
  description:
    'At least one design check is declared as `checks`, and every declared check is a regular file inside the repository.',
  sources: [CHECKS],
  mechanical: {
    level: 'FAIL',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Add at least a contrast check over every theme and mode the product offers, declare the files that hold design checks as `checks`, then rerun the audit.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ declaration, files }) => {
        if (declaration.checks.length === 0)
          return [
            {
              status: 'VIOLATION',
              message: 'A design system declares at least one design check.',
              subject: '.ki.toml [skills.ki-design-system] checks'
            }
          ]
        return files.missingChecks.length === 0
          ? [{ status: 'PASS', message: `The ${declaration.checks.length} declared design checks exist.` }]
          : files.missingChecks.map((path) => ({
              status: 'VIOLATION',
              message: 'Every declared design check must exist.',
              subject: `check missing: ${path}`
            }))
      }
    }
  }
}

const DSYS_4: RubricItem<DesignRubricContext> = {
  code: 'DSYS-4',
  title: 'the guide names its token sources',
  description:
    'The design guide names every declared token source, by its repository path or its file name, so a reader knows where each value lives.',
  sources: [GUIDE, TOKENS],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance: "Name each token source in the guide's opening or Colour section, then rerun the audit."
    },
    audit: {
      phase: 'INSPECT',
      run: ({ files, guide }) => {
        if (!files.guideExists)
          return [{ status: 'NOT_APPLICABLE', message: 'There is no design guide to read; see DSYS-2.' }]
        return guide.unnamedTokens.length === 0
          ? [{ status: 'PASS', message: 'The design guide names every token source.' }]
          : guide.unnamedTokens.map((path) => ({
              status: 'VIOLATION',
              message: 'The design guide does not name this token source.',
              subject: path
            }))
      }
    }
  }
}

const DSYS_5: RubricItem<DesignRubricContext> = {
  code: 'DSYS-5',
  title: 'the guide repeats no literal colour value',
  description:
    'The design guide contains no hex colour and no colour function whose first argument is a number; it names tokens, whose values live in the token source.',
  sources: [TOKENS, GUIDE],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Replace each literal colour with the name of the token that holds it, adding the token first where none exists, then rerun the audit.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ files, guide }) => {
        if (!files.guideExists)
          return [{ status: 'NOT_APPLICABLE', message: 'There is no design guide to read; see DSYS-2.' }]
        return guide.literalColours.length === 0
          ? [{ status: 'PASS', message: 'The design guide repeats no literal colour value.' }]
          : guide.literalColours.map(({ line, value }) => ({
              status: 'VIOLATION',
              message: 'A literal colour value repeats what the token source holds.',
              subject: `line ${line}: ${value}`
            }))
      }
    }
  },
  judgment: {
    scope: 'Each value DSYS-5 reports, read in its sentence or code block.',
    prompt:
      'Does the value repeat what a token holds, or is it an illustration that names no token, such as a colour in a third-party example the guide quotes?',
    outcomes: ['conforming', 'gap'],
    guidance:
      'A repeated value is a gap: name the token instead. An illustration that names no design value is conforming; prefer rewriting it to name a token where one exists.'
  }
}

const DSYS_6: RubricItem<DesignRubricContext> = {
  code: 'DSYS-6',
  title: 'each kind of design knowledge sits in its home',
  description:
    'Values live in the token source, practical rules in the design guide, stable behaviour that something depends on in a Specification, rationale in a Decision Record, and future design work in a work record; nothing is stated in two homes.',
  sources: [PLACEMENT],
  judgment: {
    scope:
      'The token sources, the design guide, design Specifications, design Decision Records and open design work records.',
    prompt:
      'Does the guide carry rationale, history or values that belong elsewhere? Does a Decision Record restate guide procedure or list rejected options? Is there stable, verifiable design behaviour that something depends on with no Specification? Is anything said in two homes?',
    outcomes: ['conforming', 'move', 'gap'],
    guidance:
      'Move each misplaced statement to its home, preserving the conclusion before removing the source, and route a missing Specification to `ki-specs` and a missing decision to `ki-decision-records`. Do not change what the interface does.'
  }
}

const DSYS_7: RubricItem<DesignRubricContext> = {
  code: 'DSYS-7',
  title: 'the floor holds and every checkable rule has a check',
  description:
    'The interface meets the floor: one home for values, readable contrast proved by a check in every theme and mode, meaning never carried by colour alone, and keyboard parity. Every rule in the guide that a machine can check has a check its merge section names.',
  sources: [FLOOR, CHECKS],
  judgment: {
    scope: "The interface's pages in each theme, mode and width it supports, the design guide and the declared checks.",
    prompt:
      'Does every meaningful colour have a second carrier? Can every action be done with the keyboard, with visible focus? Does the contrast check cover every theme and mode offered? Which guide rules could a machine check but do not have a check?',
    outcomes: ['conforming', 'gap'],
    guidance:
      'Record each floor failure as a gap against the page and the rule. For each checkable rule without a check, add the check or list the rule as a review step in the guide.'
  }
}

const DSYS_8: RubricItem<DesignRubricContext> = {
  code: 'DSYS-8',
  title: 'working material is retired and projections follow the source',
  description:
    'Briefs, rounds, canvases and screenshots from finished design work are consolidated and not kept as durable documents, while the final boards of the chosen design move into its design book, and every option not chosen goes into it with its standing and stays listed; every design tool outside the repository is refreshed from the token source and the guide, and the annotated board from the running interface.',
  sources: [WORK, PROJECTIONS],
  judgment: {
    scope:
      'Documentation folders and assets that hold design working material, closed design work records, the projections the guide lists, and the annotated board with its refresh stamp.',
    prompt:
      'Is any brief, round or canvas kept as a document after its outcome reached the guide, a Specification or a Decision Record? Did the final boards of each agreed design move into its design book, named by level, and each unchosen option go into it with its standing, still listed? Does any projection, such as a design-system artifact or a design library, disagree with the token source? Was the annotated board refreshed from the current interface, and are the mock-ups of built designs gone from it?',
    outcomes: ['conforming', 'retire', 'refresh'],
    guidance:
      'Confirm the outcome is consolidated and every unchosen option is in the design book with its standing, then remove the rest of the working material; Git history keeps it. Refresh a stale projection from its source and record the date and revision on it; the annotated board stays as a projection rather than being retired.'
  }
}

const DSYS_9: RubricItem<DesignRubricContext> = {
  code: 'DSYS-9',
  title: 'the component library is sorted by atomic level and documented once',
  description:
    'Every part sits at one level: tokens, atoms, molecules, organisms, templates or pages. One components document gives each component one row with its signature, what it owns, what it does not own and its hand-offs, in the code’s names; each shell says what state it owns.',
  sources: [COMPONENTS, SHELLS],
  judgment: {
    scope: 'The component library, its components document, the shells and the design guide’s Components section.',
    prompt:
      'Does each part pass its level’s test, or does an atom know the product’s model or an organism lay out a page? Is there exactly one components document, with one row per component giving its signature, owns, does not own and hand-offs, under the names the code uses? Does each shell state which state it owns?',
    outcomes: ['conforming', 'move', 'gap', 'owner question'],
    guidance:
      'Move a part to the level its test puts it at, add the missing rows or columns to the one components document, and record a part that fits no level, or two, as a question for the owner in that document.'
  }
}

const DSYS_10: RubricItem<DesignRubricContext> = {
  code: 'DSYS-10',
  title: 'design rounds run through the three levels',
  description:
    'Interface design is drawn as information architecture, then wireframes, then mock-ups in every state, each level agreed before the next; new names stay proposals until the owner agrees them, a board nobody has seen rendered says so, and an agreed design keeps its final boards in its design book, named `ia-`, `wire-` and `mock-`, each self-contained with its PNG and coded as the annotated board is.',
  sources: [LEVELS],
  judgment: {
    scope:
      'The current or most recent design round: its boards, their file names, names and review notes; and each agreed design’s book.',
    prompt:
      'Was the architecture agreed before wireframes, and wireframes before mock-ups? Do the mock-ups show loading, empty and failed states? Is any new name or icon used as if agreed? Was each board reviewed by a second reader, and seen rendered or marked as not seen?',
    outcomes: ['conforming', 'redraw at a coarser level', 'gap'],
    guidance:
      'Return to the coarsest level that is not agreed and settle it with the owner; add the missing states; mark unagreed names as proposals; say which boards nobody has seen rendered; and move an agreed design’s final boards into its book, renamed by level, each with its PNG.'
  }
}

const DSYS_11: RubricItem<DesignRubricContext> = {
  code: 'DSYS-11',
  title: 'the design system has its folder, and each view names its account',
  description:
    'The design system is kept in `docs/design/design-system/`, found by its path with no `.ki.toml` key, and each view’s copy under its `projections/<name>/` holds an `index.json` naming the account that publishes it.',
  sources: [FOLDER, PROJECTIONS],
  mechanical: {
    level: 'WARN',
    remediation: {
      class: 'diagnostic',
      guidance:
        'Bring the design system into `docs/design/design-system/`: the token source or its export, the components document and the design book; keep each view’s copy under `projections/<name>/` with an `index.json` naming its `account`, then rerun the audit.'
    },
    audit: {
      phase: 'INSPECT',
      run: ({ folder }) => {
        if (!folder.exists)
          return [
            {
              status: 'VIOLATION',
              message: 'The design system is kept in its folder.',
              subject: 'docs/design/design-system/ is missing'
            }
          ]
        return folder.projectionIssues.length === 0
          ? [{ status: 'PASS', message: 'The design system has its folder, and each view names its account.' }]
          : folder.projectionIssues.map((subject) => ({
              status: 'VIOLATION',
              message: 'Each view’s copy names the account that publishes it.',
              subject
            }))
      }
    }
  }
}

const DSYS_12: RubricItem<DesignRubricContext> = {
  code: 'DSYS-12',
  title: 'a capture overlay opens at once, sends only when safe and records its timings',
  description:
    'A capture overlay opens without waiting for bot discovery, shows Send as unavailable with its reason until a target is known and chosen, checks the target against a fresh listing as it sends, logs the time of each stage with no image or text content, and reports its speed from measured timings with what remains unexplained.',
  sources: [CAPTURE],
  judgment: {
    scope:
      'Each capture overlay, its opening path and Send control, its stage-timing log line, and any report on its opening speed.',
    prompt:
      'Does the overlay open before discovery returns, even when discovery is slow or fails? Is Send unavailable, with a reason, until a target is known and chosen, and is the target checked afresh as it sends? Does the log line hold stage names and milliseconds only? Does the speed report give timings before and after from a real click on an installed build, and say how much of the delay stays unexplained?',
    outcomes: ['conforming', 'fix opening', 'fix Send', 'add timings', 'state uncertainty'],
    guidance:
      'Start the picture and the listing together and open on the picture; keep Send unavailable with its reason until a chosen target is confirmed against a fresh listing; log stage names and milliseconds only; and state in the report what the measurements do not explain.'
  }
}

const DSYS_13: RubricItem<DesignRubricContext> = {
  code: 'DSYS-13',
  title: 'a page header holds only the title and button bank, and the page bar holds the rest',
  description:
    "Every page's header shows only its title or marker and its button bank, at the height of the navigation header. Metadata, status, counts and viewing controls sit in a separate page bar beneath it, with actions and overflow kept, nothing shown twice and nothing only hidden. The shared component library draws both and no app draws its own.",
  sources: [CHROME],
  judgment: {
    scope: "Each page's header and page bar, the shared header interface, and the screens offered as evidence.",
    prompt:
      'Does the header show the title or marker and the button bank and nothing else, at the navigation header height? Do metadata, status, counts and viewing controls sit in the page bar, with actions and overflow kept, none duplicated and none merely hidden? Does the page use the shared header and bar, not its own? Is there a light-mode screen of the page itself, not only a release or install?',
    outcomes: ['conforming', 'fix header', 'move to page bar', 'use shared component', 'add screen'],
    guidance:
      'Keep the title and the buttons in the header; move every other field into the page bar; draw both from the shared library; show the page on its own screen in light mode.'
  }
}

export const DSYS: RubricFamily<DesignRubricContext, DesignRubricContext> = {
  code: 'DSYS',
  title: 'design system',
  description: "A repository's design knowledge sits in its homes and stays true through checks.",
  standard: PLACEMENT,
  selectContext: (context) => context,
  items: [DSYS_1, DSYS_2, DSYS_3, DSYS_4, DSYS_5, DSYS_6, DSYS_7, DSYS_8, DSYS_9, DSYS_10, DSYS_11, DSYS_12, DSYS_13]
}
