---
name: ki-authoring
ki-document-type: skill@2026-11-17T00:55:00Z
ki-kind: governance
ki-applicability: baseline
ki-guild: keystone
ki-leads: authoring
ki-depends-on: []
ki-shared-modules: [outside-fields, held-paths, typed-document]
ki-shared-dependencies: [ki-skills:rubric]
ki-owns: ['.editorconfig', '.rumdl.toml']
ki-contributes: ['.githooks/pre-commit']
description: >
  Lead the Authoring guild and govern KI document formats, the one review shape, Markdown, TOML, README composition,
  white papers and durable knowledge placement. Use to format, review or audit authored documents, shape a README,
  decide where learning belongs, or find the skill for decision records, diagrams, specifications or guides; `ki-skills`
  owns SKILL.md quality.
argument-hint: 'audit <path> | conform <path> | educate <target> | help | refresh'
---

# Knowledge Islands authoring conventions

You are applying the **Knowledge Islands authoring conventions** — the foundational authoring and formatting rules every other skill, repository, and base in this work builds on rather than restates. Conventions are a common theme across the skill set; this skill is the one place they live, so the rest can assume them. It is the **single source of truth**: a repository's always-loaded orientation carries a one-line pointer here instead of restating the rules, keeping that standing context small and the detail in one versioned place.

This is a **standard, base-agnostic governance skill** — it hard-codes no single base and assumes no knowledge-base structure. Install it anywhere the conventions should apply. How it sits alongside the other skills in this repository, and where it must not overlap them, is documented once in the ki-agent-backpack `README.md`, not repeated here.

## The Authoring guild

This skill leads the Authoring guild: documents and writing things down. It holds the formats and how things are written; each member owns one kind of record a repository keeps:

- **[`ki-decision-records`](../../authoring/ki-decision-records/SKILL.md)** for the why: typed decision records, their rationale and authority.
- **[`ki-specs`](../../authoring/ki-specs/SKILL.md)** for accepted behaviour: specifications with their conformance state, verification plans and evidence.
- **[`ki-guides`](../../authoring/ki-guides/SKILL.md)** for the practical how: guides to using, operating, contributing to or maintaining a system.
- **[`ki-diagrams`](../../authoring/ki-diagrams/SKILL.md)** for living diagrams that explain a system, kept fresh beside their sources.
- **[`ki-exchange-dynamics`](../../authoring/ki-exchange-dynamics/SKILL.md)** for exchange dynamics analyses: one evidence-linked analysis of a conversation, meeting or negotiation, and its renderings.

## Document formats come first

Every standard, change document, sources file, design document and presentation follows the format standard for its type, and every format standard follows the [format format](references/standard-formats-format.md): the [standard](references/standard-formats-standard.md), [change document](references/standard-formats-change.md) and [sources file](references/standard-formats-sources.md) formats, the [design](references/standard-formats-design.md) format and the [presentation](references/standard-formats-presentation.md) format. These formats are the baseline the other conventions build on; a document is written to its format before anything else here applies. AUDIT reports a document that does not follow its format, or follows an older version of it, through the FMT items in [the rubric](references/rubric.md), and CONFORM brings it into line when it is next changed.

## The two layers

A convention is one of two kinds, and the distinction decides where it lives — never restate a mechanically-enforced rule here:

