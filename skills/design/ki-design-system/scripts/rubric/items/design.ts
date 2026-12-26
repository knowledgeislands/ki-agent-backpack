import type { RubricFamily, RubricItem } from '../../shared/rubric.ts'
import type { DesignRubricContext } from '../contexts/design.ts'

const PLACEMENT = 'standard-design-system.md#41-where-design-knowledge-lives'
const FOLDER = 'standard-design-system.md#411-the-design-system-folder'
const TOKENS = 'standard-design-system.md#42-the-token-source'
const GUIDE = 'standard-design-system.md#43-the-design-guide'
const CHECKS = 'standard-design-system.md#49-checks'
const FLOOR = 'standard-design-system.md#410-the-floor'
const WORK = 'standard-design-system.md#48-design-work-from-brief-to-rule'
const FORM_FACTORS = 'standard-design-system.md#481-supported-form-factors'
const PROJECTIONS = 'standard-design-system.md#411-projections'
const CONFIGURATION = 'standard-design-system.md#412-configuration'
const COMPONENTS = 'standard-design-system.md#44-the-component-library'
const CAPTURE = 'standard-design-system.md#441-capture-overlays'
const SHELLS = 'standard-design-system.md#45-shells-and-their-state'
const CHROME = 'standard-design-system.md#451-page-chrome'
const TRAYS = 'standard-design-system.md#452-side-trays'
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
  },
  verdict: 'judgment'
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
  },
  verdict: 'judgment'
}

const DSYS_8: RubricItem<DesignRubricContext> = {
  code: 'DSYS-8',
  title: 'working material is retired and projections follow the source',
  description:
    'Briefs, rounds, canvases and screenshots from finished design work are consolidated and not kept as durable documents, while the final boards of the chosen design move into its design book; the book keeps only current, proposed and alternative work, each listed with its standing, and deletes a replaced, shelved or set-aside design and any option not chosen and not kept as a live alternative; every design tool outside the repository is refreshed from the token source and the guide, and the annotated board from the running interface.',
  sources: [WORK, PROJECTIONS],
  judgment: {
    scope:
      'Documentation folders and assets that hold design working material, closed design work records, the projections the guide lists, and the annotated board with its refresh stamp.',
    prompt:
      'Is any brief, round or canvas kept as a document after its outcome reached the guide, a Specification or a Decision Record? Did the final boards of each agreed design move into its design book, named by level? Does the book or the catalogue still hold a replaced, shelved or set-aside design, or an option not chosen and not kept as a live alternative, and is each design it keeps current, proposed or alternative and listed with its standing? Does any projection, such as a design-system artifact or a design library, disagree with the token source? Was the annotated board refreshed from the current interface, and are the mock-ups of built designs gone from it?',
    outcomes: ['conforming', 'retire', 'refresh'],
    guidance:
      'Confirm the outcome is consolidated, then remove the rest of the working material, and delete from the design book and the catalogue any replaced, shelved or set-aside design and any option not chosen and not kept as a live alternative; Git history keeps them. Refresh a stale projection from its source and record the date and revision on it; the annotated board stays as a projection rather than being retired.'
  },
  verdict: 'judgment'
}

