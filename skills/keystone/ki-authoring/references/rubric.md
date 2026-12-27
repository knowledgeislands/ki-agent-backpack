---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — Knowledge Islands authoring conventions

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-authoring --write`.

Line-by-line criteria for auditing ki-authoring. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)
- [FMT — Document formats](#fmt--document-formats)
- [PAGE — Folder pages](#page--folder-pages)
- [PROV — No history in documents](#prov--no-history-in-documents)
- [CHG — Change-document references](#chg--change-document-references)
- [MD — Markdown authoring](#md--markdown-authoring)
- [READ — Reading and review](#read--reading-and-review)
- [OWN — Owned authoring configuration](#own--owned-authoring-configuration)
- [TOML — TOML formatting](#toml--toml-formatting)
- [WP — Industry white papers](#wp--industry-white-papers)
- [DLV — Delivered documents](#dlv--delivered-documents)
- [SYNC — Convention synchronisation](#sync--convention-synchronisation)

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic

## FMT — Document formats

→ [standard](standard-formats-format.md#47-validation)

Typed documents follow the format standard their `ki-document-type` names, at its current version.

- **FMT-type [M] — a typed document names a format standard that exists and carries `ki-revised`** — A Markdown document whose front matter `ki-document-type` is `<type>@<version ref>` names a format standard, `standard-formats-<type>.md`, that exists in `ki-authoring`, and carries `ki-revised`, or else its old form, which FMT-prefix warns on; its value is set by judgement, with no check against the file's commits. A kind with no `@` has no format standard, a knowledge graph card's own `type` names its card type, and a skill's own files, `skill`, `mode`, `exemplars` and `rubric`, follow `ki-skills`' formats, which its SKILL-FMT items check; none is checked here. (standard-formats-format.md#42-front-matter, standard-formats-format.md#47-validation)
  - _Remediation:_ diagnostic — Use the finding and this criterion to make the appropriate local change, then rerun the audit.
- **FMT-prefix [M] — a typed document writes every top-level field KI defines as `ki-` and kebab case** — Every top-level front matter field of a typed document is `ki-` and kebab case after the prefix, as `ki-document-type`, `ki-revised` and `ki-status`, or a field an outside tool defines, which keeps that tool's name from the one tracked list, `ki-authoring:outside-fields`, as `title`, `tags` and `date`. A field in an old form, unprefixed and not on that list, as `type`, `revised` or `status`, or `ki-` and not kebab case, as `ki-created_at`, warns, naming its `ki-` kebab name, and is never read: a document that names its format only in the old `type`, as `type: change@<ref>`, is warned on here and checked by no other FMT item. Keys nested inside a field's value keep their names and are not read. (standard-formats-format.md#42-front-matter, standard-formats-format.md#47-validation)
  - _Remediation:_ diagnostic — The one-time migration script renames each old-form field to its `ki-` kebab name, `type` becoming `ki-document-type`; a field written since takes its `ki-` kebab name from the start.
- **FMT-version [M] — a typed document follows its format at its current version** — The version ref in a typed document's `ki-document-type` names the version line of its format standard, the standard's `ki-version`, a semantic version in which `x` marks any part still moving, as `0.x.x`. Parts are compared left to right, major, minor, then patch, and the first fixed part that differs decides, as numbers: the document is out of date when its part is lower, to be brought into line when it is next changed, and a later part names no version of the format. An `x` part, in either line, stops the comparison. A time or a commit ref, the older forms, is left to review. (standard-formats-format.md#43-version-refs, standard-formats-format.md#47-validation)
  - _Remediation:_ diagnostic — When the document is next changed, bring it into line with the current format and move its `ki-document-type` up to that version.
- **FMT-shape [J] — a typed document has its format's name and shape** — A typed document's file name follows its format's pattern, or the place says why it differs; it has the shape every format shares, Contents, numbered sections and Back to contents links, unless its format replaces it; and it passes its own format standard's Validation section. (standard-formats-format.md#47-validation, standard-formats-standard.md#45-validation, standard-formats-change.md#46-validation, standard-formats-sources.md#44-validation, standard-formats-design.md#47-validation, standard-formats-presentation.md#48-validation)
  - _Evidence scope:_ Every Markdown document whose `ki-document-type` names a format, as listed by FMT-type.
  - _Review prompt:_ Assess each typed document's name, shared shape and its own format standard's Validation checks.
  - _Outcomes:_ conforming; reshape required; difference justified
  - _Conforming guidance:_ Bring the document to its format when it is next changed, or record where the place says why its name or shape differs.
- **FMT-title [J] — a typed document puts its title alone in the page header** — No status, date, count or other metadata line stands between a typed document's title and its Contents. The front matter holds that detail, and a reader app draws it in its status bar beneath a header that carries only the title and the button bank. (standard-formats-format.md#42-front-matter, standard-formats-format.md#47-validation)
  - _Evidence scope:_ Every Markdown document whose `ki-document-type` names a format, as listed by FMT-type.
  - _Review prompt:_ Assess whether any line between each typed document's title and its Contents carries metadata that the front matter holds.
  - _Outcomes:_ conforming; metadata line to remove; difference justified
  - _Conforming guidance:_ Move the status, date or count into the front matter when the document is next changed, or record why a line stays.
- **FMT-reference [M] — a standard's main text keeps precise machine detail in its reference part** — A standard's sections 1 to 4, everything before its `## 5. Reference` heading, carry no long field list, no schema or example block, and no hash-like token, which belong in the reference part. It warns on a fenced block of 15 lines or more, ten consecutive list items or table rows that each open on a code span, a line of twelve code spans or more that make up at least two fifths of its text, and a token of 32 or more hexadecimal characters outside a link. It warns and never fails while standards are brought into line, and a warning is cleared by moving the detail to section 5 or shortening it. (standard-formats-standard.md#42-shape, standard-formats-standard.md#46-written-for-people)
  - _Remediation:_ diagnostic — Move the schema, field list or hash detail into the standard's `## 5. Reference` section, name it from the rule that needs it, and explain the rule and its reason in the main text.