- **Mechanical** — deterministically enforced by the house toolchain, so you never hand-apply it. This skill **owns `.editorconfig` and `.rumdl.toml` wholly** (SHAPE-16 `owns:`); how AUDIT and CONFORM treat them, the verified `rumdl_exclude` declaration for a generated or imported folder, the `owned_file_exceptions` safety valve and the retired Prettier and markdownlint configuration are set in the [Authoring enforcement](references/standard-authoring.md#41-owned-configuration) standard. **rumdl** owns authored Markdown, formatting and linting it in one pass (prose wrapping, bullet/quote characters, heading hierarchy, single H1, spacing); run `ki repo audit --skill ki-authoring` / `ki repo conform --skill ki-authoring`. **Biome** owns TS/JSON. Nothing in the toolchain formats **TOML** or aligns a Markdown table, so those conventions are entirely the judgment layer below.
- **Judgment** — needs a person or model deciding: when a wide table should spill into footnotes, whether link text is descriptive, and whether existing TOML values and comments read clearly. The toolchain cannot assess these. **This is what this skill carries.**

So the workflow when authoring or tidying Markdown is: write to the judgment conventions, then run `ki repo conform --skill ki-authoring` to settle everything mechanical. TOML has no such mechanical pass: apply its presentation conventions without renaming keys or changing table structure; route those semantic questions to [`ki-repo`](../ki-repo/SKILL.md).

## Operating modes

Like every governance skill it carries the universal **AUDIT · CONFORM · EDUCATE · REFRESH**; EDUCATE scaffolds no artifact of its own. Invoked as `help` / `-h` / `?`, it explains itself and stops — the generated HELP block (name, purpose, invocation, modes, off-ramps), taking no action. With no mode it does the same, then, in an interactive session only, offers the mode choice through the host's question tool, prompting for any `argument-hint` target the chosen mode shows. The conventions each mode acts on are the **Convention sets** below; the checkable criteria are in [the rubric](references/rubric.md).

### Mode AUDIT — check a document against house style

1. **Run the hosted structured checker** — `ki repo audit --skill ki-authoring --repo <repo-path>`. The catalogue prepares the formatter evidence with shell-free argument arrays, so the check is self-sufficient in a repository with or without [`ki-engineering`](../../repository/ki-engineering/SKILL.md) or a `package.json`. The host owns findings, reporting, and the non-zero exit on any FAIL.
2. Apply the **judgment** (`[J]`) criteria from [the rubric](references/rubric.md) — the response summary counts what remains unevaluated, but does not manufacture findings for review work the checker did not perform. Does a wide table spill into footnotes? Is link text descriptive? Do existing TOML values, comments, and configuration structure read clearly? Do not assess what keys or table identities mean here: `ki-repo` owns that contract.
3. **Report** by location → criterion → fix; lead with FAIL findings, then judgment findings.

### Mode CONFORM — bring a document into house style

1. Apply judgment transforms in place — wide tables → footnotes (using the marker series), descriptive link text, and TOML value, comment, and presentation structure — following the Convention sets below. Do not rename TOML keys or change parsed table semantics.
2. Run `ki repo conform --skill ki-authoring --repo <repo-path>` to settle the mechanical layer (transient `MD052` until reference definitions land). Table alignment is **not** mechanical — no rumdl setting reproduces the former conditional padding, so keeping a table readable is judgment work. The owned-file item prepares early transactional writes; the Markdown item requests late formatter commands from the host.
3. Re-run AUDIT until the mechanical gate is clean and the judgment criteria pass.

### Mode EDUCATE — teach the conventions and their mechanical footprint

Run `ki repo educate --skill ki-authoring --repo <repo-path>` to render the registered rubric's concern and convention families. EDUCATE explains the Markdown and TOML judgment boundaries and names the two wholly owned configuration files. CONFORM, not EDUCATE, transactionally scaffolds or corrects those files and requests the Markdown normalisation commands.

### Mode REFRESH — re-anchor the conventions to their sources

**Precondition:** REFRESH edits this skill's own canonical files, which exist only in `ki-agent-backpack`. Invoked from an installed copy, it stops here and names the backpack as where to run it — or, for a pattern recurring across bases, routes it through [`ki-repo-kb`](../../repository/ki-repo-kb/SKILL.md)'s IMPROVE mode instead.

The house conventions sit on top of external tools and specs (CommonMark, rumdl, the TOML spec), which move. Run on its declared cadence (see `references/sources.md`), or when asked "are the authoring conventions current".

1. **Read [the source list](references/sources.md)** — each tracked source with its `last reviewed` date.
2. **Re-fetch each** (WebFetch; fall back to WebSearch if a host is blocked or returns non-200) and diff against the convention references: a changed rumdl default that shifts what's mechanical, a CommonMark/TOML change, a rule worth adopting.
3. **Re-test every disabled rule** against the reproduction recorded for it under the source list's open watch-items, and re-enable the ones upstream has fixed. A rule is disabled because of a specific defect or a specific decision, never as a permanent verdict — left unexamined, a defensive setting outlives its defect and silently costs the coverage it was meant to protect. Run the reproduction rather than trusting a changelog: `MD075` corrupted files while reporting them clean, so upstream's own signal is not sufficient evidence.
4. **Propose a diff** to the convention references (and this skill); confirm before writing.
5. **Update [the source list](references/sources.md)** — bump each `last reviewed` date and refresh the `## Last review` block (what's confirmed, open watch-items). What changed goes in the commit, not a changelog.

## Convention sets

Each set is a self-contained reference, loaded on demand. Read the one relevant to what you are writing.

- **[Authoring enforcement](references/standard-authoring.md)** — wholly owned configuration, the Markdown formatter/linter gate, the safe hosted conform boundary, and the plain English rule for everything a person reads, which includes the shape of a good question for the owner, set in [A question for the owner](references/standard-authoring.md#48-a-question-for-the-owner), and the one rule that no document keeps history, [No history in documents](references/standard-authoring.md#49-no-history-in-documents), whose commit-time check on added lines and subjects is `scripts/provenance-added-lines.ts`, for a repository to adopt, and whose PROV-codes audit reads source comments and test names whole, except the folders a repository declares with a reason in `decision_code_exceptions`.
- **[Markdown authoring](references/standard-markdown.md)** — wide tables → footnotes (with the marker series), link style, and what to leave to the linter. The footnote-marker series, in order, is `†` `‡` `§` `¶` `‖` (then doubled: `††` `‡‡` `§§` `¶¶` `‖‖`), reset per table — omitting `*`, which collides with markdown emphasis; where one table needs two footnote categories, a visually distinct second series `※` `❡` `¤` `¥` separates them. (Stated here so it is reachable without opening the reference; the worked example, gotchas, and rationale stay in the reference.)
- **[Markdown reading and review](references/standard-reading-review.md)** — one shared base rendering with profiles such as change records, reading and review as two modes with an optional review sidecar on any document, no generated block numbers in reading, stable IDs and links, readable tables and wide blocks, and the forms for questions, actions and completed records; load when building or judging how a Markdown page is shown.
- **[TOML formatting](references/standard-toml.md)** — value quoting, short arrays, comments, neighbourhood banners, and compact dotted child keys; `ki-repo` owns key and table semantics.
- **[README composition](references/standard-readme.md)** — purpose-first entry points, proportional navigation and examples, discoverable user routes, explicit library-template exclusions, and every folder below the root opening on its `_index.md`, in both repository shapes.
- **[Industry white papers](references/standard-whitepapers.md)** — reader-led argument, evidence, deployment implications, and editorial review; load when authoring or reviewing a white paper.
- **[Delivered documents](references/standard-delivered-documents.md)** — what an externally facing document an agent produces may carry: only the current understanding, no process text or history, nothing drawn from archived or superseded documents, only people's comments, no agent or tool name anywhere, the owning organisation as author, and the rules carried in every brief and checked before delivery.
- **[Knowledge promotion](references/standard-knowledge-promotion.md)** — runtime-neutral placement, evidence, and reconciliation for durable learnings, and the durable document types, each with its format standard; it routes knowledge deliberately without mining transcripts or creating guide areas automatically.
- **Format standards** — what every type of document shares, in the [format format](references/standard-formats-format.md), every top-level front matter field KI defines among it `ki-` and kebab case in every repository, an outside tool's fields keeping their names from the one tracked list, the data file [`assets/outside-fields.json`](assets/outside-fields.json) that `scripts/shared/outside-fields.ts` restates, and the format of each type: the [standard](references/standard-formats-standard.md), the [change document](references/standard-formats-change.md) (`.change.md`, with its [template](assets/templates/change-document.md) and [worked example](assets/templates/change-document-example.md)), the [sources file](references/standard-formats-sources.md), the [design document](references/standard-formats-design.md) (`.design.md`) and the [presentation](references/standard-formats-presentation.md) (`.presentation.md`), a deck kept as Markdown with its images beside it. Load when writing or reviewing a document of one of these types. A review record kept as evidence is not a general document type: the legal skills own their own, `lgl-track-review` in `tn` and `fo-review-tracks` in `fo`.
- **[Review](references/standard-review.md)** — the one review every change, design, standard and skill takes: who reviews, with one named reviewer and one pass by default, what it is reviewed against, the anchored finding's shape, the two outcomes, Approve and Accept with changes, the four faults that hold a change back, the light-mode screenshot default, and the one review perspective; each kind's skill adds only its own anchors. Load when reviewing anything, or when writing a skill's review step.
- **[Worked exemplars](references/exemplars.md)** — annotated illustrations of the conventions in practice: the footnote-marker series and table spill, relative-link style, and a well-formed `.ki.toml` structure. Reach for these when a rule's application is a judgment call.

Out of scope by design, with their natural homes:

- **KB note-writing conventions** (zones, frontmatter, routing) → the `ki-repo-kb` skill.
- **Commit and PR conventions** → the [`ki-git`](../../repository/ki-git/SKILL.md) skill.
- **A repo's configuration and the `.ki.toml` _contract_** (the compliance marker + one-table-per-skill model) → the `ki-repo` skill. This skill owns only the TOML _formatting_ style every such table is written in.
- **SKILL.md authoring** (frontmatter, description, body altitude) → the [`ki-skills`](../ki-skills/SKILL.md) skill.

## Adding a convention set

Keep this skill a thin router so growth has one obvious shape:

1. Add `references/standard-<topic>.md`, in the [standard format](references/standard-formats-standard.md), holding the **judgment** rules only — state each rule with its _why_, justify why the topic deserves its own standard, and name what is left to the mechanical toolchain.
2. Add one entry to the **Convention sets** list above with a one-line "covers" and the link.
3. Add the topic to the list of what the `description` governs, so the new set surfaces at selection time.

Mutually-exclusive sets stay in separate files so an unrelated set never loads. If a set has a clear off-ramp to another skill, name it in the "Out of scope" list rather than absorbing it here.