const DSYS_9: RubricItem<DesignRubricContext> = {
  code: 'DSYS-9',
  title: 'the component library is sorted by atomic level and documented once',
  description:
    'Every part sits at one level: tokens, atoms, molecules, organisms, templates or pages. One components document gives each component one row with its signature, what it owns, what it does not own and its hand-offs, in the code’s names; each shell says what state it owns and takes Canon’s frame names. A Page Frame’s Body takes one of the five page templates, every library has one Sidebar with the rail as its collapsed mode, and a Page Frame is never a site-wide frame.',
  sources: [COMPONENTS, SHELLS],
  judgment: {
    scope: 'The component library, its components document, the shells and the design guide’s Components section.',
    prompt:
      'Does each part pass its level’s test, or does an atom know the product’s model or an organism lay out a page? Is there exactly one components document, with one row per component giving its signature, owns, does not own and hand-offs, under the names the code uses? Does each shell state which state it owns, under Canon’s frame names? Does each page take one of the five page templates, with Settings, the Perspective Frame and the trays kept out of them? Is there one Sidebar part with the rail as its collapsed mode, no Blade standing for a collapsed Sidebar, and no site-wide frame called a Page Frame?',
    outcomes: ['conforming', 'move', 'gap', 'owner question'],
    guidance:
      'Move a part to the level its test puts it at, add the missing rows or columns to the one components document, and record a part that fits no level, or two, as a question for the owner in that document. Rename a shell part to its Canon name and map a page onto one of the five page templates.'
  },
  verdict: 'judgment'
}

const DSYS_10: RubricItem<DesignRubricContext> = {
  code: 'DSYS-10',
  title: 'design rounds run through the three levels',
  description:
    'Interface design is drawn as information architecture, then wireframes, then mock-ups in every state, each level agreed before the next; new names stay proposals until the owner agrees them, a board nobody has seen rendered says so, and an agreed design keeps its final boards in its design book, named `ia-`, `wire-` and `mock-`, each self-contained with its PNG and coded as the annotated board is. An Atrium page or feature is built only after the owner agrees mock-ups at 1280 and 1600 px, and the actual build is checked point by point against that agreed revision.',
  sources: [LEVELS, WORK],
  judgment: {
    scope:
      'The current or most recent design round: its boards, their file names, names and review notes; and each agreed design’s book.',
    prompt:
      'For an Atrium app, were the 1280 and 1600 px mock-ups agreed by the owner before building, and was the actual build compared point by point with that revision, with differences and unknowns recorded? Did the app-feature build reach the owner quickly with the checks needed for safe delivery, with full tests written after agreement on the working result and retained as follow-through work? Were the mock-ups drawn from the app’s real components, tokens and chrome wherever available? Are paired mock-up/actual-app images at 1280 and 1600, a point-by-point difference list, candidate identities and the independent visual reviewer’s explicit sign-off (from someone who did not build it) present before a done claim, with each exception agreed by the owner? Was the architecture agreed before wireframes, and wireframes before mock-ups? Do the mock-ups show loading, empty and failed states? Is any new name or icon used as if agreed? Was each board reviewed by a second reader, and seen rendered or marked as not seen?',
    outcomes: ['conforming', 'redraw at a coarser level', 'gap'],
    guidance:
      'Return to the coarsest level that is not agreed and settle it with the owner; add the missing states; mark unagreed names as proposals; say which boards nobody has seen rendered; and move an agreed design’s final boards into its book, renamed by level, each with its PNG.'
  },
  verdict: 'judgment'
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
  },
  verdict: 'judgment'
}

const DSYS_13: RubricItem<DesignRubricContext> = {
  code: 'DSYS-13',
  title: 'a page header holds the title and every control, with no page bar',
  description:
    "Page-chrome clauses 1–3: every page's header holds its title or marker and every action, lens, filter, selector and viewing control, including reading options, in one row at the navigation header height, ordered by review rule 8, with no title subtext or separate page bar. Remove text-only description and freshness lines rather than moving them; metadata, status and counts the reader needs belong in a card in the page body. Nothing is duplicated or merely hidden, and Atrium’s page bar line never returns as the status line, which is a frame part. The chrome casts no shadow. The shared library draws the header, offers no page bar and rejects line and status fields in the header interface.",
  sources: [CHROME],
  judgment: {
    scope: "Every page's rendered header and body, its shared-component integration and the shared header interface.",
    prompt:
      'Does every page keep its title and every control in one header row at the navigation header height, ordered by review rule 8, with no title subtext or page bar beneath it? Are text-only description and freshness lines removed, and needed metadata, status and counts in a card in the body? Are any fields duplicated or merely hidden, or a page bar line passed off as the status line? Does the chrome cast any shadow? Do consumers use the shared header, does the library offer no page bar, and does its header interface reject line and status fields?',
    outcomes: [
      'conforming',
      'fix header',
      'remove page bar',
      'fix body metadata',
      'use shared component',
      'fix interface'
    ],
    guidance:
      'Apply clauses 1–3 on every page: put the title and every control in the shared header in review rule 8 order, remove the page bar and text-only description and freshness lines, place needed metadata in a body card, and migrate the header interface without hiding or duplicating fields.'
  },
  verdict: 'judgment'
}