- **FMT-plain [J] — a standard reads as plain prose a capable person can follow** — A standard's sections 1 to 4 explain the model and the reasons in plain prose, so that a capable reader new to the system can say what the model is and why each rule is there without opening the reference part; precise machine detail sits in `## 5. Reference`. The reading test is the one in the standard format's 4.6. (standard-formats-standard.md#46-written-for-people, standard-formats-standard.md#45-validation)
  - _Evidence scope:_ Every Markdown document whose `ki-document-type` is `standard`, as FMT-reference lists them.
  - _Review prompt:_ Read sections 1 to 4 as a capable person new to the system: can you say what the model is and why each rule is there, without opening the reference part?
  - _Outcomes:_ reads plainly; prose needs work; detail to move to the reference part
  - _Conforming guidance:_ Rewrite the main text to explain the model and the reasons, and move precise detail into the `## 5. Reference` section, when the standard's readability pass reaches it.

## PAGE — Folder pages

→ [standard](standard-readme.md#46-folder-pages)

Every folder below the repository root opens on its `_index.md`, in both repository shapes.

- **PAGE-index [M] — every folder below the root opens on `_index.md`** — A folder's own page is its `_index.md`, in project repositories and Knowledge Bases alike: each `docs/` folder, each zone, each Pillar and its subfolders, Admin's subdivisions, the roadmap folder and each of its subfolders, and the decisions folder. A `README.md` as a folder's page below the repository root, or a same-name folder note, `<Folder>/<Folder>.md`, warns, naming the `_index.md` it becomes. The root's `README.md` and the working areas, `+/` and `-/` and everything in them, keep their READMEs; a graph folder, any folder carrying `_graph.md`, the repository root included, is not read, though a root graph leaves `docs/` plain; a path the repository declares held in `held_paths` of its `.ki.toml`, a file or a folder with everything below it, or the whole repository for `.`, is never opened: the check reports it as held, not evaluated, never as a clean pass or as not applicable (`ki-repo` standard 4.1.5); hidden folder, such as `.github/`, holds no folder page; a skill's shipped `assets/templates/` hold pages for the repositories that adopt them; a vendored package tree, `packages/<name>/` beside a root `<name>-lock.json`, is another repository's copy and is not read; and a package's `README.md` beside its `package.json`, or one that its `pyproject.toml` names as `[project] readme`, is the package's own. (standard-readme.md#46-folder-pages)
  - _Remediation:_ diagnostic — `ki repo conform` has no operation that renames a folder page, so rename each by hand, `git mv README.md _index.md` in its folder (a same-name note, `git mv <Folder>.md _index.md`), then repair any link that named the old file; a folder page written since is `_index.md` from the start.

## PROV — No history in documents

→ [standard](standard-authoring.md#49-no-history-in-documents)

Documents hold the current state, with no decision tag, option letter, date, decider or history.

- **PROV-tags [M] — no document carries a decision tag, option letter or dated decision** — No document carries a decision tag with its option letter, hyphenated or a single word, a name with a full date in brackets, or a decision with its full date. A bare tag heading an open question in a change document's Open section is not a breach, nor is a plain document id in a link. Read: the documents 4.9 names, whole, except the exemptions it lists. The check fails, never warns. `provenance-added-lines.ts` runs it on the lines a commit adds, and also refuses a decision code added to a source file's comments or test names or to a changelog; PROV-codes reads source comments and test names whole. (standard-authoring.md#49-no-history-in-documents)
  - _Remediation:_ diagnostic — Delete the tag, option letter, date and decider; write the result in plain words where it applies, in the change document's Scope, Terms and definitions or Outline. History stays in Git. Never edit declared chronology material.
- **PROV-history [M] — no document words its own history or dates a change document body** — No document carries history wording such as `formerly`, `was renamed` or `previously called`; and a change document body carries no full date. Read: the documents 4.9 names, whole, except the exemptions it lists. The check fails, never warns. `provenance-added-lines.ts` runs it on the lines a commit adds, and also refuses a decision code added to a source file's comments or test names or to a changelog; PROV-codes reads source comments and test names whole. (standard-authoring.md#49-no-history-in-documents)
  - _Remediation:_ diagnostic — Say what is true now and delete the account of how it got there; a date in a change document belongs in Git. History stays in Git. Never edit declared chronology material.
- **PROV-state [M] — no minutes archive and no record sign-off state** — Meeting minutes have no Agreed, Decided or Outcomes heading, and a store record carries no awaiting, approved or sign-off state. Read: the documents 4.9 names, whole, except the exemptions it lists. The check fails, never warns. `provenance-added-lines.ts` runs it on the lines a commit adds, and also refuses a decision code added to a source file's comments or test names or to a changelog; PROV-codes reads source comments and test names whole. (standard-authoring.md#49-no-history-in-documents)
  - _Remediation:_ diagnostic — Keep only current actions and open questions in minutes, and only brief news in a record. History stays in Git. Never edit declared chronology material.
- **PROV-codes [M] — no source comment or test name carries a decision code** — No source file carries a decision code, a hyphenated tag with its option letter, decider or dated decision, in its comments or test names, read whole. Read: the source files 4.9 names that Git tracks or does not ignore, up to 256 KB each, except the exemptions it lists and the folders `decision_code_exceptions` under `[skills.ki-authoring]` declares, each `{ path, reason }`. A declared folder reports nothing; an entry with no reason, or whose path is not one tidy existing folder inside the repository, named with its exact case and through no link, is a finding and is not honoured. Outside a Git work tree it does not run. The check fails, never warns; `provenance-added-lines.ts --all` runs the same reading on demand. Changelogs are read on added lines only. (standard-authoring.md#49-no-history-in-documents)
  - _Remediation:_ diagnostic — Delete the tag, option letter, date and decider from the comment or test name, and say what the code does in plain words. Where a folder must keep older material as it is, declare it in `decision_code_exceptions` with `path` and `reason`. History stays in Git.

## CHG — Change-document references

→ [standard](standard-formats-change.md#44-naming)

Nothing outside a work package refers to a numbered change document for the long term.

- **CHG-cite [M] — no durable file refers to a numbered change document** — A change document, `NN-<slug>.change.md`, is a working piece of a Cairn-store work package until it is done, and its number carries nothing but its order, so no durable file links to one or names one by its number: no skill, reference, standard, repository document or record. Read: authored Markdown, front matter included and fenced blocks excepted, outside the store's own work packages and meetings, the top-level `work/` and `meetings/` folders, and outside test-fixture folders. Flagged: a link or link definition whose target is a numbered change document, a Cairn-store address of one, and a change named by its number with the package it belongs to, or by its title and number. A file name or address shown as inline code, such as `20-site-layout.change.md`, is an illustration and is not read. (standard-formats-change.md#44-naming)
  - _Remediation:_ diagnostic — Move any rule or fact that must outlast the change into its owning standard or record, in plain words, then drop the link or the numbered name; Git keeps the change document.

## MD — Markdown authoring

→ [standard](standard-markdown.md)

The mechanical Markdown gate and reviewer-applied Markdown conventions.

- **MD-mech [M] — Markdown mechanical gate passes** — `ki repo audit --skill ki-authoring` passes: prose is unwrapped; bullet and quote characters, heading hierarchy, a single H1, spacing, resolved references, no bare URLs, and descriptive link text satisfy rumdl, which runs directly inside the audit. Table alignment is not mechanically enforced — no rumdl style reproduces the former conditional padding, so the width conventions in the Markdown standard carry it. (standard-authoring.md#43-markdown-gate, standard-markdown.md#41-what-to-leave-to-the-linter)
  - _Remediation:_ automatic
- **MD-frontmatter [M] — frontmatter uses canonical bare-safe scalars** — Markdown frontmatter leaves identifier-like scalar tokens unquoted when their YAML meaning is unchanged; quoted YAML-significant values, dates, numeric-looking values, punctuation, whitespace, and escaped strings remain quoted. (standard-markdown.md#45-frontmatter)
  - _Remediation:_ automatic
- **MD-table [J] — wide tables are reshaped** — A table with rows that would exceed `printWidth` (120 chars) is reshaped into subheadings or a bulleted definition list; genuinely tabular data with one long column keeps the table and moves that column to footnotes below it. (standard-markdown.md#44-tables-and-footnotes)
  - _Evidence scope:_ Every authored Markdown table that is wide or contains descriptive prose.
  - _Review prompt:_ Assess whether wide or prose-heavy tables are reshaped according to the Markdown convention.
  - _Outcomes:_ conforming; reshape required; exclusion
  - _Conforming guidance:_ Reshape the table into subheadings or a definition list, move a long column to footnotes, or record why genuinely tabular content is excluded.
- **MD-footnote [J] — table footnotes use the house marker series** — Footnotes use the marker series `† ‡ § ¶ ‖` (then doubled), reset per table, with a distinct second series `※ ❡ ¤ ¥` where needed; each footnote is a separate paragraph. (standard-markdown.md#443-footnote-marker-series)
  - _Evidence scope:_ Every table footnote in authored Markdown.
  - _Review prompt:_ Assess whether table footnotes use the documented marker series and paragraph layout.
  - _Outcomes:_ conforming; correction required; exclusion
  - _Conforming guidance:_ Use the documented marker series and one paragraph per footnote, or record why the table is excluded.
- **MD-link [J] — house-file links are descriptive and portable** — GFM is the Markdown standard across house documents and KB notes, with descriptive note-relative Markdown links in angle brackets and Obsidian %20 spaces normalised structurally. Existing wikilinks, embeds and other legacy syntax are tolerated but never written fresh; a touched file migrates to GFM, unsupported constructs need decisions and conversion exceptions are recorded. (standard-markdown.md#42-markdown-flavour, standard-markdown.md#46-links)
  - _Evidence scope:_ Authored Markdown, including KB note content, and any conversion or recorded exception.
  - _Review prompt:_ Assess house link form, whether any legacy syntax was written fresh, the readability of tolerated legacy syntax, and whether whole-file or batch conversion preserves meaning and records refused files or exceptions.
  - _Outcomes:_ conforming; correction required; scoped exception
  - _Conforming guidance:_ Use descriptive note-relative Markdown links in angle brackets, write no fresh legacy syntax, migrate a touched file whole, normalise only encoded spaces in destinations, and record conversion exceptions without failing tolerated legacy syntax.
- **MD-cell-prose [J] — tables avoid descriptive prose in cells** — Tables avoid long descriptive prose in cells — that is the footnote’s job. (standard-markdown.md#442-keeping-tables-skimmable)
  - _Evidence scope:_ Every authored Markdown table containing descriptive text.
  - _Review prompt:_ Assess whether table cells avoid long descriptive prose.
  - _Outcomes:_ conforming; move prose required; exclusion
  - _Conforming guidance:_ Move descriptive prose to footnotes or surrounding text, reshape the table, or record why the table is excluded.
- **MD-callout [J] — callouts use a supported GitHub alert deliberately** — A callout written or touched in a change uses the concise GitHub alert form with one supported label (`NOTE`, `TIP`, `IMPORTANT`, `WARNING`, or `CAUTION`) and only for a contextual aside, not ordinary prose or a required instruction. A legacy custom callout in a file not otherwise touched is tolerated until the file migrates. (standard-markdown.md#47-callouts)
  - _Evidence scope:_ Every callout in a fresh or touched Markdown file; legacy callouts in untouched files are out of scope.
  - _Review prompt:_ Assess whether callouts use supported GitHub alerts, remain concise, and are reserved for genuine contextual asides.
  - _Outcomes:_ conforming; rewrite required; remove required
  - _Conforming guidance:_ Use a supported concise alert for a genuine aside, rewrite the content as ordinary prose, or remove the callout.
- **MD-hook [M] — package-less commit gate checks staged Markdown** — Where a repository commits `.githooks/pre-commit` and has no `package.json`, the hook runs `rumdl check` over the staged Markdown, listed by `git diff --cached`, check-only and without `--fix`. A package-backed hook reaches rumdl through lint-staged under `ki-engineering` `SCR-11`, so this criterion is not applicable there or without a hook. (standard-authoring.md#44-commit-gate)
  - _Remediation:_ diagnostic — Copy the canonical pre-commit for the repository shape from its `assets/githooks/no-package/`.

## READ — Reading and review

→ [standard](standard-reading-review.md)

How a Markdown page is read and reviewed: one base, profiles, two modes, stable IDs and structured forms.

- **READ-modes [J] — reading and review are separate modes on one base** — A viewer draws every page on one shared base, adds a profile such as a change record on top, and offers reading and review as independent modes. Reading is the default; review is chosen, works on any ordinary document through its sidecar, and does not rewrite the source. (standard-reading-review.md#41-one-base-with-profiles, standard-reading-review.md#42-reading-and-review-are-two-modes, standard-reading-review.md#43-the-review-sidecar)
  - _Evidence scope:_ A viewer or its record that draws Markdown pages.
  - _Review prompt:_ Does the viewer use one base rendering with profiles on top, default to reading, offer review on any ordinary document through an optional sidecar without rewriting the source, and keep one note store?
  - _Outcomes:_ conforming; correction required; exclusion
  - _Conforming guidance:_ Move profile structure onto the shared base, make review a chosen mode on any document, enter it without editing the source, and reuse the existing note store.
- **READ-stable [J] — reading shows no generated numbers and keeps IDs, notes and links** — Normal reading draws no generated block numbers. Numbers the author wrote, heading and note anchors, question tags and links are kept in both modes and across edits elsewhere in the document. (standard-reading-review.md#44-numbers-ids-and-links)
  - _Evidence scope:_ A viewer, and a document read in both modes after an edit.
  - _Review prompt:_ Does reading mode omit generated block numbers, and do authored numbering, anchors, note anchors, tags and links survive a change of mode and an edit elsewhere?
  - _Outcomes:_ conforming; correction required; exclusion
  - _Conforming guidance:_ Remove generated numbers from reading and keep every authored number, ID, note and link stable.
- **READ-tables [J] — tables and wide blocks stay readable** — Columns balance by content, headings, short terms, identifiers and numbers never break mid-word, wide blocks may use spare width before the Sections rail while prose keeps its measure, and a wide table scrolls inside itself on a narrow screen. (standard-reading-review.md#45-tables-and-wide-blocks)
  - _Evidence scope:_ The summary, Terms and definitions, and Changes tables, and any wide block, as a viewer draws them.
  - _Review prompt:_ Do columns balance by content, avoid mid-word breaks in headings, short terms, identifiers and numbers, use spare width without losing the prose measure, and scroll inside the table when narrow?
  - _Outcomes:_ conforming; correction required; exclusion
  - _Conforming guidance:_ Balance columns by content, stop mid-word breaks, and keep overflow inside the table.
- **READ-states [J] — questions, actions and completed records are drawn as separate forms** — A viewer draws Questions, actions and completed or answered records as three forms. State is read only from a tick or a labelled state field that opens a line, outside fences and quotes, and Agreed does not complete an action. It keeps every authored word and invents no recommendation or state. (standard-reading-review.md#46-structured-questions-actions-and-completed-forms)
  - _Evidence scope:_ Change documents as a viewer draws their Steps and Open sections.
  - _Review prompt:_ Are questions, actions and completed records distinct, is state read only from a tick or labelled field outside fences and quotes, is an open question never shown answered, and are context, recommendation, confidence, reasoning, wording and provenance kept without invention?
  - _Outcomes:_ conforming; correction required; exclusion
  - _Conforming guidance:_ Separate the three forms, read state only from ticks and labelled fields, and show authored text unchanged.

## OWN — Owned authoring configuration

→ [standard](standard-authoring.md#41-owned-configuration)

Configuration files wholly owned by the authoring convention.

- **OWN-1 [M] — owned authoring configuration matches the house templates** — The skill owns `.editorconfig` and `.rumdl.toml` wholly (SHAPE-16 `owns:`): AUDIT warns on unexplained drift from the house templates, while CONFORM transactionally scaffolds missing files and overwrites drifted regular files. A repository whose generated or imported Markdown has its own validation declares those folders in `rumdl_exclude`: the expected `.rumdl.toml` is the template with the declared entries, sorted, appended to its exclude list, so AUDIT accepts them and still warns on any other drift, CONFORM writes them back, and the in-process Markdown audits leave them out too; a drifted `.rumdl.toml` holding other exclusions that no `rumdl_exclude` declares is WARN too, and CONFORM leaves it as it is until they are declared, so a deliberate exclusion is never silently dropped; an entry must be one existing folder of generated or imported content, never a glob, a README or a Markdown file, and must have a verifier in `rumdl_exclude_verifiers`, a `lock` and a `check` package script reached from the test, verify, check or validate script as a command of a `&&` chain, in the root `package.json` or in the one nested folder its optional `package` names (a regular `package.json` that holds both the excluded folder and the lock, never a link, held, glob, escaping or unrelated package; the check then runs from that folder), in one of three forms: a Stoa nested-package lock (`stoa-lock.json` at the root, version 1 or 2, source `../packages-stoa`, the folder `packages/<name>` or the lock's storybook folder, run by `bun packages/<base>/tooling/stoa.js verify`, the base being `stoa-base-elements`, or `stoa` in a lock from before the rename), an HNR profile lock (`hnr-site-profile-lock.json` at the root, version 1, source `../packages-hnr-site-profile`, the folder `packages/hnr-site-profile`, run by `bun packages/hnr-site-profile/tooling/hnr.ts verify`), or a generator lock outside the folder that names its generator and records the sha256 of every Markdown file in the folder, run by a runner on a file that names it; each is checked by the raw bytes of every Markdown file, including Markdown the vendoring tool does not walk, and never through a link, a held path or an escaping path; an entry that is not a string, is empty or absolute, or escapes the repository with `..`, or that breaks these rules, is WARN, the Markdown audits keep reading it, and CONFORM leaves `.rumdl.toml` as it is. A reasoned `owned_file_exceptions` declaration reports INFO and suppresses only the named regular drifted-file write; missing, unsafe, malformed, and stale exceptions remain WARN. An exception is never a local template. Each template is stored already formatted to the house width so CONFORM output is a fixed point of the governing formatter; a template the repository would reformat leaves every governed repository permanently drifted. (standard-authoring.md#41-owned-configuration)
  - _Remediation:_ automatic
- **OWN-2 [M] — unused Markdown configuration is absent** — rumdl owns Markdown formatting and linting together, so `.prettierrc.json`, `.prettierignore`, and `.markdownlint-cli2.jsonc` are not used: AUDIT warns while any of them survives and CONFORM removes them. A leftover file is not inert — an editor extension reads it and reformats Markdown against a standard the repository does not hold, producing drift that the gate then reports without explaining. (standard-authoring.md#41-owned-configuration)
  - _Remediation:_ automatic

## TOML — TOML formatting

→ [standard](standard-toml.md)

Reviewer-applied TOML formatting conventions.

- **TOML-values [J] — TOML values use the house formatting** — Strings are double-quoted, arrays are multiline with one element per line and a trailing comma, there are no inline tables, and comments sit on the line above. (standard-toml.md#41-keys-and-values)
  - _Evidence scope:_ Every authored TOML string, array, map and comment in the convention scope.
  - _Review prompt:_ Assess whether TOML strings, arrays, maps and comments follow the house formatting.
  - _Outcomes:_ conforming; reformat required; exception required
  - _Conforming guidance:_ Use double-quoted strings, multiline arrays, dotted keys or nested tables instead of inline tables, and comments above, or record the external-contract exception.
- **TOML-structure [J] — TOML configuration remains compact and navigable** — Mechanically valid `.ki.toml` structure uses the neighbourhood banners in their fixed order with each declaration under its most meaningful banner, while readable short subordinate maps use dotted keys under their explicit owner root. (standard-toml.md#42-configuration-structure)
  - _Evidence scope:_ Every substantial `.ki.toml` and each short subordinate map in convention scope.
  - _Review prompt:_ Assess whether each declaration sits under a meaningful neighbourhood banner and whether dotted child keys keep the complete entry readable.
  - _Outcomes:_ conforming; restructure recommended; nested form justified
  - _Conforming guidance:_ Use only needed neighbourhood banners and compact dotted child keys; retain a nested table when comments, length, or further structure make it clearer.
- **TOML-comments [J] — non-obvious TOML keys explain their rationale** — Non-obvious keys carry a preceding `#` comment explaining why they exist. (standard-toml.md#41-keys-and-values)
  - _Evidence scope:_ Every non-obvious authored TOML key in the convention scope.
  - _Review prompt:_ Assess whether non-obvious TOML keys carry a preceding rationale comment.
  - _Outcomes:_ conforming; comment required; self-evident
  - _Conforming guidance:_ Add a preceding rationale comment or record why the key is self-evident in its local context.

## WP — Industry white papers

→ [standard](standard-whitepapers.md)

Judgment for industry white-paper tasks only, not general Markdown authoring.

- **WP-argument [J] — white papers serve an outside reader and decision** — Industry white papers build a reader-led argument from problem and scope through approach, findings and meaning to deployment choices and justified action; structure follows purpose. (standard-whitepapers.md#41-purpose-and-argument)
  - _Evidence scope:_ Industry white-paper authoring and review only; other authored documents are excluded.
  - _Review prompt:_ Can the intended reader follow the argument and its practical implications, with context before results, proportionate limits and an appropriate institutional voice?
  - _Outcomes:_ conforming; argument revision required; not applicable
  - _Conforming guidance:_ Revise around the audience and decision; use only the history and architecture needed to explain the contribution, without requiring fixed chapters.
- **WP-evidence [J] — white-paper claims and presentation preserve evidence meaning** — Claims distinguish observation, intention, modelling and future work; material conditions, coherent terms, explanatory figures and publicly usable citations preserve traceability. (standard-whitepapers.md#42-evidence-and-presentation)
  - _Evidence scope:_ Claims, figures, terminology and public references in industry white papers only.
  - _Review prompt:_ Do claims retain their source scope and material conditions, and do figures, terms and citations support the practical argument without exaggeration?
  - _Outcomes:_ conforming; evidence correction required; not applicable
  - _Conforming guidance:_ Calibrate claims and implications to reviewed sources; align figures and terms, verify public citation suitability, and retain restricted provenance in supporting records.
- **WP-review [J] — white-paper drafting and review validate the resulting argument** — The body supports conclusions and summaries; substantive and line review assess coverage and meaning, including AI restructuring, while editorial instructions stay outside the paper. (standard-whitepapers.md#43-lean-authoring-and-review)
  - _Evidence scope:_ The drafting and review evidence for an industry white paper, when available.
  - _Review prompt:_ Are conclusions and summaries grounded in the body, restructuring checked for coverage and meaning, and expert review and citation checks evidenced without editorial bookkeeping in deliverable prose?
  - _Outcomes:_ conforming; review required; evidence unavailable; not applicable
  - _Conforming guidance:_ Record missing review evidence as unknown; assess substantive coverage and changed claims regardless of tool origin, without imposing review counts or page targets.

## DLV — Delivered documents

→ [standard](standard-delivered-documents.md)

Judgment for externally facing documents an agent produces, not internal or historic records.

- **DLV-current [J] — delivered documents state only the current understanding** — A delivered document carries no process text, such as generated-from footers or build stamps, and no narrative of how a point was decided or changed. (standard-delivered-documents.md#41-current-understanding-only)
  - _Evidence scope:_ Externally facing documents an agent or its runs produce; internal and historic records are excluded.
  - _Review prompt:_ Does the document state only what is now understood, with no process text and no account of how a point was decided or changed?
  - _Outcomes:_ conforming; revision required; not applicable
  - _Conforming guidance:_ Remove process text and history; state each point as it now stands and leave its history to the working records and Git.
- **DLV-sources [J] — delivered documents draw only on the latest documents** — Nothing in a delivered document refers to or draws on an archived or superseded document; the latest documents decide where things stand, and a change is flagged to the owner rather than left in the document. (standard-delivered-documents.md#42-archived-and-superseded-documents)
  - _Evidence scope:_ The content of a delivered document and the documents it was drawn from.
  - _Review prompt:_ Does the document draw only on the latest documents, with no reference to or placeholder from an archived or superseded one, and were any changes flagged to the owner instead of written in?
  - _Outcomes:_ conforming; revision required; evidence unavailable; not applicable
  - _Conforming guidance:_ Remove anything taken from an archived or superseded document, restate the point from the latest documents, and raise any change or gap with the owner.
- **DLV-authorship [J] — delivered documents carry only people’s comments and name no tool** — No agent comments remain; no agent, model or tool is named in body, headers, footers, comments, tracked-change authors or properties; the author is the owning organisation. (standard-delivered-documents.md#43-comments-and-authorship)
  - _Evidence scope:_ The body, comments, tracked changes and properties of a delivered document.
  - _Review prompt:_ Are the only comments those written by people, is no agent, model or tool named anywhere, and is the author the owning organisation?
  - _Outcomes:_ conforming; revision required; not applicable
  - _Conforming guidance:_ Delete agent comments, rename tracked-change authors and properties to the owning organisation, and move any required production attribution to the supporting record.
- **DLV-plain [J] — documents a person reads are in plain English** — Everything a bot writes that a person reads is in plain English and makes sense without knowing the bots’ system: no invented terms, tags, decision labels, change or step numbers or bot shorthand (a field’s own correct terms of art, whether legal, medical, financial or technical, stay in the word the rule, form or authority uses and are explained in plain words, never swapped for an everyday word), and each record or form named by its title with its full code in brackets after it, never by the code alone or a shortened one; outside references named by plain title first with the formal reference in brackets after it, and explained in plain words on first use; plain wording as accurate and as careful in tone as the original, never padded or softened, and any rewrite (legal text above all) reviewed point by point against the original; a filed court document keeps the court’s form with a short companion note. (standard-authoring.md#47-plain-english-for-readers, standard-delivered-documents.md#45-plain-english)
  - _Evidence scope:_ Documents an agent or its runs write for a person to read, and those going out.
  - _Review prompt:_ Does the document make sense to a reader who does not know the bots’ system, with no invented terms, tags or numbers, is each record or form named by its title with its full code in brackets after it, never by the code alone or a shortened one, is every correct term of art kept and explained rather than swapped for an everyday word, is every outside reference named by plain title with the formal reference in brackets after it and explained in plain words, and is the plain wording as accurate and careful as the original, with a rewrite checked point by point against it so every point is covered?
  - _Outcomes:_ conforming; revision required; not applicable
  - _Conforming guidance:_ Replace system language with plain words, name each record by its title with its full code in brackets after it, keep each correct term of art and explain it in plain words (a reviewer fails a correct term swapped for an everyday word), put any link on the plain words, name each outside reference by plain title with its formal reference in brackets after it and explain it, keep plain wording as accurate and as careful in tone as the original (never padded or softened) and review any rewrite, legal text above all, point by point against the original, and give a filed court document a short companion note.
- **DLV-titles [J] — titles and headings are names, never explainers** — Every title, heading, menu item, page, section, group, button and label a person reads names its subject with a noun or noun phrase, as the Wayfinder’s menu does (Inbox, Outbox, Escalations), and never explains or argues: “Contact”, not “Why contact should continue”; a name for what a group holds, not “Needs your attention”. An absolute rule that applies everywhere, above all in court documents and statements, change documents, reports, chats and apps; the explaining goes in the text beneath. (standard-authoring.md#47-plain-english-for-readers, standard-delivered-documents.md#45-plain-english)
  - _Evidence scope:_ Every title, heading, menu item, page, section, group, button and label in a document, chat or app a person reads.
  - _Review prompt:_ Does every title, heading, menu item, page, section, group, button and label name its subject with a noun or noun phrase, with none that explains, argues, asks or instructs, and does the explaining sit in the text beneath?
  - _Outcomes:_ conforming; revision required; not applicable
  - _Conforming guidance:_ Rename each explainer title with a noun or noun phrase naming its subject (“Contact”, not “Why contact should continue”; a name for what a group holds, not “Needs your attention”) and move the explaining into the text beneath it.
- **DLV-check [J] — document briefs carry the rules and results are checked** — Every brief that produces a document carries these rules, and the producer checks the result, properties and comments included, before passing it on. (standard-delivered-documents.md#44-briefs-and-the-check)
  - _Evidence scope:_ Run briefs that produce delivered documents, and the evidence of the check before delivery.
  - _Review prompt:_ Did the brief carry these rules, and was the result checked against them before it was passed on?
  - _Outcomes:_ conforming; check required; evidence unavailable; not applicable
  - _Conforming guidance:_ Add the rules to the brief and check the result before delivery; record a missing check as unknown.

## SYNC — Convention synchronisation

→ [standard](standard-authoring.md#46-synchronisation)

The generated publication and its convention sources remain coherent.

- **SYNC-1 [J] — conventions, rubric, and source record agree** — The convention references, this rubric, and `sources.md` agree; when a convention moves, all three move together. (standard-authoring.md#46-synchronisation, sources.md)
  - _Evidence scope:_ The authoring convention references, generated rubric publication, and source record changed by the same concern.
  - _Review prompt:_ Assess whether the convention references, rubric publication, and source record agree.
  - _Outcomes:_ conforming; synchronisation required; review required
  - _Conforming guidance:_ Update the affected canonical source and generated publication together, or record the unresolved source-review question before publishing.
