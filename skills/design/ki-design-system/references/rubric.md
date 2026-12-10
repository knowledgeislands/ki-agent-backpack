---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — repository design-system knowledge

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-design-system --write`.

Line-by-line criteria for auditing ki-design-system. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)
- [DSYS — design system](#dsys--design-system)

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic

## DSYS — design system

→ [standard](standard-design-system.md#41-where-design-knowledge-lives)

A repository's design knowledge sits in its homes and stays true through checks.

- **DSYS-1 [M] — the declaration is valid and its token sources exist** — `[skills.ki-design-system]` in `.ki.toml` declares `tokens`, `guide` and `checks` and no other key, and every declared token source is a regular file inside the repository. (standard-design-system.md#412-configuration, standard-design-system.md#42-the-token-source)
  - _Remediation:_ diagnostic — Declare `tokens`, `guide` and `checks` under `[skills.ki-design-system]`, remove any other key, and point `tokens` at the files that hold the design values, then rerun the audit.
- **DSYS-2 [M] — the design guide is a guide in an audience folder** — The declared `guide` is a regular Markdown file inside the repository, below `docs/guides/` in an audience folder. (standard-design-system.md#43-the-design-guide)
  - _Remediation:_ diagnostic — Write the design guide in the audience folder of the people who build the interface, such as `docs/guides/developer/`, from the skill's guide skeleton, declare its path as `guide`, then rerun the audit.
- **DSYS-3 [M] — the declared design checks exist** — At least one design check is declared as `checks`, and every declared check is a regular file inside the repository. (standard-design-system.md#49-checks)
  - _Remediation:_ diagnostic — Add at least a contrast check over every theme and mode the product offers, declare the files that hold design checks as `checks`, then rerun the audit.
- **DSYS-4 [M] — the guide names its token sources** — The design guide names every declared token source, by its repository path or its file name, so a reader knows where each value lives. (standard-design-system.md#43-the-design-guide, standard-design-system.md#42-the-token-source)
  - _Remediation:_ diagnostic — Name each token source in the guide's opening or Colour section, then rerun the audit.
- **DSYS-5 [M + J] — the guide repeats no literal colour value** — The design guide contains no hex colour and no colour function whose first argument is a number; it names tokens, whose values live in the token source. (standard-design-system.md#42-the-token-source, standard-design-system.md#43-the-design-guide)
  - _Remediation:_ diagnostic — Replace each literal colour with the name of the token that holds it, adding the token first where none exists, then rerun the audit.
  - _Evidence scope:_ Each value DSYS-5 reports, read in its sentence or code block.
  - _Review prompt:_ Does the value repeat what a token holds, or is it an illustration that names no token, such as a colour in a third-party example the guide quotes?
  - _Outcomes:_ conforming; gap
  - _Conforming guidance:_ A repeated value is a gap: name the token instead. An illustration that names no design value is conforming; prefer rewriting it to name a token where one exists.
- **DSYS-6 [J] — each kind of design knowledge sits in its home** — Values live in the token source, practical rules in the design guide, stable behaviour that something depends on in a Specification, rationale in a Decision Record, and future design work in a work record; nothing is stated in two homes. (standard-design-system.md#41-where-design-knowledge-lives)
  - _Evidence scope:_ The token sources, the design guide, design Specifications, design Decision Records and open design work records.
  - _Review prompt:_ Does the guide carry rationale, history or values that belong elsewhere? Does a Decision Record restate guide procedure or list rejected options? Is there stable, verifiable design behaviour that something depends on with no Specification? Is anything said in two homes?
  - _Outcomes:_ conforming; move; gap
  - _Conforming guidance:_ Move each misplaced statement to its home, preserving the conclusion before removing the source, and route a missing Specification to `ki-specs` and a missing decision to `ki-decision-records`. Do not change what the interface does.
- **DSYS-7 [J] — the floor holds and every checkable rule has a check** — The interface meets the floor: one home for values, readable contrast proved by a check in every theme and mode, meaning never carried by colour alone, and keyboard parity. Every rule in the guide that a machine can check has a check its merge section names. (standard-design-system.md#410-the-floor, standard-design-system.md#49-checks)
  - _Evidence scope:_ The interface's pages in each theme, mode and width it supports, the design guide and the declared checks.
  - _Review prompt:_ Does every meaningful colour have a second carrier? Can every action be done with the keyboard, with visible focus? Does the contrast check cover every theme and mode offered? Which guide rules could a machine check but do not have a check?
  - _Outcomes:_ conforming; gap
  - _Conforming guidance:_ Record each floor failure as a gap against the page and the rule. For each checkable rule without a check, add the check or list the rule as a review step in the guide.
- **DSYS-8 [J] — working material is retired and projections follow the source** — Briefs, rounds, canvases and screenshots from finished design work are consolidated and not kept as durable documents, while the final boards of the chosen design move into its design book, and every option not chosen goes into it with its standing and stays listed; every design tool outside the repository is refreshed from the token source and the guide, and the annotated board from the running interface. (standard-design-system.md#48-design-work-from-brief-to-rule, standard-design-system.md#411-projections)
  - _Evidence scope:_ Documentation folders and assets that hold design working material, closed design work records, the projections the guide lists, and the annotated board with its refresh stamp.
  - _Review prompt:_ Is any brief, round or canvas kept as a document after its outcome reached the guide, a Specification or a Decision Record? Did the final boards of each agreed design move into its design book, named by level, and each unchosen option go into it with its standing, still listed? Does any projection, such as a design-system artifact or a design library, disagree with the token source? Was the annotated board refreshed from the current interface, and are the mock-ups of built designs gone from it?
  - _Outcomes:_ conforming; retire; refresh
  - _Conforming guidance:_ Confirm the outcome is consolidated and every unchosen option is in the design book with its standing, then remove the rest of the working material; Git history keeps it. Refresh a stale projection from its source and record the date and revision on it; the annotated board stays as a projection rather than being retired.
- **DSYS-9 [J] — the component library is sorted by atomic level and documented once** — Every part sits at one level: tokens, atoms, molecules, organisms, templates or pages. One components document gives each component one row with its signature, what it owns, what it does not own and its hand-offs, in the code’s names; each shell says what state it owns. (standard-design-system.md#44-the-component-library, standard-design-system.md#45-shells-and-their-state)
  - _Evidence scope:_ The component library, its components document, the shells and the design guide’s Components section.
  - _Review prompt:_ Does each part pass its level’s test, or does an atom know the product’s model or an organism lay out a page? Is there exactly one components document, with one row per component giving its signature, owns, does not own and hand-offs, under the names the code uses? Does each shell state which state it owns?
  - _Outcomes:_ conforming; move; gap; owner question
  - _Conforming guidance:_ Move a part to the level its test puts it at, add the missing rows or columns to the one components document, and record a part that fits no level, or two, as a question for the owner in that document.
- **DSYS-10 [J] — design rounds run through the three levels** — Interface design is drawn as information architecture, then wireframes, then mock-ups in every state, each level agreed before the next; new names stay proposals until the owner agrees them, a board nobody has seen rendered says so, and an agreed design keeps its final boards in its design book, named `ia-`, `wire-` and `mock-`, each self-contained with its PNG and coded as the annotated board is. An Atrium page or feature is built only after the owner agrees mock-ups at 1280 and 1600 px, and the actual build is checked point by point against that agreed revision. (standard-design-levels.md, standard-design-system.md#48-design-work-from-brief-to-rule)
  - _Evidence scope:_ The current or most recent design round: its boards, their file names, names and review notes; and each agreed design’s book.
  - _Review prompt:_ For an Atrium app, were the 1280 and 1600 px mock-ups agreed by the owner before building, and was the actual build compared point by point with that revision, with differences and unknowns recorded? Did the app-feature build reach the owner quickly with the checks needed for safe delivery, with full tests written after agreement on the working result and retained as follow-through work? Was the architecture agreed before wireframes, and wireframes before mock-ups? Do the mock-ups show loading, empty and failed states? Is any new name or icon used as if agreed? Was each board reviewed by a second reader, and seen rendered or marked as not seen?
  - _Outcomes:_ conforming; redraw at a coarser level; gap
  - _Conforming guidance:_ Return to the coarsest level that is not agreed and settle it with the owner; add the missing states; mark unagreed names as proposals; say which boards nobody has seen rendered; and move an agreed design’s final boards into its book, renamed by level, each with its PNG.
- **DSYS-11 [M] — the design system has its folder, and each view names its account** — The design system is kept in `docs/design/design-system/`, found by its path with no `.ki.toml` key, and each view’s copy under its `projections/<name>/` holds an `index.json` naming the account that publishes it. (standard-design-system.md#411-the-design-system-folder, standard-design-system.md#411-projections)
  - _Remediation:_ diagnostic — Bring the design system into `docs/design/design-system/`: the token source or its export, the components document and the design book; keep each view’s copy under `projections/<name>/` with an `index.json` naming its `account`, then rerun the audit.
- **DSYS-12 [J] — a capture overlay opens at once, sends only when safe and records its timings** — A capture overlay opens without waiting for bot discovery, shows Send as unavailable with its reason until a target is known and chosen, checks the target against a fresh listing as it sends, logs the time of each stage with no image or text content, and reports its speed from measured timings with what remains unexplained. (standard-design-system.md#441-capture-overlays)
  - _Evidence scope:_ Each capture overlay, its opening path and Send control, its stage-timing log line, and any report on its opening speed.
  - _Review prompt:_ Does the overlay open before discovery returns, even when discovery is slow or fails? Is Send unavailable, with a reason, until a target is known and chosen, and is the target checked afresh as it sends? Does the log line hold stage names and milliseconds only? Does the speed report give timings before and after from a real click on an installed build, and say how much of the delay stays unexplained?
  - _Outcomes:_ conforming; fix opening; fix Send; add timings; state uncertainty
  - _Conforming guidance:_ Start the picture and the listing together and open on the picture; keep Send unavailable with its reason until a chosen target is confirmed against a fresh listing; log stage names and milliseconds only; and state in the report what the measurements do not explain.
- **DSYS-13 [J] — a page header holds only the title and button bank, and the page bar holds the rest** — Page-chrome clauses 1–3: every page's header shows only its title or marker and action button bank in one row at the navigation header height, with no title subtext. Metadata, status, counts, freshness, lenses, filters, selectors and viewing controls sit in the separate page bar beneath, without duplication or merely hiding fields. The shared library owns both components and removes line and status fields from the header interface. (standard-design-system.md#451-page-chrome)
  - _Evidence scope:_ Every page's rendered header and page bar, its shared-component integration and the shared header interface.
  - _Review prompt:_ Does every page keep a single title-and-actions row at the navigation header height, with no title subtext? Are freshness, lenses, filters, selectors and all other metadata and viewing controls in the separate page bar? Are any fields duplicated or merely hidden? Do consumers use the shared components, and does the header interface reject the removed line and status fields?
  - _Outcomes:_ conforming; fix header; move to page bar; use shared component; fix interface
  - _Conforming guidance:_ Apply clauses 1–3 on every page: keep only the title or marker and actions in the header, move the other fields to the bar, and use the shared library and its migrated interface.
- **DSYS-14 [J] — page chrome refits without losing controls or focus** — Page-chrome clauses 4–6: late and changing content refits at the current width without losing controls, their state or focus. Narrow overflow and More keep every action and control available by keyboard with visible focus, while the title row keeps its height. Empty, loading, error and sheet states obey the same contract. (standard-design-system.md#451-page-chrome, standard-design-system.md#410-the-floor, standard-design-system.md#49-checks)
  - _Evidence scope:_ Each page at supported narrow and ordinary widths, before and after late content arrives or changes, including empty, loading, error and sheet states; its overflow interactions and declared checks.
  - _Review prompt:_ After a late title, metadata update or changed control, does the layout refit without clipping, losing a control or its state, or dropping keyboard focus? Can every overflowed control be reached through More or the offered overflow route with visible focus? Do empty, loading, error and sheet states retain the same layout and unrelated actions? Which deterministic rules have declared checks, and which interactions remain untested?
  - _Outcomes:_ conforming; fix refit; restore control access; preserve focus; cover states; add check
  - _Conforming guidance:_ Apply clauses 4–6 to the shared components and their consumers. Reproduce the changing-content and narrow-width cases, keep each control reachable and focus stable, and add the deterministic checks the guide names. Record any untested state rather than claiming it passed.
- **DSYS-15 [J] — page review proves the app candidate and covers every page** — Page-chrome clauses 7–8: each app has a page-by-page rendered review and title-subtext audit, with light-mode screens, reviewed widths and interaction evidence. Evidence distinguishes the shared release, the app migration revision and dependency, and the delivered or installed version actually shown. Missing pages, states or version evidence remain unverified. (standard-design-system.md#451-page-chrome, standard-design-system.md#49-checks)
  - _Evidence scope:_ The migration review for every adopting app: its page inventory, title-subtext results, screens, checks and interaction evidence, shared release, app revision and dependency, and delivered or installed candidate identity.
  - _Review prompt:_ Does each app list every page and its own rendered title-subtext result, with light-mode evidence comparing header and navigation height at the reviewed widths? Are late content, overflow, focus and all required states evidenced? Can the screens be tied to the delivered or installed candidate, separately from the shared release and app migration? Is any build, install, source review or representative page being treated as proof for unseen pages?
  - _Outcomes:_ conforming; complete page audit; add interaction evidence; identify candidate; state uncertainty
  - _Conforming guidance:_ Apply clauses 7–8: complete the page inventory and screen audit for each app, tie evidence to its actual candidate, and record release, migration and delivery separately. Keep the final cross-app quality review open until the actual app candidates pass; label every remaining evidence gap unverified.
- **DSYS-16 [J] — design and screen evidence keep to the supported form factors** — The product declares the form factors and widths it supports, and every board, mock-up, screenshot and review of it is made only at those; an Atrium app is desktop only, from 1280 px up, so no phone or narrow-width view of it is made. (standard-design-system.md#481-supported-form-factors)
  - _Evidence scope:_ The design guide or design document that declares the form factors, and the boards, screenshots and reviews of the current design work.
  - _Review prompt:_ Does the product declare the form factors and widths it supports? Was any board, screenshot or review made at a width the product does not support, such as a phone view of an Atrium app?
  - _Outcomes:_ conforming; declare form factors; remove unsupported view
  - _Conforming guidance:_ Declare the supported form factors and widths in the guide’s Layout section or the design document that sets them, and remove any board, screenshot or finding made at an unsupported width rather than fixing what it shows.