const DSYS_14: RubricItem<DesignRubricContext> = {
  code: 'DSYS-14',
  title: 'page chrome refits without losing controls or focus',
  description:
    'Page-chrome clauses 4–6: late and changing content refits at the current width without losing controls, their state or focus. Narrow overflow and More keep every action and control available by keyboard with visible focus, while the title row keeps its height. Empty, loading, error and sheet states obey the same contract.',
  sources: [CHROME, FLOOR, CHECKS],
  judgment: {
    scope:
      'Each page at supported narrow and ordinary widths, before and after late content arrives or changes, including empty, loading, error and sheet states; its overflow interactions and declared checks.',
    prompt:
      'After a late title, metadata update or changed control, does the layout refit without clipping, losing a control or its state, or dropping keyboard focus? Can every overflowed control be reached through More or the offered overflow route with visible focus? Do empty, loading, error and sheet states retain the same layout and unrelated actions? Which deterministic rules have declared checks, and which interactions remain untested?',
    outcomes: ['conforming', 'fix refit', 'restore control access', 'preserve focus', 'cover states', 'add check'],
    guidance:
      'Apply clauses 4–6 to the shared components and their consumers. Reproduce the changing-content and narrow-width cases, keep each control reachable and focus stable, and add the deterministic checks the guide names. Record any untested state rather than claiming it passed.'
  },
  verdict: 'judgment'
}

const DSYS_15: RubricItem<DesignRubricContext> = {
  code: 'DSYS-15',
  title: 'page review proves the app candidate and covers every page',
  description:
    'Page-chrome clauses 7–8: each app has a page-by-page rendered review and title-subtext audit, with light-mode screens, reviewed widths and interaction evidence. Evidence distinguishes the shared release, the app migration revision and dependency, and the delivered or installed version actually shown. Missing pages, states or version evidence remain unverified.',
  sources: [CHROME, CHECKS],
  judgment: {
    scope:
      'The migration review for every adopting app: its page inventory, title-subtext results, screens, checks and interaction evidence, shared release, app revision and dependency, and delivered or installed candidate identity.',
    prompt:
      'Does each app list every page and its own rendered title-subtext result, with light-mode evidence comparing header and navigation height at the reviewed widths? Are late content, overflow, focus and all required states evidenced? Can the screens be tied to the delivered or installed candidate, separately from the shared release and app migration? Is any build, install, source review or representative page being treated as proof for unseen pages?',
    outcomes: [
      'conforming',
      'complete page audit',
      'add interaction evidence',
      'identify candidate',
      'state uncertainty'
    ],
    guidance:
      'Apply clauses 7–8: complete the page inventory and screen audit for each app, tie evidence to its actual candidate, and record release, migration and delivery separately. Keep the final cross-app quality review open until the actual app candidates pass; label every remaining evidence gap unverified.'
  },
  verdict: 'judgment'
}

