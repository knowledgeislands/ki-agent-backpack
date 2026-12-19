---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-19T09:17:00Z
ki-status: in force
---

# Design system standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Where design knowledge lives](#41-where-design-knowledge-lives)
    - [4.1.1 The design system folder](#411-the-design-system-folder)
  - [4.2 The token source](#42-the-token-source)
  - [4.3 The design guide](#43-the-design-guide)
  - [4.4 The component library](#44-the-component-library)
    - [4.4.1 Capture overlays](#441-capture-overlays)
  - [4.5 Shells and their state](#45-shells-and-their-state)
    - [4.5.1 Page chrome](#451-page-chrome)
    - [4.5.2 Side trays](#452-side-trays)
    - [4.5.3 Settings cards](#453-settings-cards)
    - [4.5.4 Hover cards](#454-hover-cards)
    - [4.5.5 Blades](#455-blades)
  - [4.6 Design Specifications](#46-design-specifications)
  - [4.7 Design Decision Records](#47-design-decision-records)
  - [4.8 Design work, from brief to rule](#48-design-work-from-brief-to-rule)
    - [4.8.1 Supported form factors](#481-supported-form-factors)
    - [4.8.2 The review checklist](#482-the-review-checklist)
  - [4.9 Checks](#49-checks)
  - [4.10 The floor](#410-the-floor)
  - [4.11 Projections](#411-projections)
  - [4.12 Configuration](#412-configuration)
  - [4.13 Judgment boundary](#413-judgment-boundary)
  - [4.14 Canon, the common design system](#414-canon-the-common-design-system)
- [5. Reference](#5-reference)
  - [5.1 The design system folder layout](#51-the-design-system-folder-layout)
  - [5.2 A view's index](#52-a-views-index)
  - [5.3 The configuration block and keys](#53-the-configuration-block-and-keys)
  - [5.4 Worked evidence for the floor](#54-worked-evidence-for-the-floor)

## 1. Introduction

This standard defines how a Knowledge Islands repository keeps the knowledge behind its user interface: where each kind of design knowledge lives, how a design question moves from a brief to a settled rule, and what keeps those rules true as the interface changes. It governs the method, not the content: a repository's own design guide, decisions and checks say what its interface looks like. The hosted rubric enforces the mechanical criteria; the generated [rubric](rubric.md) publishes every criterion, and [exemplars](exemplars.md) point at a conforming repository. It was established by the 5G-EMERGE Phase 3 calendars page in October 2026. The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

How a Knowledge Islands repository keeps the knowledge behind its user interface.

### 2.1 In scope

- A design system: the set of visual and interaction rules one product surface follows, its colours, type, layout, components, how it shows state, and how it behaves for a keyboard, a screen reader or a reader without script.
- Any repository with a user interface, such as a website, an application or a documentation site, that adopts it by declaring `[skills.ki-design-system]` in `.ki.toml`.
- Where design knowledge lives, the folder that holds the design system, design work and design checks.
- Files as the source of truth for a design system and every artifact worth keeping, and the views published from them outside the repository: what each records, who republishes it, and how files leave a cloud account.

[Back to contents](#contents)

### 2.2 Out of scope

- Visual references and inspiration for a new direction: [`ki-design-inspiration`](../../ki-design-inspiration/SKILL.md).
- The shape of a new Project or cross-cutting model: [`ki-work design`](../../../keystone/ki-work/SKILL.md).
- How tokens are built into an Eleventy and Tailwind site: [`ki-repo-website-content`](../../../repository/ki-repo-website-content/SKILL.md).
- How a component library is packaged, shown and shared: [`ki-repo-packages`](../../../repository/ki-repo-packages/SKILL.md).
- The format of a guide, Specification, Decision Record or record: [`ki-guides`](../../../authoring/ki-guides/SKILL.md), [`ki-specs`](../../../authoring/ki-specs/SKILL.md), [`ki-decision-records`](../../../authoring/ki-decision-records/SKILL.md), [`ki-work-roadmap`](../../../work/ki-work-roadmap/SKILL.md).
- Living diagrams of the system: [`ki-diagrams`](../../../authoring/ki-diagrams/SKILL.md).
- Prose style: `ki-authoring`.

This standard routes design knowledge into those instruments. It never forks their formats: a design guide is an ordinary guide, a design Specification an ordinary Specification, and a design decision an ordinary Decision Record.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Design system** | The set of visual and interaction rules one product surface follows. **Standard:** this one, [4.1](#41-where-design-knowledge-lives) |
| **Design system folder** | `docs/design/design-system/`, the one folder of an app or package repository that holds its design system. **Standard:** this one, [4.1.1](#411-the-design-system-folder) |
| **Token source** | The canonical home of every design value, as CSS custom properties. **Standard:** this one, [4.2](#42-the-token-source) |
| **Design guide** | The ordinary guide holding the rules a maintainer follows to design or change a page. **Standard:** this one, [4.3](#43-the-design-guide) |
| **Component library** | The set of reusable parts an interface is built from, sorted by atomic design into six levels. **Standard:** this one, [4.4](#44-the-component-library) |
| **Components document** | The one document per library with a row for each component: its signature, what it owns and does not own, and its hand-offs. **Standard:** this one, [4.4](#44-the-component-library) |
| **Capture overlay** | An overlay that takes a picture or text from the page and sends it on, such as the Wayfinder's Mark up. **Standard:** this one, [4.4.1](#441-capture-overlays) |
| **Page chrome** | The page header of the Page Frame. **Standard:** this one, [4.5.1](#451-page-chrome) |
| **Page Frame** | The page chosen in a navigation, never a site-wide frame. **Standard:** this one, [4.5](#45-shells-and-their-state) |
| **Page template** | One of the five arrangements a Page Frame's Body takes: list with reading pane, register, record, dashboard and document. **Standard:** this one, [4.5](#45-shells-and-their-state) |
| **Blade** | A drill-in panel that opens beside the one it came from, never a collapsed Sidebar. **Standard:** this one, [4.5.5](#455-blades) |
| **Supported form factor** | A kind of screen, such as desktop or phone, with the widths a product declares it is designed for. **Standard:** this one, [4.8.1](#481-supported-form-factors) |
| **Review checklist** | The numbered standing rules from the owner's mark-ups and rulings, run before Checked. **Standard:** this one, [4.8.2](#482-the-review-checklist) |
| **Shell** | One layer of the interface's onion, a template that says what state it owns. **Standard:** this one, [4.5](#45-shells-and-their-state) |
| **The floor** | The four requirements every adopting design system meets. **Standard:** this one, [4.10](#410-the-floor) |
| **Projection** | A view published outside the repository, of the design system or of any other artifact or canvas, refreshed from its files and never edited as the source. **Standard:** this one, [4.11](#411-projections) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Where design knowledge lives

Each kind of design knowledge has one home, so a reader knows where to look and nothing is said twice.

| Question                          | Home                                                       | Instrument               |
| --------------------------------- | ---------------------------------------------------------- | ------------------------ |
| What is the value?                | The token source, such as `tokens.css`                     | Code                     |
| How do I build a page?            | The design guide, under `docs/guides/<audience>/`          | `ki-guides`              |
| What must the interface do?       | Design Specifications, under `docs/specs/`                 | `ki-specs`               |
| What parts are there, and what does each own? | The components document, one per component library, in the design system folder | [The component library](#44-the-component-library) |
| What was agreed, board by board? | The design book, in the design system folder | [The design levels](standard-design-levels.md#45-the-design-book) |
| Why is it this way?               | Design Decision Records, under `docs/decisions/`           | `ki-decision-records`    |
| When will it change?              | Design work records, under `docs/roadmap/`                 | `ki-work-roadmap`        |
| Is it still true?                 | Checks, in the repository's test and check scripts         | Code                     |

The rule for every home is the same: state a thing once, in its home, and elsewhere name it. A guide names a token rather than repeating its value; a Decision Record states a decision rather than restating the guide's procedure; a check enforces a rule rather than redefining it.

**Files first**. Every home above is a file. Files are the source of truth for a design system and for every artifact worth keeping, such as its boards, a canvas or a deck: in a Git repository, or, for material unsuitable for Git, in the [sources store](../../../keystone/ki-repo/references/standard-repository.md#421-kind-and-stores) the repository declares. A cloud artifact, a canvas or a design-system artifact is never a home: it is a view of the files, as [Projections](#411-projections) sets.

[Back to contents](#contents)

#### 4.1.1 The design system folder

Each app or package repository holds one design system, in one folder, `docs/design/design-system/`, laid out the same way in every territory. A principal or knowledge-base repository is not its home: a design system belongs to the site, app or package it serves. A design system shared by several of one territory's surfaces, as Tessera is for Knowledge Islands, lives in its own package repository and is vendored.

**The repository comes first**. An app's or website's repository is created before any work on its design system begins, even when the design system is its first content, so design work never waits in a holding place: not a principal repository, a sources folder, a roster folder or a meeting room. The design system is one of a new app's first iterations, starting from what the app is and its goals.

The folder's layout, with the files that sit beside it, is drawn in [5.1](#51-the-design-system-folder-layout).

- **What the folder holds**: the tokens' source, or their export; [the components document](#44-the-component-library); [the design book](standard-design-levels.md#45-the-design-book), its design document and final boards together; and each view's copy under `projections/<name>/`, as [Projections](#411-projections) sets. Names inside the folder other than `projections/` are the repository's to choose.
- **The runtime token file** stays where the code reads it, declared as `tokens`. Where the tokens are generated, as Tessera's `tokens.json` writes CSS, their source sits in the folder and the runtime file is its build. Where the runtime CSS is itself the source, the folder holds its export, refreshed from it and never edited, so each value is stated once.
- **The other homes stay where their own skills expect them:** the design guide under `docs/guides/<audience>/`, Design Specifications under `docs/specs/` and Design Decision Records under `docs/decisions/`. The guide and the folder name each other; the others name the folder rather than repeating it.
- **No key declares the folder.** The audit finds it by its path, as [Configuration](#412-configuration) sets.

[Back to contents](#contents)

### 4.2 The token source

The token source is the canonical home of every design value: colour, type, spacing, radius, shadow, motion and breakpoints where the platform allows. Every other artefact, including the design guide, names a token and never repeats its value, because a repeated value drifts the first time the token changes. A value the token source does not yet hold may be stated in the guide until it gets a token; colour always has one.

- Values are composed, not listed, wherever the platform allows it: a theme supplies hue and chroma anchors, a mode supplies lightness steps, and each colour is computed from them, so a theme or mode cannot drift on one token alone.
- A colour that carries meaning, such as a status or a category, belongs to a meaning palette that does not change with the reader's chosen theme.
- A categorical palette, one colour per category, assigns numbered slots. The category's registry names its slot and a short text code, and the code appears wherever the colour does.
- Type is named by role, never by raw size, with the roles of Canon's [type scale](https://github.com/knowledgeislands/packages-canon/blob/main/docs/foundations/type-space-size-edge.md#type). A library with its own scale maps onto those roles: Tessera's smallest text and its muted small text map to Canon's two smallest roles, caption and label.
- A repository with several token files declares each one. A generated token file is acceptable when its generator is the declared source.
- The token source is CSS custom properties. The W3C Design Tokens Community Group format (DTCG) is an allowed upstream form where a generator writes the CSS from it, as Tessera's `tokens.json` does; it is not required, and no repository moves to it until a tool needs it.

[Back to contents](#contents)

### 4.3 The design guide

The design guide is the practical how: the rules a maintainer follows to design or change a page so it looks and behaves like the rest. It is an ordinary guide under `ki-guides`, in the audience folder of the people who build the interface, usually `docs/guides/developer/`, and listed in the collection's `docs/guides/README.md`. A product with several distinct surfaces may keep one guide per surface.

`ki-guides` audits the guide's form alongside this skill: its outcome-first opening, its audience folder and its self-containment. So the guide names a Decision Record or Specification by its identifier and never links it, links sibling guides freely, and links any code it explains, such as the token source and the check scripts. This skill audits what the guide says, not how it is shaped.

The guide states current rules in the present tense. It holds no history and no rationale beyond the one clause a reader needs to apply a rule well; the reason lives in a Decision Record the guide may name. It repeats no token value. A guide's sections follow the reader's work, and a complete guide covers:

1. **Principles** - the few rules every page follows, each one checkable or reviewable.
2. **Colour** - which tokens to use for chrome, meaning and selection, and how a categorical palette is assigned.
3. **Type** - the scale by role, weights and numeric styles.
4. **Layout** - page structure, widths, breakpoints and spacing.
5. **Components** - the reusable pieces: the components document that lists them, and when to reach for each level.
6. **State** - how each state is shown, with its second, non-colour carrier.
7. **Interaction and accessibility** - keyboard, focus, roles and touch targets.
8. **Enhancement** - what is rendered without script and what script adds.
9. **Words** - the voice and terms of interface text.
10. **Before you merge** - the checks and the manual review a change needs. Where the collection has a definition-of-done guide, this section holds the design steps only and that guide links it.

A section the product does not need may be left out. [The guide skeleton](../assets/design-guide.md) gives the headings without content.

[Back to contents](#contents)

### 4.4 The component library

A **component library** is the set of reusable parts an interface is built from. It is the industry's word, used here in place of "UI kit". A **web component library** is one built as custom elements that any page uses by its tag, as Stoa's `<stoa-header>` and `<stoa-command-bar>` are; how it is packaged, shown in a Storybook and described by its custom elements manifest is `ki-repo-packages`' concern. A library whose parts are functions inside one application, as the Cairn Wayfinder's are, is a component library too.

Every component library sorts its parts by atomic design into six levels, each with a one-sentence test for whether a part belongs there:

| Level | Holds | Belongs here when |
| --- | --- | --- |
| Tokens | The design values, from the token source | It is a value, not an element |
| Atoms | The smallest parts, each one element that does one thing | It knows nothing of the product's model and cannot be split into smaller parts |
| Molecules | A few atoms working together as one control | It has a single job that needs more than one atom |
| Organisms | A distinct section of an interface, built of molecules and atoms | A reader would name it as a section, such as a top bar, a table or a command palette |
| Templates | The frame a page sits in: its regions, with no content | It lays out regions without filling them |
| Pages | A template filled with real content | It is one screen a reader visits |

These levels are used everywhere a component library is described or built.

Each library keeps one **components document**, with a table for each level and one row for each component: its **signature**, what it **owns**, what it **does not own**, and its **hand-offs**, the parts it gives work to or takes work from. A signature is the contract later work builds to: names may be added, but not change meaning. The Wayfinder's [component library](https://github.com/knowledgeislands/apps-cairn.local/blob/main/docs/design/design-system/wayfinder-components.design.md) is the model. The document lives in [the design system folder](#411-the-design-system-folder), and the design guide's Components section names it.

The names in the components document are the code's names, and every design board names the same parts at the same levels, as [the design levels](standard-design-levels.md#42-names) set out. A part that fits no level, or two, is a question for the owner, recorded in the components document until it is answered.

[Back to contents](#contents)

#### 4.4.1 Capture overlays

A **capture overlay** takes a picture or text from the page and sends it on, as the Wayfinder's Mark up does. It must open fast and must never send to the wrong place. Four rules follow.

1. **Open without waiting for discovery.** Asking for the picture and finding the places it can go (bot discovery) run side by side. The overlay opens as soon as the picture is ready. A slow or failed listing never delays or blocks the opening, and the overlay may show an empty list for a moment.
2. **Send is available only when it is safe.** Until the listing has given at least one target and one is chosen, Send is shown as unavailable and says why. The target is checked against a fresh listing at the moment of sending. A target that is gone stops the send and says so. Copy and Cancel stay available throughout.
3. **Record the stage timings.** Each opening writes one log line with the time of each stage, from the request to a usable overlay: picture taken, listing returned, overlay shown. The line holds stage names and milliseconds only, never image or text content.
4. **Say what is not known.** A report on opening speed gives the measured stage timings before and after a change, from a real click on an installed build. It says plainly how much of the delay the numbers explain. Headless runs and source review do not count as the real click.

Atrium's own capture component is designed by its owner and is not set here.

[Back to contents](#contents)

### 4.5 Shells and their state

An interface is designed from its shells inwards, like an onion, and each shell is designed in its own right. The shells and their parts take the names of Canon's [frame](https://github.com/knowledgeislands/packages-canon/blob/main/docs/frame/_index.md). For an application window with tabs, such as the Wayfinder, the shells are:

1. the App Frame, the window;
2. what belongs to the whole window: the App Header, with its Tab Strip and Trailing Controls;
3. a Perspective Frame for each open tab, one kind for each kind of perspective, with its Sidebar;
4. the Page Frame, the page chosen in that Sidebar's navigation: its Page Header, Body, Footer and Side Tray;
5. then the organisms inside the Body, their molecules and their atoms.

A website's onion is shallower: the site's Header, Sidebar and Footer, then the Page Frame, then its content. Two rules follow from the onion:

- **One frame, different contents.** Every tab, or every page, keeps the same parts in the same places. What the frame holds changes, above all its Sidebar; where its parts sit does not.
- **Each shell says what state it owns:** the window, a tab or a page. That decides what survives switching tabs, leaving a page and restarting.

Shells sit at the templates level of the component library. On [the annotated board](standard-annotated-board.md#42-region-codes) they take the `S` codes, numbered from the outside in.

**Five page templates**. A Page Frame's Body takes one of five page templates: list with reading pane, register, record, dashboard and document. Nothing else is a page template:

- Settings keeps its [sectioned card](#453-settings-cards) and is not a sixth.
- The Perspective Frame, the Side Tray and the Bottom Tray are not templates: the first is a kind of frame, the other two are edge treatments.
- A bladed page is a list with reading pane that uses [the Blades pattern](#455-blades).
- The retired picture page is a Body pattern.

**One Sidebar**. Every component library has one Sidebar part, with the rail as its collapsed mode; Stoa's Side Menu is that part, not a second one. A Blade is never a collapsed Sidebar.

**A Page Frame is a page**. The name Page Frame means only the page chosen in a navigation, never a site-wide frame; a site's Header keeps the name Header. A site maps its regions onto the frame's parts: its Header to the Header, its main region to the Body, a start-side menu to the Sidebar, an end side to the Side Tray only where the page has an inspector, and its page foot and site footer to the Footer.

[Back to contents](#contents)

#### 4.5.1 Page chrome

The **page chrome** is the page header of the page frame: one row holding the page's title and every control it has. There is no separate page bar.

1. **The header holds the title and every control.** Every page's header shows its title or marker at the left and its action buttons, lenses, filters, selectors and viewing controls, including reading options, filling from the right as [rule 8](#482-the-review-checklist) orders them, in one row at the same height as the navigation header. There is no page-title subtext.
2. **No page bar.** Nothing sits between the header and the page body. Text-only lines, such as a description line, a "Read HH:MM" time and freshness text, are removed, not moved; metadata, status and counts the reader needs sit in a card in the page body. Nothing is shown twice, and nothing is merely hidden to make the header conform. The status line is a part of the frame, not of the page; Atrium's page bar line is not the status line, and a page bar never returns as one.
3. **One definition.** The shared component library draws the header, and an app uses it and never draws its own; the library offers no page bar. The header's interface takes no line or status fields, so an app that still sets them fails to build and must migrate on purpose.
4. **Changing content refits.** Late or changing titles, metadata and controls cause the header to refit at the current width, without losing controls, their state or keyboard focus. A fit made before content arrives is not enough.
5. **The narrowest supported width keeps every control available.** Overflow and More preserve the actions and controls that no longer fit, with keyboard access and visible focus. The title row keeps its height; clipping or hiding a control without an available route to it is a gap.
6. **Every state keeps the contract.** Empty, loading and error pages, and pages shown in a sheet, follow the same header rules. Unrelated actions remain available as content changes state.
7. **Evidence covers every page.** A migration review lists every page in each app and records its own rendered result, including a title-subtext audit. Light-mode screens show the header beside the navigation header at the supported widths reviewed; checks and interaction evidence cover late content, narrow overflow, keyboard focus and the states above. The guide names the mechanical checks for deterministic rules under [4.9](#49-checks); source review or one representative page cannot stand for every page.
8. **Release, migration and delivery are separate facts.** The review identifies the shared library release, the app revision and dependency that migrated, and the version actually delivered or installed and shown in the evidence. A shared release does not prove app adoption, and an app build or install does not prove its pages conform. Unseen pages, untested states and an unknown installed version stay explicitly unverified.

**No shadow in the chrome**. The page header, like every edge between parts of the frame, ends on a rule line, never a shadow, as [rule 6](#482-the-review-checklist) sets. A layer over the page, such as a flown-out [side tray](#452-side-trays), is the one exception and may cast a shadow; nothing else may.

What a document puts in its own title is set in [the format standard](../../../keystone/ki-authoring/references/standard-formats-format.md#42-front-matter).

[Back to contents](#contents)

#### 4.5.2 Side trays

An Atrium app uses the shared tray layout rather than building a second inset or action row around it. The library's [tray contract](https://github.com/knowledgeislands/packages-atrium/blob/main/packages/atrium/README.md) owns the slots, footer option, inset token and DOM checker; apps adopt that release rather than copying its CSS or checker.

1. **Only shared slots.** Put tray content in Atrium's body and section slots, and action bars in its footer slot. The app supplies content and controls; it does not append an alternative action bar beside or below the body.
2. **One shared inset.** Head, body, sections and footer share Atrium's horizontal inset. No app-set padding, margin, negative offset or local inset override substitutes for it, even using a copied library token. Content's own internal spacing does not move the slot's outer edge.
3. **Every use is covered.** Keep an app-owned inventory of every tray factory and fill site, including shared wrappers, with each site's content, actions, applicable states and test. A single example or an audit of the factory alone does not establish that all fills conform. A site without evidence stays unverified.
4. **Run the shared check where it can run.** Render each fill fixture and run the shared DOM checker documented by the adopted Atrium release in the app's own tests, following that release's tray contract. Verify the export exists in the adopted release before naming an import or claiming it ran. It reports direct app content, actions outside the footer, inset overrides and missing slots; the app does not reimplement those rules. Record the checker release, fixture and runnable command for every inventory row. If the required checker is not yet released or the app cannot run it, name that gap rather than reporting a pass.
5. **Check what the DOM cannot prove.** At 1280 and 1600 px, compare the actual head, body and footer content edges, including a tray with actions, scrolling content and a resized or pinned tray where supported. Source scans or a check limited to inline styles cannot prove absence of stylesheet overrides or correct computed alignment. Late content and page changes keep the same slot contract; unsupported widths are not tested.
6. **One rule line at the edge.** A pinned tray meets its neighbour on one rule line, never a shadow or a double line. A flown-out tray, a layer over the page, is the one exception to "never a shadow" and may cast one; the exception covers layers over the page only.

[Back to contents](#contents)

#### 4.5.3 Settings cards

Every Settings page uses Atrium's shared sectioned settings card, including its own app-specific settings. The app supplies the content and owns saved values; the library owns the card's layout and paint.

- **One shell:** one raised surface with a thin boundary, a header containing a bold title and short explanation, distinct padded body sections separated by rules, and a quiet footer note only where needed. Reuse the library's surface, rule, boundary, ink, muted ink, accent, radius, spacing and type tokens; never approximate the card with an app-owned dark panel or different padding.
- **One gap:** neighbouring cards use the shared 18 px spacing token, `--atrium-space-9`, without per-page variations.
- **Legible controls:** keep readable control edges and a clear primary action. Section headings and explanations belong in the card, never as page-title subtext, which no Settings page carries ([review checklist](#482-the-review-checklist), rule 5).
- **One row badge:** a setting not yet settled carries the badge Proposed in its row, beside its name. Proposed is the only status that takes a badge in a row; no other status has one.
- **Conformance:** inventory every Settings page and compare its actual cards with the agreed reference at 1280 and 1600 px. Check the shared surface, section boundaries, insets, gap and control legibility point by point under [the build comparison](#48-design-work-from-brief-to-rule). Include Atrium’s Day and Night colour modes when colour, theme or layout changes. One correct Appearance card does not prove the rest of Settings conform.

[Back to contents](#contents)

#### 4.5.4 Hover cards

The shared pattern is a **hover card**, not a rich tooltip. Every header item and every named entity uses the appropriate Atrium hover-card variant, rather than an app-specific floating panel or an ordinary tooltip with controls in it.

- **Shared shell:** use Atrium's `createPopover`, interactive mode where it contains links or controls, and its raised surface, boundary, shadow, radius, type and spacing tokens. Interactive cards have a named group. Keep the card within the viewport at both supported desktop widths.
- **Named entities:** the agreed entity variant is about 320 px wide, with a small pointer towards its trigger. The header gives the full name and actual source kind; an entity category may be secondary but does not replace the kind. One short sentence explains it. Label Holder and State, showing unknowns honestly; a ruled footer holds the Open link bound to that entity's stable identity. A change and a work record are different objects and are named accordingly.
- **Header usage meters:** retain the same shared shell and behaviour but allow the meter's width and gauge/account-row layout. A trigger click goes directly to Accounts when that perspective is enabled. A card containing focusable actions is interactive.
- **Reachable content:** open on keyboard focus, stay open while the pointer crosses from trigger to card, let focus reach Open or other controls, and close with Escape. A hover card does not disappear while its own content is being used.
- **Conformance:** inventory the header items and named-entity renderers, check the appropriate variant and binding for each, and exercise pointer transfer, keyboard focus and Escape. Compare the rendered shell, wrapping and edge placement at 1280 and 1600 px, adding Atrium’s Day and Night colour modes when colour, theme or layout changes. A still picture alone does not prove the interaction.

[Back to contents](#contents)

#### 4.5.5 Blades

A **Blade** is a drill-in panel of Canon's [Blades pattern](https://github.com/knowledgeislands/packages-canon/blob/main/docs/patterns/blades.md): opening something slides a new panel in beside the one it came from. It is never a collapsed Sidebar.

1. **Escape closes the topmost Blade**, the last opened.
2. **Focus follows the Blade.** Focus moves into a Blade when it opens and returns to the control that opened it when it closes.
3. **Three deep at most.** Where a drill-in would open a fourth Blade, the outermost Blade's content is replaced by the next, or a Page Frame opens instead; a fourth Blade never opens.
4. **Conformance:** open a trail three deep by keyboard, try a fourth drill-in, then close the trail with Escape, checking at each step where focus lands.

[Back to contents](#contents)

### 4.6 Design Specifications

A design rule becomes a Specification when it is a stable, verifiable behaviour that something outside the guide depends on: a contrast threshold across every theme and mode, a rule that no meaning is carried by colour alone, a rule that a page's content is complete without script, or a keyboard behaviour. Its verification names the check that proves it. A rule that is only a convention for maintainers, such as a spacing step, stays in the guide.

Do not write a speculative design Specification to make the system look complete. Where a guide rule has no Specification and something depends on it, route the gap to `ki-specs`.

[Back to contents](#contents)

### 4.7 Design Decision Records

A design decision gets a Decision Record when a future maintainer could reasonably undo it without knowing why it was made: how tokens are composed, why a category keeps its colour across themes, why a provisional status is never drawn solid, or why content is rendered at build time.

- Use `ADR-` for the structure of the design system: token architecture, theming axes, the component model.
- Use `PDR-` for how the product presents itself to its users: state encodings, density, what is shown first.
- Before writing one, find the record that already owns the concern and refine it in place. A record states the decision as it stands, without rejected options, history or a link to working material; `ki-decision-records` owns its shape.

[Back to contents](#contents)

### 4.8 Design work, from brief to rule

A design question that changes what readers see is shaped as every design is, by `ki-design`'s [loop](../../../keystone/ki-design/references/standard-design.md#42-how-a-design-is-shaped): the brief, the options and the review, which that standard sets and this one does not repeat. This section keeps only the steps a visual design takes through this skill's own files: the board it starts from, the levels its options are drawn at, and the homes it ends in.

0. **Review.** Before the brief, the owner reviews the interface on its [annotated board](standard-annotated-board.md), a projection refreshed from the running interface, and quotes its labelled regions. The findings become the brief.
1. **Options at three levels.** The options are drawn at [three levels](standard-design-levels.md), information architecture, wireframe and mock-up, each agreed before the next, on the real tokens and the real data, and placed on the board beside the screenshot they answer. `ki-design-inspiration` may supply references. The owner's choice and its reasons are recorded in the work record's Discussion.
2. **Build.** Before any page or feature in an Atrium app is built, show its design as mock-ups at both 1280 and 1600 px and obtain the owner's agreement. Keep that agreed mock-up revision as the acceptance reference. Draw mock-ups from the app's real components, tokens and chrome, including Atrium wherever available, recording the app and library revisions. Mark anything not yet implemented as a proposal; do not hand-draw an approximation and then present it as proof of the existing component. Build the chosen design in the repository, then compare the actual build against the agreed mock-ups point by point at both widths, recording each match, difference and unverified point. A source review, a passing test or the builder's statement is not this comparison; a changed design goes back to the owner before it is treated as agreed. For app features, build quickly to the agreed mock-up and get the working result right with the owner first. Before that agreement, run only the checks needed for safe delivery; required legal, privacy, data-integrity and installer checks remain in force. Write the full tests after the owner agrees the working result, and track that follow-through in the work's steps until it is finished. Full-test authoring does not delay the first reviewable build. Except for a quick fix, below, before calling an app page or feature done, keep side-by-side mock-up/build images at both 1280 and 1600 px, a point-by-point difference list, and explicit sign-off by the independent visual reviewer named in the work record, who did not build the candidate; when that reviewer cannot sign within its budget, the backup signer named in the same work record before review, who also did not build the candidate, signs instead. Identify the agreed mock-up revision, actual app candidate and shared-library revision, theme and state. A library harness is not the consuming app; a full-app renderer with a stand-in bridge is labelled as such and is not native installed evidence. Any remaining difference is fixed or has an explicit owner-agreed exception recorded before sign-off; unseen pages stay unverified. Source acceptance and a passing test do not grant this visual sign-off. This rule lives here, not in bot bootstrap or identity files.
3. **Consolidate.** The outcome moves to its homes: new values to the token source, new rules to the design guide, new stable behaviour to a Specification, a new or changed decision to a Decision Record, and every new checkable rule to a check.
4. **Retire.** The brief, rounds, canvases and screenshots are working material. The option boards are not: each option not chosen goes into [the design book](standard-design-levels.md#45-the-design-book) with its standing, such as proposed, alternative or discounted, and stays listed in the repository's design catalogue, as `ki-design`'s [rule on where a design lives](../../../keystone/ki-design/references/standard-design.md#44-where-a-design-is-written-down) sets; setting it aside never deletes it. Once consolidated, the rest of the working material is not kept as documents: the work record that summarised it is pruned with the rest of the roadmap, and Git history keeps it. The final boards of the chosen design are not working material: they move, renamed by level, into [its design book](standard-design-levels.md#45-the-design-book), beside its design document. The annotated board itself stays, because it is a projection rather than working material; its next refresh shows the built design, and the mock-ups leave it.

**Agreed decisions are drawn against the build**. Once a decision is agreed, its drawing follows the build rather than leading it: the agreed design is built, and any drawing of it after that is drawn against the build and checked with it. Drawings ahead of the build are for open choices only, drawn side by side for the owner. It holds for design work in a meeting or out of one; in the first design meeting, drawings ahead of an agreed build held the build up.

**The gate is matched to the risk to layout**. A new page or feature and any structural layout change, such as moving controls between strips or removing one, take the full visual gate above. A quick fix is a change to text, a token or a single component, on one page or on every page; the owner's mark-up stands as its design. It ships without waiting for the sign-off: the builder builds it, the housekeeper installs it, and the owner checks it live, and the row reaches Signed off only after the batch's independent sign-off, which is its Checked. Until that is given the row stays at Released and its follow-up reads "batch check owed", then the sign-off clears it and records who and when (`ki-work-package`'s [work documents](../../../work/ki-work-package/references/standard-work-package.md#work-documents) set the stages). A batch finding returns the row to Built. The line is risk to layout, never the number of pages.

**The independent sign-off is the Checked stage**. It includes the mock-up match, [rule 12](#482-the-review-checklist): the builder attaches the side-by-side shot before Built, and the reviewer repeats it. The visual reviewer's sign-off above is what moves a feature row in the package's work document to Checked, and a builder's statement or a passing test moves nothing.

**The review process lives in this standard**. Canon's [sign-off pattern](https://github.com/knowledgeislands/packages-canon/blob/main/docs/patterns/sign-off.md) covers the interface only: the card that offers a decision and the words of its actions. The review of a change, review rules 7 and 12 with the mock-up match and the layout pin test, is set here and not in Canon. The Wayfinder and Compass agree their sign-off wording; where one differs, the difference is a recorded exception or a correction fed back, as [Canon's deviation rule](#414-canon-the-common-design-system) sets.

**A pattern is fixed once, in its owner**. When a mark-up exposes a pattern seen on several pages, such as the place of a control or an icon, sort it first: Atrium, Atrium specialised for one app, or one app. Fix it once in its owner and sweep every page that uses it, never page by page. A structural pattern fix is never a quick fix.

**A visual claim names its evidence**. A claim about how a page looks says its data (a fixture or real data), its theme, its widths, and how many of the shots taken were viewed at full size. "No visible change" needs pair evidence: before and after shots of each page at both widths, in the same fixture, theme and state, compared by [`scripts/compare-pairs.ts`](../scripts/compare-pairs.ts), with the differing-pixel count recorded for every pair.

A design question about the shape of a Project or a model that several repositories share follows `ki-work design` instead. A small change that needs no options, such as applying an existing component, goes straight to build and consolidate; where it changes what the owner sees, it is a quick fix or takes the full gate, by the line above.

[Back to contents](#contents)

#### 4.8.1 Supported form factors

A product declares the form factors it supports, such as desktop or phone, with the widths each covers, in its design guide's Layout section or the design document that sets them. Every design and every piece of screen evidence for it, whether a board, mock-up, screenshot or review, is made only at those form factors and widths. A width the product does not support is not drawn, captured or reviewed, and its absence is not a gap.

**Atrium apps are desktop only.** The Cairn Wayfinder, Compass, Beacon and every other app built on Atrium are designed, built, checked, screenshotted and reviewed at desktop widths from 1280 px up, such as 1280 and 1600 px, and no phone or narrow-width view of one is made. The source is Atrium's [app design document](https://github.com/knowledgeislands/packages-atrium/blob/main/docs/design/app-ia.design.md#1-introduction). Stoa sites stay responsive.

[Back to contents](#contents)

#### 4.8.2 The review checklist

Every point the owner marks up or rules on that states a general expectation, rather than a one-off fix, becomes a named standing rule. The builder fixes it where marked and, as the pattern rule above sets, in its owner, then sweeps every page that owner serves, adds it below as the next numbered rule, and gives it a check under [4.9](#49-checks) wherever a machine can test it, such as in the app's headless walk; otherwise it stays a review step. The coordinator records the owner's mark-up and sees that the rule is written.

The independent visual reviewer runs every rule on every page the row changes before setting Checked; for a quick fix, the batch check runs them. A failure on a page the row changes returns the row to Built, and a failure on a page it does not change becomes a new row. Except for a quick fix, a change reaches the owner only when it passes every rule.

Each rule is one line: a bold name, the rule, how it is checked, and where it came from. Rules are numbered in the order they are added, never renumbered or reused. A rule the owner retires is struck through, with the reason and date added to its Source cell. The rules below are the seed set for Atrium apps; a repository's own guide holds any further ones that are only its own.

| Rule | Check | Source |
| --- | --- | --- |
| 1. **Skeleton first.** Every page that waits for data shows its skeleton at once, on first load, reload and in-app refresh. After about ten seconds without data, the skeleton gains a message that it is still working. | Load and reload the page with its data held back; the skeleton shows at once, and the still-working message shows after about ten seconds. | The owner's mark-up |
| 2. **Steady overlays.** Toolbar popovers and [hover cards](#454-hover-cards) hold steady from every approach: no blink, jump or re-render as the pointer moves onto or across them. | Move the pointer onto and across each from every side; the overlay neither blinks nor jumps. | The owner's mark-up |
| 3. **No repeated title.** No card title or first section title repeats the page title. | Compare the page title with each card title and the first section title; none repeats it, whole or as its opening words. | The owner's mark-up |
| 4. **Sections on cards.** Every section of the page body sits on a card; no heading or content sits bare on the page ground above or between cards. Page chrome is not a section. | Look at the page body; every section is on a card and nothing sits bare above one. | The owner's mark-up |
| 5. **No [Settings](#453-settings-cards) subhead.** No Settings page carries page-title subtext, a line of explanation under the page title outside any card, as on every page (4.5.1); each explanation sits in its card's header or section. | Open every Settings page; between the page header and the first card there is nothing but the first card. | The owner's mark-up |
| 6. **One header rule.** The navigation header and the [page header](#451-page-chrome) end on one bottom line in the lighter rule colour: the same colour, weight and style, at the same height, with no shadow. An app that recolours or restyles one header's rule alone fails. | Compare the computed bottom borders of the two headers on every page and see that they sit at one height with no shadow. From Atrium 0.115.1, `checkPageStructure` reports a head-rule problem when the borders' width, style or colour differ, in a browser only; confirm the vendored release exports it, and treat shadow and height as a review step. | The owner's mark-up |
| 7. **Shots before and after.** Every app change carries pair evidence, as [a visual claim names its evidence](#48-design-work-from-brief-to-rule) sets, for every page in its reach: every page for a change to Atrium, tokens, the shell or global styles, otherwise every page that imports a changed component or stylesheet, and every page where the reach cannot be shown. The reviewer compares the pairs with the agreed mock-up for the pages the row designs and with the page's signed baseline for every other page, before setting Checked; a difference the row did not intend returns it to Built. Each page has a **layout pin test**, a test in the app's headless walk that captures it at 1280 and 1600 px in a named fixture and fails on any pixel difference from its signed baseline, the shots taken when its row last reached Signed off. | List the pages in reach and how they were found; match each to a before shot (the last released revision, same fixture) and an after shot; confirm a pin test exists for each page signed off from 12 December 2026, a page signed off earlier without one being listed as owed, not failed. | The owner's mark-up |
| 8. **Header fills from the right.** The page header's controls fill from the right inwards: Refresh rightmost where the page has one, then the side tray toggle, then the reading-view toggle, then the page's other controls to their left, actions before viewing controls, with the title at the left. | Read each page header from the right: Refresh, tray toggle, reading toggle, then the rest; the app's headless walk asserts the order on every page. | The owner's mark-up |
| 9. **No second strip.** No page keeps a second strip under its header: its controls sit on the header, and text-only lines (a description line, a "Read HH:MM" time) and freshness text are removed. Refresh stays in the header. [4.5.1](#451-page-chrome) sets the same for every page. | Look under the page header of every page; nothing sits between it and the first card. | The owner's mark-up |
| 10. **Title case for names, sentence case for the rest.** Navigation links and page titles use title case: each principal word capitalised, the short joining words (a, an, and, at, for, in, of, on, or, the, to) lower case unless first. Card titles, labels, buttons, tabs, menus, tray titles, column headings, tooltips and body text use sentence case. Proper nouns and acronyms keep their capitals in every case, and a document shown under its own title keeps that title. | List every navigation link and page title, then every card title, label and button; each follows its case. | The owner's mark-up |
| 11. **Controls come from the design system.** A page's controls are the design system's own: a select is its select atom, a toggle or choice among two to five fixed values such as 7 d, 28 d, 84 d is a button set whose chosen button shows the pressed look, never a tab look with an underline (tabs only where they switch panels), every button in one bank is the same size, and every button, select, input and button set on a page has the library's control height. No page draws a bespoke control; a control the library lacks is added to the library first. Dense data follows the same parts. A table stays a table: on a narrow window its columns drop before it scrolls sideways, each screen declares which columns drop, and a test fails a screen that does not; this narrow-window rule is for Stoa sites and for panes beside a reading pane only, since Atrium apps start at 1280 px. A status chip is drawn as Atrium draws it, the role colour as an outline on the paper; a tag is `.atrium-tag`. The sort and filter caption is a control above the data, and the legend sits in a note below it. Page filters sit in the header's action bank and chart controls on the chart. The Tally Bar and the Page Filter, the page's text filter, are two named parts, never merged. | Inspect each control in the headless walk: it is a library component, no native select stands in for the select atom, choice groups are not tab-styled and show the pressed look on the chosen button, buttons in one bank share one size, and computed heights match. On each Stoa site and each pane beside a reading pane, each table screen declares its dropping columns, a screen without a declaration fails its test, and narrowing the window drops the declared columns before any sideways scroll. Chips, tags, caption, legend, filters, Tally Bar and Page Filter sit and draw as the rule sets. | The owner's mark-up |
| 12. **Built matches its mock-up.** A built feature carries the same visual aspects as its agreed mock-up before its row is set Built or Checked: the same page structure, regions and their order, controls and their kind, labels, states and relative emphasis. It need not be pixel-identical, but a missing, added or different aspect is a **miss**: a region, control, state or label the mock-up shows and the build lacks, one the build adds that the mock-up lacks, a control of another kind (a tab look for a button set, say), or an order or grouping that differs. The builder makes the check and attaches a **side-by-side shot** before setting Built; the independent visual reviewer repeats it, shot for shot at 1280 and 1600 px, before setting Checked. Any miss returns the row to Built, or keeps it there, with the misses listed; the only alternative is the owner's recorded agreement that the mock-up changes, after which the mock-up is redrawn. This review is set here, and Canon's sign-off covers the interface only, as [4.8](#48-design-work-from-brief-to-rule) sets. | Place the mock-up beside the built page at the same width, fixture and theme, one shot per state the mock-up draws; walk the mock-up aspect by aspect (regions, controls, order, labels, states) and tick each present in the build; list every miss. | The owner's mark-up |
| 13. **Controls are Atrium's parts, kept in focus.** An app draws each control below with Atrium's part for it and never by hand: no `details`/`summary` fold, no app-made chip, no `span` with `role="button"`, no hand-made notice line, no native `select`. Keyboard focus survives any redraw: a view that rebuilds its controls redraws through `redrawKeepingFocus`, so the focused control stays focused. `checkPageStructure` passes on every page without being quietened: no check turned off, filtered or its result ignored to make a page pass. A failure's tone and wording follow Canon's [failure pattern](https://github.com/knowledgeislands/packages-canon/blob/main/docs/patterns/failure.md), which holds them. | Inspect each page in the headless walk: every control in the table below is its Atrium part, none of the hand-drawn forms above is present, focus a control, trigger a redraw and see it keep focus, and see `checkPageStructure` run on every page with no check disabled and no problem tolerated. Confirm the vendored release exports each part before naming it. Fail a read and an action; each failure's tone and wording match Canon's failure pattern. | The owner's mark-up |
| 14. **Every deviation from Canon is recorded or fed back.** An app that uses [Canon](#414-canon-the-common-design-system) decides, for each way it differs from it, which of two it is: unique to the app, recorded as an approved exception in the app's guide, or a correction to Canon, fed back as a contribution, after which the deviation goes. There is no third case: a difference that is neither recorded nor open as a correction is a defect in the app. | List every difference between the app and Canon found on the pages in reach; each has an approved exception row in the app's guide (what, override, reason, approver, date, status approved) or an open correction in Canon's backlog or open issues. Atrium's `checkPageStructure` already fails a difference with no row; until Canon's `ds-deviation` check is built, the rest is a review step. | The owner's mark-up |
| 15. **A large or repeated deviation is flagged as a candidate kit component.** When an app builds something that departs a lot from [Canon](#414-canon-the-common-design-system), or the same deviation shows in more than one app, it is flagged as a candidate to become a component in the kit library and goes to the design-system maintainers for a decision, not left app-local. | Compare the exception rows of the apps in reach: a part an app drew itself that Canon and the kits do not offer, or an exception whose what and override match in two or more guides, has a flag naming the part, the apps and how far it departs, and a handoff to the design-system maintainers; until they decide it stays an approved exception. | The owner's mark-up |

The Atrium part for each control, from Atrium 0.130; the [Atrium README](https://github.com/knowledgeislands/packages-atrium/blob/main/packages/atrium/README.md) holds each part's options and API, which this table does not copy:

| Control | Atrium part |
| --- | --- |
| Choose one value from a list | `createSelect` |
| Choose among two to five fixed values, including rich and deselectable choices | `createChoiceGroup` |
| One on/off switch | `createToggle` |
| A set of on/off switches | `createToggleSet` |
| Single-line and multi-line text | `createTextField`, `createTextArea` |
| A tick box | `createCheckbox` |
| An inline note, a notice | `createNote`, `createNotice` |
| A failed read, an empty list (`compact` for a small one) | `failedState`, `emptyState` |
| A row that acts when pressed | `createRowButton` |
| A fold that shows or hides content | `createDisclosure` |
| Redraw a view without losing keyboard focus | `redrawKeepingFocus` |

[Back to contents](#contents)

### 4.9 Checks

A design rule that a machine can check has a check, and the guide's merge section names it. Rules that need a person are listed there as review steps. Checks fall into four groups:

- **Token checks** - contrast for every text and non-text pair in every theme and mode, hue held across modes, every colour mix measured or recorded with a reason, every categorical slot covered, and no theme or mode changing layout, which `ki-repo-website-content` already requires of a content site.
- **Content checks** - the page's facts and links are present without script; a registry and its rendered pages agree.
- **Behaviour checks** - keyboard operation, focus handling and an automated accessibility scan of each view.
- **Visual checks** - screenshots of key pages across themes, modes and [supported widths](#481-supported-form-factors), compared on change; evidence for one change is light mode at the width the change is for, and the rest only as the [review standard](../../../keystone/ki-authoring/references/standard-review.md#44-a-findings-shape) sets.

A repository declares the files that hold its design checks. A check that cannot run in the repository's own test or check commands is a review step, not a check.

[Back to contents](#contents)

### 4.10 The floor

Every design system that adopts this standard meets four requirements, whatever it looks like:

1. **One home for values.** Every design value comes from the token source.
2. **Readable contrast.** Text meets WCAG 2.2 AA (4.5:1, or 3:1 for large text) and meaningful non-text marks meet 3:1, in every theme and mode the product offers, and a check proves it.
3. **Meaning is never carried by colour alone.** Each meaningful colour has a second carrier: a word, a code, a shape or a line style.
4. **Keyboard parity.** Everything a pointer can do, a keyboard can do, with visible focus.

Met in practice on the Cairn Wayfinder and its marks: a mark's second tone meets 3:1 against every ground it sits on, white and the page tint alike; a tinted edge is a non-text mark too, and a chip edge at 35% of its link colour failed 3:1 where 55% passed; and where hues already carry categories round the whole wheel, a magnitude such as heat is shown as lightness, not as another hue. The commits that show each case are listed in [5.4](#54-worked-evidence-for-the-floor).

[Back to contents](#contents)

### 4.11 Projections

Every view published outside the repository is a projection: a cloud artifact, a canvas or a design-system artifact is only a published view of the files that [4.1](#41-where-design-knowledge-lives) makes the source of truth, refreshed from them and never edited as the source. It holds for every artifact and canvas, not only the design system. There are three kinds:

- **Projections of the system** - a design-system artifact, a Figma library or a design canvas of components is refreshed from the token source and the guide.
- **Projections of other artifacts** - a canvas of boards, a page or a deck published from files kept in the repository it serves is refreshed from those files.
- **The annotated board** - an interface with readers keeps an [annotated board](standard-annotated-board.md): screenshots of each view and shell state as built, with labelled regions. Its source is the running interface, and it is refreshed from it whenever the interface's code changes.

The guide names each projection of the design system. Every view records its url, type, publishing account and the source revision it was last refreshed from, so the guide holds no state that dates: a view of the design system in its copy's index, as below, and a view of another artifact in the same record beside that artifact's files. A projection that disagrees with its source, the token source, the artifact's files or what the interface draws, is stale, whatever its date.

**Each view's copy**. A projection of the system published outside the repository, such as a design-system artifact or a canvas, keeps its copy in the [design system folder](#411-the-design-system-folder) under `projections/<name>/`, as last published or exported, with an `index.json` recording its url, type, publishing account, source revision, and when and by whom it was last published, so that a reader can tell which account may republish it and which source it was last refreshed from. Where the view came from a design tool's export, the index extends that export's own record, as [5.2](#52-a-views-index) lists.

**Who republishes a view**. A view belongs to one account and the files are the one source, so only a seat in the view's own account republishes it, and every other seat works through the files:

- Every seat, in any agent host and any account, works from the design system's files, never from an artifact in another account.
- A view is republished only by a seat in the account its index names. Every other seat changes the files and asks that seat to republish.
- A view no working seat can reach is republished fresh from the files in a reachable account, and the old view is retired once the owner has checked the new one; it is not migrated.
- An edit made in a view, such as on a canvas, is brought back into the files before any republish, so no edit or comment lives only in the view.
- How each kind of seat reaches the files is being trialled from every agent host and is not yet set here.

**The way out of an account**. An artifact's files leave the cloud account that holds them only by being written to disk, into the repository or its sources store, by one of two routes:

- a session in that account writes the files straight to local disk, through a desktop bridge to the machine's files;
- a session signed in to that account reads its own artifact back as files and saves them locally.

Never publish an artifact for another account to read: a seat in another account cannot open or export it as files, and it would be a second source.

[Back to contents](#contents)

### 4.12 Configuration

A repository declares the skill and its locations in `.ki.toml`, under `[skills.ki-design-system]`, so that the audit knows where its design values, guide and checks are. The three keys are `tokens`, the token source files, repository-relative, at least one; `guide`, the design guide, a Markdown file below `docs/guides/<audience>/`; and `checks`, the files that hold design checks, at least one. All three keys are required, and no other key is recognised. [The design system folder](#411-the-design-system-folder) takes no key: the audit finds it by its path, `docs/design/design-system/`. An example block and the key table are in [5.3](#53-the-configuration-block-and-keys).

[Back to contents](#contents)

### 4.13 Judgment boundary

The checker can prove that the declared files exist, that the guide names its token sources, that the guide repeats no literal colour value, that the design system folder exists, and that each view's copy under it has an index naming its account. It cannot prove that knowledge sits in its right home, that the component library sorts its parts by level with one row for each, that each shell owns its state, that the floor holds on every page, that every checkable rule has a check, that working material has been consolidated and retired and a chosen design's final boards kept in its book, that no view was edited as the source, that a view was republished only from its own account, that an artifact's files left its account only through the disk, or that the annotated board shows the interface as it now draws, or that design work and its screen evidence keep to the product's supported form factors, or that every page passed the review checklist before Checked, or that a capture overlay opens without waiting for discovery, offers Send only when safe, logs payload-free stage timings and reports its speed with honest limits. Review asks those questions, page by page and rule by rule.

[Back to contents](#contents)

### 4.14 Canon, the common design system

[Canon](https://github.com/knowledgeislands/packages-canon) is the common design system of Knowledge Islands, as documents only: principles, token names, the shell glossary, interaction, accessibility, the content style guide, patterns, and deviation and contribution. Stoa, Atrium and Tessera are its peers and cite it. This standard keeps the method, the floor and the review checklist; for principles, names and patterns it cites Canon and does not repeat them, and an app's guide cites Canon for them in the same way.

1. **Canon is the source for principles, names and patterns.** A guide, mock-up or review that needs the name of a shell part, a token, an action or a pattern uses Canon's, and links to it rather than copying it.
2. **A deviation is one of two things**. An approved exception is recorded in the app's own guide, one row each with the app, what differs and the Canon section it departs from, the override, the reason, who approved it and when, and a status of `proposed`, `approved` or `ended`; only `approved` takes effect. Or it is a correction, fed back to Canon through its contribution route, after which the deviation goes. [Review rule 14](#482-the-review-checklist) is the named check; Canon's `ds-deviation` check is described there and not yet built.
3. **A large or repeated deviation is a candidate component**. Something an app builds that departs a lot from Canon, or the same deviation in more than one app, is flagged as a candidate to join the kit library and goes to the design-system maintainers, who decide whether it becomes a kit component, stays an approved exception or goes; it does not stay app-local by default. [Review rule 15](#482-the-review-checklist) is the check, and Canon's `ds-deviation` report is to list repeats across apps when it is built.
4. **Where this standard and Canon disagree, neither wins here.** The disagreement is added to Canon's open issues for the owner, and the standard is changed only on the owner's answer.

[Back to contents](#contents)

## 5. Reference

### 5.1 The design system folder layout

The layout that [4.1.1](#411-the-design-system-folder) sets, with the files that sit beside the folder:

```text
<site repository>/
  .ki.toml                              [skills.ki-design-system]: tokens, guide, checks
  <runtime token file>                  where the code reads it, such as apps/site/src/assets/css/tokens.css
  docs/guides/developer/site-design.md  the design guide, with the other guides; names the folder
  docs/design/design-system/            the one home of the site's design system
    <token source or export>
    <the components document>
    <the design book: its design document and boards, by level>
    projections/<name>/                 each view's copy, as last published or exported
      index.json                        url, type, account, source revision, when and by whom
```

[Back to contents](#contents)

### 5.2 A view's index

Each `projections/<name>/index.json` records the view's url, type, publishing account, source revision, and when and by whom it was last published. Where the view came from a design tool's export, the index extends that export's own record, such as the canvas, export time, author and each board's SHA-256.

[Back to contents](#contents)

### 5.3 The configuration block and keys

An example declaration:

```toml
[skills.ki-design-system]
tokens = ["apps/site/src/assets/css/tokens.css"]
guide = "docs/guides/developer/site-design.md"
checks = ["apps/site/scripts/check-contrast.ts", "apps/site/tests/calendars.test.ts"]
```

| Key      | Type             | Meaning                                                                 |
| -------- | ---------------- | ----------------------------------------------------------------------- |
| `tokens` | list of paths    | The token source files, repository-relative; at least one              |
| `guide`  | path             | The design guide, a Markdown file below `docs/guides/<audience>/`       |
| `checks` | list of paths    | Files that hold design checks; at least one                             |

[Back to contents](#contents)

### 5.4 Worked evidence for the floor

The commits behind the examples in [4.10](#410-the-floor):

- a mark's second tone meets 3:1 against white and the page tint alike: store `412dc33b`, `e3123d2d`;
- a chip edge at 35% of its link colour failed 3:1 where 55% passed: Wayfinder `700360ad` to `ae0e3a9d`;
- a magnitude such as heat shown as lightness, not as another hue: Wayfinder `a6c7153b`.

[Back to contents](#contents)
