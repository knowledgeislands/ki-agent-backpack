---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-23T23:13:08Z
ki-status: in force
---

# Authoring enforcement standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Owned configuration](#41-owned-configuration)
  - [4.2 Adopting a mechanical tool](#42-adopting-a-mechanical-tool)
  - [4.3 Markdown gate](#43-markdown-gate)
  - [4.4 Commit gate](#44-commit-gate)
  - [4.5 Hosted conform safety](#45-hosted-conform-safety)
  - [4.6 Synchronisation](#46-synchronisation)
  - [4.7 Plain English for readers](#47-plain-english-for-readers)
  - [4.8 A question for the owner](#48-a-question-for-the-owner)
  - [4.9 No history in documents](#49-no-history-in-documents)
- [5. Reference](#5-reference)
  - [5.1 A good and a bad question](#51-a-good-and-a-bad-question)

## 1. Introduction

The cross-format mechanical contract for Knowledge Islands authoring. It is separate from the Markdown and TOML standards because it governs the formatter/linter boundary, wholly owned repository configuration, and safe hosted execution rather than human choices inside either document format. The sources behind these rules are in [the sources file](sources.md).

In plain terms, the `ki-authoring` skill checks and repairs a repository's authoring set-up in two modes. AUDIT reports: it compares the repository with the canonical templates and the rules, and says what has drifted. CONFORM repairs: it scaffolds a missing owned file and replaces a drifted one, subject to any declared exception and to refusing unsafe paths, and runs the Markdown formatter, in its NORMALISE phase, over the repository's Markdown. Two gates keep Markdown that fails the checks from landing: the Markdown gate, which AUDIT runs, and the commit gate, a check at commit time. Where a `package.json` exists, the commit gate is the [`ki-engineering`](../../../repository/ki-engineering/SKILL.md) rule `PKG-6`; where a committed hook exists without one, its rubric item is `MD-hook`, which is not applicable where a `package.json` exists. A hosted run proposes its writes and commands for the `ki` host to validate and run, rather than writing directly. Each rule below is there for a reason the text gives: a clean report from a tool is not proof that its fix was safe, and leftover configuration is not inert.

[Back to contents](#contents)

## 2. Scope

The mechanical side of authoring, across document formats.

### 2.1 In scope

- The configuration files `ki-authoring` wholly owns, and evidenced exceptions to them.
- Adopting or upgrading a formatter or linter.
- The Markdown gate and the commit gate.
- Safe hosted conform execution.
- Keeping the standards, rubric catalogue, generated rubric and source record in step.
- Writing everything a person reads in plain English, whoever or whatever wrote it.

[Back to contents](#contents)

### 2.2 Out of scope

- The judgment choices inside Markdown: the [Markdown authoring standard](standard-markdown.md).
- TOML presentation: the [TOML formatting standard](standard-toml.md).
- What an externally facing document may carry beyond plain English: the [delivered documents standard](standard-delivered-documents.md).
- The commit hook's existence, frame and canonical text: `ki-repo`.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Owned file** | A file the `ki-authoring` skill wholly owns: `.editorconfig` and `.rumdl.toml`. **Standard:** this one, [4.1](#41-owned-configuration) |
| **Declared exclusion** | One repository-relative folder of generated or imported Markdown, written by a recorded generator or vendored from a locked package, and covered by a hash lock, which a repository declares in `rumdl_exclude` with the verifier that records it, so that the managed `.rumdl.toml` and the Markdown audits leave it out. **Standard:** this one, [4.1](#41-owned-configuration) |
| **Decision-code exception** | One repository-relative folder, declared with its reason in `decision_code_exceptions`, that the whole-file reading of source comments and test names skips. **Standard:** this one, [4.9](#49-no-history-in-documents) |
| **Evidenced exception** | The narrow safety valve for a repository whose regular owned file must remain non-canonical, declared in `owned_file_exceptions`. **Standard:** this one, [4.1](#41-owned-configuration) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Owned configuration

The `ki-authoring` skill wholly owns `.editorconfig` and `.rumdl.toml`. AUDIT compares each regular file with its canonical template, and CONFORM scaffolds a missing file or replaces a drifted regular file.

The template exempts `CLAUDE.md` files, at the root and below, from MD041 (first line must be a level 1 heading) through `[per-file-ignores]`: root `CLAUDE.md` is preferably the import line `@AGENTS.md` plus any runtime-specific additions, and a heading above an import is noise. Every other Markdown file, `AGENTS.md` included, keeps the heading rule.

A repository whose generated or imported Markdown is written to a fixed shape and checked by its own validation, such as a knowledge graph's importer output, declares those folders, and the generator or lock that verifies each, under the owning skill's table rather than editing `.rumdl.toml` by hand:

```toml
[skills.ki-authoring]
# The knowledge graph's cards: written by its import to a fixed shape and
# checked by its own validation.
rumdl_exclude = [
  "knowledge/graph",
]
rumdl_exclude_verifiers."knowledge/graph".lock = "knowledge/graph.lock.json"
rumdl_exclude_verifiers."knowledge/graph".check = "verify:graph"
```

Each verifier is written with dotted keys under `[skills.ki-authoring]`, not as a subtable per folder, since a subtable that groups a verifier's fixed `lock`, `check` and `package` fields fails `FILES-10`.

A repository whose only `package.json` is nested, so that a root `package.json` would raise the root-package findings of `ki-repo`, names that package with a third key, and puts the lock inside it:

```toml
rumdl_exclude_verifiers."knowledge/graph".lock = "knowledge/graph.lock.json"
rumdl_exclude_verifiers."knowledge/graph".check = "verify:graph"
rumdl_exclude_verifiers."knowledge/graph".package = "knowledge"
```

A declared exclusion has these effects:

- The expected `.rumdl.toml` is the house template with the declared entries appended to its `[global] exclude` list, sorted and without duplicates or the template's own entries, after one fixed comment line. AUDIT compares the file with that expected content, so the declared entries pass and any other drift still warns; CONFORM writes the template with them, and a repository that declares none expects the template exactly.

- The Markdown audits that run in process, front matter, typed documents and folder pages, leave the declared folders out as `rumdl` does, even before CONFORM has rendered them.

- Each entry is one existing folder of generated or imported content, a repository-relative path in forward slashes. An entry that is not a string, is empty or padded, is absolute, escapes the repository with `..`, is not normalised, names the whole repository, is a glob, names a README or a Markdown file, or is not an existing folder is a warning, as is a table form; so is a declared folder that has no verifier. An ordinary authored file or folder is never excluded solely because it was declared. While any entry is in warning, CONFORM leaves `.rumdl.toml` as it is, and the Markdown audits keep reading the entry.

- The verifier is a table with a `lock` and a `check`, and takes one of three forms. It may also carry a `package`, the one folder whose `package.json` holds the `check` script; it defaults to the repository root. AUDIT hashes the raw bytes of every Markdown file in the folder against the lock itself, so an authored file the lock does not cover is never excluded, and a link inside the folder, or a symlink or held path on the way to a locked file, cannot be covered. The `check` is a package script reached from the repository's `test`, `verify`, `check` or `validate` script as a command of a `&&` chain, following `bun run <name>`; a script that hides a failure with a pipe, `||`, `;` or `&`, and a name that is only quoted, echoed or commented, are not reached.
  - A **nested `package`** is one repository-relative folder in forward slashes: not a glob, absolute, padded, `..` or non-normalised path, not a link or on a link's way, and not held. The plain rule is that the package holds both the excluded folder and the lock: the folder and the lock sit inside the package, and its own regular `package.json` is read, never a root one. An unrelated or sibling package, or a lock outside it, is a warning, so a vendoring lock, which sits at the repository root, belongs to the root package only. The `check` is then reached from that package's own `test`, `verify`, `check` or `validate` script by the same chain rules, and the command runs from the package folder, so the runner's file and the lock are named relative to it, as `bun src/verify-graph.ts graph.lock.json` for `knowledge/graph.lock.json`. The generator is still a repository path, and the byte coverage of the folder is unchanged.
  - A **Stoa nested-package lock** is `stoa-lock.json` at the repository root, at version 1 or 2, whose `source` is `../packages-stoa`, with a release, a 40-character commit and, at version 2, a `packages` list that holds the base package, `stoa-base-elements` (`stoa` in a lock from before the rename). The excluded folder is `packages/<name>` for a listed package, or the lock's `storybook` folder, and the lock's digests are relative to that folder. The check runs `bun packages/<base>/tooling/stoa.js verify`, and that tool and `tooling/lock.js` must be recorded in the lock and match it.
  - An **HNR profile lock** is `hnr-site-profile-lock.json` at the repository root, at version 1, whose `source` is `../packages-hnr-site-profile`, with a release, a 40-character commit, a Stoa release and a whole-tree `digest` that its `files` give. The excluded folder is `packages/hnr-site-profile`, and the lock's digests are relative to it. The check runs `bun packages/hnr-site-profile/tooling/hnr.ts verify`, and that tool must be recorded in the lock and match it.
  - A **generator lock** is any other JSON file outside the folder that names its `generator`, an existing non-empty file that is neither Markdown nor inside the folder, and records under `files` the sha256 of every Markdown file in the folder by repository path. The check runs a runner (`bun`, `node`, `tsx`, `deno`, `python`, `sh` or `bash`) on a repository file that names the lock on a line that is not a comment, or passes the lock as an argument; an `echo`, a quoted mention or a comment does not run it.

  For the two vendoring locks, every file the lock records must exist as a regular file with its recorded digest, and every Markdown file in the folder must be recorded, including Markdown that the vendoring tool itself does not walk, such as a `test` or `dist` folder. A lock path that is absolute or escapes the folder, a lock of another schema or version or source, and a tool the lock does not match are each a warning, as are a file that only names the folder, an empty or always-passing script, a lock that does not cover the folder and a check no test reaches. A verifier key that no entry names is a warning, and the house template's own exclude entries need no verifier.

- The declaration owns the folder's exclusion; the reason belongs in a comment above the key, and the folder's own validation must exist.

An evidenced exception is the narrow safety valve for a repository whose regular owned file must remain non-canonical. It is an array of exact currently owned filenames under the owning skill's table, with each reason as a comment on the line above its entry:

```toml
[skills.ki-authoring]
owned_file_exceptions = [
  # Preserves verbatim correspondence whose list markers are source evidence.
  ".rumdl.toml",
]
```

An exception declaration has these effects:

- AUDIT reports declared non-canonical drift as INFO with its reason; it does not count as a warning while the exception applies.
- CONFORM skips only that named regular drifted file; it does not merge a template delta, interpret local settings, or make the file canonical.
- Unknown names, entries without a reason comment, a table form, and a stale declaration against a canonical file are warnings to correct.
- A declaration never suppresses scaffolding of a missing file or the safety refusal for an unsafe path.

`.prettierrc.json`, `.prettierignore`, and `.markdownlint-cli2.jsonc` are not used. AUDIT warns while any of them survives and CONFORM removes it, because a leftover configuration is not inert: an editor extension reads it and reformats Markdown against a standard this repository does not hold.

A path that exists but is not a regular non-symlink file is a violation and is not proposed for replacement. This makes the ownership rule explicit without following a link or replacing a directory, device, or other unsafe target.

[Back to contents](#contents)

### 4.2 Adopting a mechanical tool

A gate reporting clean is not evidence that a fix was safe. It says the result satisfies the rules, which is a different claim, and the gap between the two is where a formatter does its worst damage: an autofix that corrupts a document usually produces something the same tool then accepts, so the corruption is invisible to exactly the check meant to catch it.

Adopting or upgrading a formatter or linter therefore means reading the diff, not reading the exit code. Sample the files it rewrote, in each shape the estate actually contains — nested lists, blockquotes inside list items, tables followed by prose, and any content whose meaning depends on layout. A rule that damages one of those is disabled with its reason and its reproduction recorded, so the decision can be revisited rather than rediscovered.

The same caution applies to a rule-selection flag. Confirm the tool is running the rules being claimed, because the failure mode there is also a clean report rather than an error.

Every canonical template must be stored already formatted to the house width, so that CONFORM's output is a fixed point of the formatter that governs that file type. A template the repository's own rumdl or Biome would rewrite makes CONFORM non-idempotent: the write lands, the next formatter pass — a `rumdl check --fix` by hand or CONFORM's own NORMALISE — reformats it, and the following AUDIT reports drift again, in every repository the template reaches. Round-trip each template when adding or editing one: write it, run the governing formatter, and confirm the diff is empty.

[Back to contents](#contents)

### 4.3 Markdown gate

AUDIT runs `rumdl check` against the repository's authored Markdown, and the gate has these parts:

- The excluded paths — Git metadata, generated, vendored, dependency, and runtime-projection material — are declared in `.rumdl.toml` itself rather than passed as a glob list, so a bare `rumdl check` at the repository root means exactly what the gate means.
- It also inspects Markdown frontmatter for safely removable scalar quotes under the [Markdown authoring standard](standard-markdown.md#45-frontmatter).
- The commands receive fixed argument arrays; no repository path or file content is interpolated into a shell program.
- A path the repository declares held in its `.ki.toml` (`held_paths`, [`ki-repo` standard 4.1.5](../../ki-repo/references/standard-repository.md#415-held-paths)) is never opened: every reader here tests a path against the declaration before it lists, reads or stats it, `rumdl` is told to exclude it, and a rumdl run, owned-file check or commit-gate check that would have read a held path reports held, not evaluated, never a clean pass or not applicable. A wholly held repository, `.`, is not read at all beyond its `.ki.toml`. Without a declaration nothing is held.

CONFORM requests `rumdl check --fix --preflight` in the rubric's `NORMALISE` phase — `check --fix` rather than `fmt`, because `fmt` exits zero even when unfixable violations remain and would let CONFORM report success over a file it could not settle, and `--preflight` so that a batch with a file it cannot write is refused whole rather than left half-fixed, together with host-validated direct writes for safely canonicalized frontmatter. The formatter commands are part of the session's final proposal rather than launched by a rubric item.

The [Markdown authoring standard](standard-markdown.md) defines the judgment choices left after this mechanical gate.

[Back to contents](#contents)

### 4.4 Commit gate

A repository's committed `pre-commit` checks the Markdown it stages, check-only, so a commit never carries Markdown the audit would reject ([`ki-repo`'s commit gate](../../ki-repo/references/standard-repository.md#45-commit-gate)). The check takes one of two forms:

- Where a package exists, lint-staged runs `rumdl check` over the staged Markdown under `ki-engineering` `PKG-6`, check-only: a commit never rewrites, and `--fix` stays with CONFORM.
- Where none does, the hook lists the staged Markdown and checks it where it stands; its exact line is in the canonical hook that [`ki-repo`'s commit gate](../../ki-repo/references/standard-repository.md#45-commit-gate) composes and each shape skill publishes, since `ki-repo` owns the hook's existence, frame and canonical text.

`MD-hook` requires a non-comment line that pipes `git diff --cached` to `rumdl check` without `--fix`, and is not applicable without a committed hook or where a `package.json` exists. rumdl applies the `.rumdl.toml` exclusions to the files it is named, so a staged generated or vendored file is skipped as the full gate skips it.

The direct frontmatter quote check and its conform proposals honour the repository-relative `global.exclude` patterns in `.rumdl.toml`, including directory descendants. This keeps byte-preserved capture and vendored material outside both Markdown repair paths while newly authored, non-excluded work-package and report Markdown remains checked.

[Back to contents](#contents)

### 4.5 Hosted conform safety

Rubric items change only operation-scoped drafts or request a bounded command. The session emits one final proposal: owned configuration writes first, then Markdown normalisation commands. The `ki` host validates and publishes writes transactionally, executes commands without a shell, and re-audits persistent state before deriving fixed findings.

AUDIT never exposes draft capabilities, CONFORM never writes directly from the skill, and neither mode carries a skill-local reporter or transaction layer.

[Back to contents](#contents)

### 4.6 Synchronisation

The authored standards, structured rubric catalogue, generated `rubric.md` publication, and `sources.md` refresh record describe the same conventions. A convention change updates the applicable standard and catalogue item, regenerates the publication, and reconciles the source record when provenance or refresh state changed.

[Back to contents](#contents)

### 4.7 Plain English for readers

Everything a bot writes that a person reads, in a session or going out (court documents and forms, emails, letters, reports, published pages), is in plain English and makes sense to a reader who does not know the bots' system. A reader who has to learn that system to follow a document has not been served by it.

- **No system language.** No invented terms, tags, decision labels, change or step numbers or bot shorthand. A work record, roadmap item, form or question has a code, and it is named by its title in plain words with its full code in brackets after it, as "Decide Orca adoption (PERSONAL-DOTFILES-UE-107)", never by the code alone and never by a shortened code such as "UE-107". Where a link helps, it sits on the plain words. In a reply block the tag stays only as the handle the owner answers with, with a plain gloss beside it.
- **Terms of art stay.** Plain English stays correct. A field's own term of art, whether legal, medical, financial or technical, is kept, using the word the rule, form or authority itself uses, and is explained in plain words for a lay reader on first use. Only our own internal words (invented terms, tags, codes used as handles, bot shorthand) are replaced, and a correct term is never swapped for an everyday word that says something different or less.
- **Outside references are cited by plain title first, formal reference in brackets.** A court rule, practice direction, form, statute, case or standard is named by its plain title, with its full and correct formal reference in brackets after it, and on first use is explained in plain words with why it matters here, as in "the court's guidance on cases involving domestic abuse (Practice Direction 12J, paragraph 4)". This is the same shape as a record named by title with its code in brackets.
- **Faithful, not fluffed.** Plain wording is as accurate, and as careful in tone, as the original: never padded with synonyms, never softened, never stronger. Anything rewritten into plain English, legal text above all, is then reviewed strongly, point by point against the original, so that every point of the original is still covered and none is lost or changed.
- **A filed court document keeps the court's form.** Its wording cannot carry the explanation, so a short companion note explains every reference and term in it, and the document is not ready until the note is.
- **Titles are names, never explainers.** Every title, heading, menu item, page, section, group, button and label a person reads names its subject with a noun or noun phrase, as the Wayfinder's menu does (Inbox, Outbox, Escalations), and never explains or argues. Write "Contact", not "Why contact should continue"; write a name for what a group holds, not "Needs your attention". It is an absolute rule and applies everywhere, above all in legal work: court documents and statements, change documents, reports, chats and the apps. Naming well is the hard part, and the explaining goes in the text beneath.
- **Concise, not padded.** Say it once, briefly.
- **A question for the owner is one a reader can answer alone.** It carries the five parts in [4.8](#48-a-question-for-the-owner), and a question missing a part is not asked.
- **Checked before it goes.** A document going out is read for system language and unexplained references before it goes, and any found is fixed, never passed on.

[Back to contents](#contents)

### 4.8 A question for the owner

Every recommendation, suggestion or proposed next step for the owner, in any channel or app, whether or not it is a formal question (a chat, a change document's Open section, a card), carries five labelled parts and stands on its own, so the owner can answer it without opening anything else. This is an absolute rule. A bare recommendation, or a recommendation with only a confidence, is not enough. One missing a part is not given: it goes back to its writer. A decision taken for the owner to overturn carries the same five parts.

1. **Context.** What the matter is, in plain English that needs no knowledge of the bots' system, with no invented term, tag or change or step number, each record or form named by its title with its full code in brackets after it, never by the code alone or a shortened one, and every outside reference cited in full and explained where it first appears; why it is asked now and what waits on it; what is already decided or true that bears on it; and what follows from each answer.
2. **Recommendation.** The option recommended, listed first.
3. **Confidence.** `high`, `medium` or `low`, with what the level means here:
   - **high:** the evidence is clear and the other options have no real case.
   - **medium:** a real case for another option, which the Reasoning names.
   - **low:** a close call, or a fact is missing; the fifth part names the fact.
4. **Reasoning.** Why this option over the others: the evidence, the trade-off, the cost of being wrong, and whether the answer can be undone.
5. **Confidence checks.** What check, fact, document or answer would move the confidence up a level, named so the owner or the session can go and get it. They are required for `medium` and `low`, and for `high` wherever anything would raise it; a `high` that nothing could raise may leave them out. The labels `To raise confidence` and `What would raise it` also name this part.

Each option says what it leads to, not only its name. A tag stands for the question and is never its explanation: it is only the handle the owner answers with, with a plain gloss.

**A wording change** shows the passage with the change marked in place, each deleted word labelled `[deleted: …]` and each inserted word `[inserted: …]`, so that the marks do not rest on colour alone, and then the proposed wording whole.

**A visual question** asks one thing per board: lettered pictures of the options in context, each visibly different, then the recommended letter, its confidence and a one-line reason, which are the parts above in short form, with its confidence checks added below `high`.

Where a question is delivered, how many are asked at once and how a reply is checked belong to the app or skill that delivers them, such as `ki-coordination`'s [queries standard](../../../work/ki-coordination/references/standard-queries.md#411-a-good-question).

[Back to contents](#contents)

### 4.9 No history in documents

A document holds the current state and nothing of how it got there. This is an absolute rule. It is the one owner of the rule: every other standard links here and carries no exception to it.

1. **History lives in Git.** No document keeps a log, list, archive or note of what was decided, answered, replaced, amended, withdrawn or done, or when; no "replacing", "amends" or "formerly" wording. A freshness stamp, `ki-revised`, `ki-reviewed` or a source's last-reviewed date, says how current a document is, not what happened to it, and is not history.
2. **A choice made while working is acted on and done.** No file keeps a decisions list, a decision entry, an option letter, who chose, who agreed or when. A commit does not say who agreed either: who made a change does not matter.
3. **Tags stay in the conversation.** A bare tag, such as `SEATS-FIX`, may head a question in a change document's Open section while it is open, because the Outbox, deep links and voice handover find the question by it; it leaves with the question. A decision code, a tag with its option letter or a tag with its decider or date, goes in no file and no commit subject: not in a document, nor in a source file's comments or test names, nor in a line added to a changelog.
4. **An answered question leaves Open** in the commit that applies it. Its substance becomes part of Scope, Terms and definitions or Outline, with the work in Steps, written as intent, in plain words, unattributed and undated. The Outline carries most of what the change is to do. A declined option worth keeping goes in Out of scope; a rationale, where needed, is one clause.
5. **Change documents and Now sections stay small,** within the hard limits of [the change format](standard-formats-change.md#47-size-and-the-template). When one is large, prune the part that is done, which Git keeps, and move the remaining work into a new change. A Now section is never a dated log.
6. **Decision Records stay** for rare, high-level architecture and strategy decisions only, under [`ki-decision-records`](../../../authoring/ki-decision-records/SKILL.md). A Decision Record's own decision and ratification lines ("On 2026-10-18 Robin decided") are its content, so PROV-tags does not read a decided or approved line, with or without a date, in a file named like a record (`GDR-KI-PRINCIPAL-011-the-capital.md`); a tag with its letter, a name with a date and history wording are still read there.
7. **Meeting minutes hold the current actions and open questions only,** never a decision archive.
8. **A migration overlay is not exempt.** A `migration-<topic>.md` reference states each condition it still tolerates as a plain rule, with no account of the older form or when it changed.
9. **A repository that must keep events in order, or whose scheduled job appends run state such as a shadow log,** declares those paths in `chronology_paths` under `[skills.ki-authoring]` of its `.ki.toml`; nothing here reads them. That declaration, and the decision-code exception below, are the only exceptions a repository can add; the fixed exemptions are the ones listed below, and a line about its subject's own past, a community's founding or an old product name, may end with `<!-- subject-history -->`, which spares naming wording only, never a decision account, a log opener or a decider. It differs from `ki-repo`'s [`held_paths`](../../ki-repo/references/standard-repository.md#415-held-paths) in one way: a held path is never opened, a chronology path is opened for every other rule and skipped for history only.

A bare id that other text cross-references is changed to plain words or a link by title, with the record's full identifier in brackets after it as 4.7 sets, before it is removed.

Rubric items **PROV-tags**, **PROV-history** and **PROV-state** read Markdown, including front matter, and the comments of TOML and YAML (tags and history alike), in a Cairn store as in any repository. They fail a decision tag with its option letter, hyphenated or a single word; a name or a decision with a full date; history wording such as `formerly`, `was renamed`, `previously called`, `Option A was chosen`, `Robin chose B`, a sentence opening `Previously the…`, `This replaces the old…`, `Formerly…`, `Renamed from…`, `Superseded by…`, `Update 2026-12-03:` or `Decision D-12:`; a label with its answer (`Agreed: use X`); a heading that opens Decision, Decided, Agreed or Chosen and carries a bracketed date (`## Decision (3 Dec 2026)`); `We decided to…`; `Robin decided to…`, or the same of a decision-making body (directors, trustees, governors, partners, members, owners, the board, the committee); `Option B chosen`; a sentence that is only a named person's `agreed.`; a full date in a change document's body; an Agreed, Decided or Outcomes heading in meeting minutes; and an awaiting or approved state in a store record. They do not read fenced blocks, where protocol examples live (a fence closes only on the opener's character, at least as long, and a fence never closed hides nothing: its lines are read); changelogs (a top-level `changelog/` or `changelogs/` folder, and a file named `CHANGELOG`, `HISTORY` or `RELEASES` at any depth, since a changelog is chronological by nature), review artefacts (`<name>.review/`, `reviews/`, and the review records under `docs/reviews/`), test fixtures and vendored or knowledge material, all as top-level folders of the repository like the next group; source material and inbound captures (`+/`, `resources/`, `sources/` and the `sources-*` mirrors) and journal notes (`journal/`), which are dated by nature and exempt only as top-level folders of the repository, never the same names deeper in the tree; or the declared chronology paths. A decision still ahead ("if approved by" or "a dependency on an answer still to come"), the approval phrase of an external body or of an outside document (the phrase alone, so a decider named beside it is still a breach), a dependency field ("**Depends on:** U1; X answered by Robin"), a standing rule in the present tense with no date or relative time ("each approved by Robin"), while its past or dated form is read, an outside document's status with its issue date, byline or approval route, a cited source's own status in a `[B]` reference entry, a bracketed event or organisation with its date ("(ESA Open Industry Workshop, 6 October 2026)", "(Employment Tribunal, 12 March 2026)"), and the bracket on a heading or event line that opens with an event word and says no decision ("## Hearing (12 March 2026)", "Meeting [3 Feb 2026]"), a table that lays out options (a header with an Option, Choice or Alternative column, or option letters: its tags and letters are content, while a row that states a confidence or a chosen, decided or recommended option is read), a blockquote that clearly quotes someone else, in quotation marks or with a `— Name` attribution line (its own "decided" or "agreed" is not this document's account, though a tag with its letter and a full date stay read; an author's own callout blockquote, a GitHub alert included, is read like prose), quoted speech in quotation marks, open or negated wording that touches the decision ("not decided", "has not been approved by", "whether Robin decided to", "has Kim agreed to"; "not approved" in a store record), a sub-paragraph letter in a statute, rule or form reference ("rule 28.3(4)(b)", "s.25(2)(a)", "para 4(c)"), a label and its article ("HNR: a plan", "HNR: a `folder`"), a freshness stamp (`Last updated: 3 December 2026`, which 4.9.1 says is no history), a question word ("Who decides:"), an option letter beyond `h`, `formerly` before a name or a state, and, under a site's `content/` and `public/`, history wording about the subject are not breaches; `formerly called` and `was renamed` are. `scripts/provenance-added-lines.ts` runs the same checks on the lines a commit adds and on its subject, so a new breach is refused at the commit; the hooks `ki repo conform` writes call it.

What is read where: the audit's PROV items read the documents named above, whole, and PROV-codes reads source comments and test names whole. The commit-time script reads the same documents, and also source files and changelogs, on the lines a commit adds only. It diffs with rename detection, so a moved file adds no line and an edit adds only the lines it touches; an edited line that still holds an older breach is refused, and touching the line clears it. A submodule, a symbolic link and a deleted file are not read.

At commit time the script refuses a decision code in the comments or test names of a source file, or on a changelog line. Source files are TypeScript, JavaScript (with JSX), Python, Swift, shell (and an extensionless script whose first line names a shell, Node, Bun, Deno or Python), CSS with SCSS and Less, HTML, Vue, Svelte and Astro (their HTML comments, the `//` and `/* */` comments of their `<script>` and `<style>` blocks, and Astro's front matter), and templates (Handlebars, Mustache, Nunjucks and Jinja, EJS and ERB, Liquid, Go and chezmoi templates), where a template named for the file it renders, such as `run.sh.tmpl`, is read as that language too. Test names are the title of a `test`, `it` or `describe` call and their kin, a Swift `@Test` or `@Suite` title and a bats `@test` title; a Python test is read through its docstring, as every docstring is, and not by its function name. A decision code there is a hyphenated tag followed by a lower-case option letter, after a space, a colon or an arrow, or in brackets; a hyphenated tag with its decider ("decided by Robin", "Robin agreed"); a hyphenated tag with a full date and a decision word on the same line; or, in source only, a hyphenated tag with a name and full date in brackets. It does not read code or a string that titles no test, since a fixture is a test's data; inline code in backticks, which quotes the form rather than using it; a single upper-case word before a letter, such as a format or acronym name; a tag inside a path or URL, an `X-` header name with its value, a letter after an equals sign or before a slash, or a copyright mark; letters that list fixtures, two letters joined by "and", "or" or "with"; an abbreviation such as `e.g.`; a test identifier whose last part is a number, such as `SANCT-EDIT-019`, before a word such as "a"; a bare tag; a dated tag on a changelog line with no decision word, since a dependency bump carries a package and a date ("Bump REACT-DOM, Dependabot, 2026-12-03"); JSX text between tags, which is read as code; a minified file; the folders exempt above; declared chronology paths; or the check's own source and tests in `scripts/`, whose examples and fixtures are its subject.

Rubric item **PROV-codes** reads the comments and test names of every source file whole, by the same rules as the commit-time script, and fails each decision code it finds. It takes its file list from Git, the files Git tracks or does not ignore, asked from the folder audited, so an ignored tree such as `.venv/` or `build/` is never read and a subfolder reads as its repository does; outside a Git work tree it does not run and says so. It skips a file over 256 KB, which covers generated HTML reports and bundles, and a file it cannot read; it opens a file with no extension for its first line only, and reads it whole only when that line names an interpreter. A lead runs the same reading on demand from anywhere inside a repository with `bun "${XDG_DATA_HOME:-$HOME/.local/share}/ki/backpacks/knowledgeislands/ki-agent-backpack/skills/keystone/ki-authoring/scripts/provenance-added-lines.ts" --all`, which reads the same files and lists each decision code it finds and each declared exception it cannot honour, and exits 1 when there is any. Paths after `--all`, relative to the current folder, narrow it to those files or folders, so `--all .` reads the current folder. Changelogs are never read whole.

A repository that keeps older material as it is, such as design boards whose comments carry the codes of their time, declares each such folder in `decision_code_exceptions` under `[skills.ki-authoring]`, with the folder in `path` and why it stays in `reason`:

```toml
[skills.ki-authoring]
decision_code_exceptions = [
  { path = "docs/design", reason = "Design boards kept as the record of the design work." },
]
```

A decision-code exception has these effects:

- PROV-codes and `--all` skip every file in the folder, and a declared exception reports nothing but the pass, which names the folders it skipped, so it raises no warning.
- It covers the whole-file reading only. The commit-time script still refuses a decision code on a line a commit adds there, and the documents in the folder are still read by PROV-tags, PROV-history and PROV-state.
- Each entry is a table with a `path` and a `reason`. Each of these is a PROV-codes finding, and the folder is still read: an entry with no reason or an empty one; a path that is a glob, starts with `/`, or has an empty, `.` or `..` part (`docs//design`, `./docs`, `../x`), a trailing `/` alone being allowed; a path that is not an existing folder, such as a file or a missing path; a path whose case differs from the folder's own name; a path with a symbolic link in any of its parts; and an entry that is not such a table, such as a bare path string. A held folder is honoured without being opened.

An answer applied, before and after:

```markdown
## 7.1 Questions

### SEATS-FIX: How many seats does the pool open with?

Context: the pool opens empty and a first seat waits for a request.
Recommendation: open with two seats.
```

```markdown
## 2.1 In scope

- The pool opens with two seats, so a first request is served at once.

## 7.1 Questions

None.
```

The commit that applies the answer carries it in its body in plain words, as "The pool now opens with two seats", with no tag, letter or decider.

[Back to contents](#contents)

## 5. Reference

### 5.1 A good and a bad question

The worked pair for [4.8](#48-a-question-for-the-owner). It is invented and describes no real record: the subject is a fictional choir, and each title names its subject with a noun phrase, as [the titles rule](#47-plain-english-for-readers) sets.

The bad question:

```markdown
## Rehearsal night

Move to Thursday?

a) Yes (recommended)
b) No
```

It explains nothing (why move at all, and why Thursday?), says nothing of why it is asked now or what waits on it, gives no confidence, no reasoning and no confidence checks, and its options lead nowhere. The good question:

```markdown
## Rehearsal night from January

**Context.** The fictional Marlow Street Choir rehearses on Tuesday evenings in the church hall. The hall's new tenant has booked Tuesdays from 11 January, so the choir must move or find another room. Thursday evening is free in the same hall, but three of the twenty singers work late on Thursdays. The spring concert is unaffected by either answer, and the hall must be told by 4 January to hold Thursday. If the choir moves, it keeps its room and may lose those three singers; if not, it must find and pay for another venue.

**Recommendation.** a) Move to Thursday.

**Confidence.** Medium: there is a real case for finding another Tuesday venue, which would keep all twenty singers.

**Reasoning.** The hall is free, cheap and known, and a move can be undone at the next term. Another venue costs money and time to find and may be no better. Losing three singers is the main risk, and they may yet be able to come.

**Confidence checks.** Asking the three singers whether they can attend on Thursdays would settle the main risk and make it high.

**Options.**

- a) **Move to Thursday** (recommended): the choir keeps its hall and may lose three singers.
- b) **Find another Tuesday venue:** every singer can stay; it costs money and time to find a room.
- c) **Pause rehearsals until a room is found:** nothing is decided now; no rehearsals take place meanwhile.
```

[Back to contents](#contents)