const DSYS_16: RubricItem<DesignRubricContext> = {
  code: 'DSYS-16',
  title: 'design and screen evidence keep to the supported form factors',
  description:
    'The product declares the form factors and widths it supports, and every board, mock-up, screenshot and review of it is made only at those; an Atrium app is desktop only, from 1280 px up, so no phone or narrow-width view of it is made.',
  sources: [FORM_FACTORS],
  judgment: {
    scope:
      'The design guide or design document that declares the form factors, and the boards, screenshots and reviews of the current design work.',
    prompt:
      'Does the product declare the form factors and widths it supports? Was any board, screenshot or review made at a width the product does not support, such as a phone view of an Atrium app?',
    outcomes: ['conforming', 'declare form factors', 'remove unsupported view'],
    guidance:
      'Declare the supported form factors and widths in the guide’s Layout section or the design document that sets them, and remove any board, screenshot or finding made at an unsupported width rather than fixing what it shows.'
  },
  verdict: 'judgment'
}

const DSYS_17: RubricItem<DesignRubricContext> = {
  code: 'DSYS-17',
  title: 'every tray fill uses the shared slots and inset',
  description:
    'Atrium apps use the library body and section slots and the footer slot for actions, without app-owned outer padding or inset overrides. Every tray fill is inventoried and covered by the shared DOM checker where runnable, with rendered alignment evidence for what that checker cannot prove. A pinned tray meets its neighbour on one rule line; only a flown-out tray, a layer over the page, casts a shadow.',
  sources: [TRAYS],
  judgment: {
    scope:
      'The app’s complete tray-factory and fill inventory, each fixture and test command, the adopted Atrium checker, and rendered body/footer alignment at supported desktop widths.',
    prompt:
      'Does every fill use only Atrium slots, with actions in the footer and the shared outer inset? Does every inventory row name its shared-checker fixture and runnable command, or an explicit gap? Does rendered evidence check computed alignment and stylesheet overrides rather than treating a source scan, inline-style check or one example as proof for all trays? Does a pinned tray meet its neighbour on one rule line, with a shadow only on a flown-out tray over the page?',
    outcomes: ['conforming', 'migrate tray fill', 'missing automated check', 'unverified rendered alignment'],
    guidance:
      'Migrate app padding and action rows into the library slots, run the shared checker across every fill, and keep missing coverage or unavailable checks explicit. Fix shared layout upstream; never fork its CSS or checker in an app.'
  },
  verdict: 'judgment'
}

const DSYS_18: RubricItem<DesignRubricContext> = {
  code: 'DSYS-18',
  title: 'every Settings page uses the shared sectioned card',
  description:
    'All Settings pages use Atrium’s raised sectioned card, shared insets and 18 px card gap, with legible controls and Proposed as the only status badge in a row; actual pages have the paired reference/build evidence and named visual sign-off.',
  sources: ['standard-design-system.md#453-settings-cards', WORK],
  judgment: {
    scope:
      'Every Settings page, the adopted shared card, the agreed mock-up revision and the actual-app comparison evidence.',
    prompt:
      'Does each Settings page use the shared raised card with its header explanation, ruled padded sections and optional footer note? Are the gap, edges and controls consistent, with no app-owned dark panels or padding overrides? Does a row carry a badge only for Proposed, beside the setting’s name? Is each page compared at both desktop widths and signed off by the named visual reviewer rather than inferred from Appearance alone?',
    outcomes: ['conforming', 'migrate Settings card', 'missing visual sign-off'],
    guidance:
      'Adopt the shared card on every page, correct the differences or record an owner-agreed exception, and retain paired evidence and the named reviewer’s verdict before claiming done.'
  },
  verdict: 'judgment'
}

const DSYS_19: RubricItem<DesignRubricContext> = {
  code: 'DSYS-19',
  title: 'header items and named entities use the shared hover card',
  description:
    'Every header item and named entity uses its appropriate shared hover-card variant, with truthful source kind and binding, reachable interactive content and rendered evidence.',
  sources: ['standard-design-system.md#454-hover-cards', WORK],
  judgment: {
    scope:
      'The complete header-item and named-entity renderer inventory, card variants, entity bindings, interaction checks and paired desktop evidence.',
    prompt:
      'Is the card built from Atrium’s shared popover and tokens, with the entity’s full name, actual kind, explanation, Holder, State and correctly bound Open where applicable? Does the usage-meter variant keep its shared shell? Can pointer and keyboard users reach the card’s controls and dismiss it with Escape? Are viewport fit, wrapping and the named visual sign-off checked at both desktop widths?',
    outcomes: [
      'conforming',
      'adopt shared hover card',
      'wrong entity binding',
      'interaction gap',
      'missing visual sign-off'
    ],
    guidance:
      'Use the shared variant rather than a custom panel or interactive tooltip, correct the source metadata and Open target, and prove pointer transfer, focus and Escape alongside the visual comparison.'
  },
  verdict: 'judgment'
}

const DSYS_20: RubricItem<DesignRubricContext> = {
  code: 'DSYS-20',
  title: 'every deviation from Canon is a recorded exception or a correction',
  description:
    'An app or site that uses Canon records each difference from it as an approved exception in its own guide, or has it open as a correction to Canon; an unrecorded difference is a defect.',
  sources: [
    'standard-design-system.md#414-canon-the-common-design-system',
    'standard-design-system.md#482-the-review-checklist'
  ],
  judgment: {
    scope:
      'The app guide’s exception rows, the open corrections to Canon, and the differences from Canon found in the app’s pages, controls, names and wording.',
    prompt:
      'Does each difference from Canon appear either as an approved exception row in the app’s guide (what, override, reason, approver, date, status approved) or as an open correction fed back to Canon? Is any difference neither recorded nor open, or recorded without a reason or approver? Where this skill and Canon disagree, is the disagreement in Canon’s open issues rather than settled by the app?',
    outcomes: [
      'conforming',
      'record the exception',
      'feed back to Canon',
      'unrecorded difference',
      'exception missing reason or approver'
    ],
    guidance:
      'Decide for each difference whether it is unique to the app, and then record it as an approved exception, or a correction to Canon, and then remove the deviation; leave no third case.'
  },
  verdict: 'judgment'
}

const DSYS_21: RubricItem<DesignRubricContext> = {
  code: 'DSYS-21',
  title: 'a large or repeated deviation is flagged as a candidate kit component',
  description:
    'An app that builds something differing a lot from Canon, or a difference found in more than one app, is flagged as a candidate to become a component in the kit library and goes to the design-system maintainers for a decision rather than staying app-local.',
  sources: [
    'standard-design-system.md#414-canon-the-common-design-system',
    'standard-design-system.md#482-the-review-checklist'
  ],
  judgment: {
    scope:
      'The app guide’s exception rows and the exception rows of the other apps, with the parts the app drew itself that Canon or the kits do not offer.',
    prompt:
      'Does the app build something that departs a lot from Canon, or does the same exception appear in the guides of more than one app? If so, is it flagged as a candidate kit component and handed to the design-system maintainers for a decision, or left app-local with nobody asked?',
    outcomes: [
      'no candidate',
      'flag as candidate',
      'candidate already with the design-system maintainers',
      'left app-local unflagged'
    ],
    guidance:
      'Name the part, the apps it appears in and how far it departs from Canon, and send it to the design-system maintainers; they decide whether it joins the kit library, stays an exception or goes. Until they answer it stays an approved exception.'
  },
  verdict: 'judgment'
}

export const DSYS: RubricFamily<DesignRubricContext, DesignRubricContext> = {
  code: 'DSYS',
  title: 'design system',
  description: "A repository's design knowledge sits in its homes and stays true through checks.",
  standard: PLACEMENT,
  selectContext: (context) => context,
  items: [
    DSYS_1,
    DSYS_2,
    DSYS_3,
    DSYS_4,
    DSYS_5,
    DSYS_6,
    DSYS_7,
    DSYS_8,
    DSYS_9,
    DSYS_10,
    DSYS_11,
    DSYS_12,
    DSYS_13,
    DSYS_14,
    DSYS_15,
    DSYS_16,
    DSYS_17,
    DSYS_18,
    DSYS_19,
    DSYS_20,
    DSYS_21
  ]
}
