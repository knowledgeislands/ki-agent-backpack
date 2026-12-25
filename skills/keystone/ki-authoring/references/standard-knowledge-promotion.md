---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-24T15:43:25Z
ki-status: in force
---

# Knowledge promotion

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Placement ladder](#41-placement-ladder)
  - [4.2 Document types](#42-document-types)
  - [4.3 Promotion loop](#43-promotion-loop)
  - [4.4 Classifying user-level instructions](#44-classifying-user-level-instructions)
  - [4.5 Replaceable execution environments](#45-replaceable-execution-environments)
  - [4.6 Boundaries](#46-boundaries)

## 1. Introduction

Useful knowledge starts as a local observation and becomes durable only when its scope and evidence warrant it.

This is a manual routing standard, not a transcript miner or a reason to create a new guide area. The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

Where durable knowledge goes, and the types of durable document.

### 2.1 In scope

- The placement ladder of guidance layers and durable homes, and the evidence for each.
- The durable document types and their format standards.
- The promotion loop, and classifying user-level instructions.
- Keeping knowledge independent of a replaceable execution environment.
- Where an artifact's files live, and why a cloud artifact is never a durable home.

[Back to contents](#contents)

### 2.2 Out of scope

- The format of each document type: its format standard.
- Permission to write an approved learning: user confirmation governs it.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Placement ladder** | The one table of where knowledge is placed: the guidance layers first, then the other durable homes, from session context to roadmap or plan, used to choose the narrowest durable home that reaches the people and agents who need the knowledge. **Standard:** this one, [4.1](#41-placement-ladder) |
| **Guidance layer** | One of the places guidance can live, from the user's own instructions to a single piece of work, each reaching a different set of sessions: user, agent host, repository, skills and the work. **Standard:** this one, [4.1](#41-placement-ladder) |
| **Document type** | The kind of a document, such as standard, change or sources: the same word in its `ki-document-type` field and its file name. **Standard:** [format format](standard-formats-format.md#41-document-types) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Placement ladder

Choose the narrowest durable home that reaches the people and agents who need the knowledge. The first five rows are the guidance layers, from the user's own instructions to a single piece of work: each holds only what is true of every session it reaches, and anything narrower goes down a layer. The rows after them are the other durable homes and the places knowledge passes through on its way to one.

| Layer or place | Reaches | What belongs there | Promotion evidence | Where | Reconciliation |
| --- | --- | --- | --- | --- | --- |
| **User** | Every session the user runs, on every agent host | The user's own preferences and machine conventions that hold everywhere, such as how they are spoken to, their spelling and their handles; never a repository rule | It applies across repositories and agent hosts for one user | The user's synchronised user-level instructions and configuration | Remove repository copies unless the repository has an independent reason to state it |
| **Agent host** | Sessions of one kind, such as Claude Design, ChatGPT or Claude Code in a repository | What that kind of session does with its own outputs and channels | It holds for every session of that kind, and differs between kinds | A section per host in the skill that governs the host or the work, and that host's own user file for its runtime habits; never the user layer | Move it out of the user layer to its host section, leaving no copy |
| **Repository** | Sessions working in that repository | A standing rule needed for most work there, and only what is specific to working there beyond its skills | It is always-on, stable, and repository-wide | Portable guidance in `AGENTS.md`, kept minimal, with `.ki.toml`; runtime-specific guidance only in that runtime's file, such as `CLAUDE.md` | Replace lower-layer copies with a concise pointer or remove them |
| **Skills** | Every session that uses the skill | Shared ways of working: a reusable agent operation that needs selection-time discovery, a procedure, or a checker | The same operation recurs across contexts and has a clear capability owner | The owning skill and its supporting references, in the backpack, linked or vendored | Keep the standard normative; make the skill point to it rather than duplicate it |
| **The work** | The sessions in one piece of work | Who takes part, each one's route, and where each one's outputs go | It holds for that piece of work and no other | A meeting's agenda, or a work package's `_index.md` | It goes with the work; promote anything that outlives the work by the rows here |
| Session context | The one session | Tentative observations and the current work state | It remains useful after the session, or recurs in another task | Promote using the other rows; do not treat runtime memory as the canonical record | Leave transient context behind once its durable owner exists |
| Runtime memory | One user's sessions in one runtime | A stable personal retrieval aid for one runtime, not a standing repository rule | An explicit, narrowly scoped opt-in and review show it is useful beyond the session but has no shared owner | The selected runtime's memory, only while that opt-in remains effective | Promote durable value to its reviewed repository or KB owner; do not keep a divergent local copy |
| On-demand guide | Sessions in a repository that load it for the task | A bounded procedure with a known reader that need not be loaded every session | A repeatable task needs detail but not standing context | An existing appropriate `docs/guides/` area | Keep orientation to a one-line pointer; do not create a guide area by default |
| Shared standard or reference | Every repository and skill that cites it | A rule, source or method used by more than one repository or skill | It has cross-repository reach, is normative, or needs authoritative provenance | The owning `ki-*` skill's standard/reference, or a source list; a decision record only for a rare high-level architecture or strategy decision under [4.9](standard-authoring.md#49-no-history-in-documents) | Replace repository copies with a pointer to the shared owner |
| Roadmap or plan | Whoever takes up the work in its owning repository | Unfinished work, a dependency, or a future decision | It needs prioritisation or execution, not merely recall | The owning repository's roadmap or plan | Do not disguise open work as a convention or memory |

[Back to contents](#contents)

### 4.2 Document types

A durable document has a type, and each type has its format standard, all following the [format format](standard-formats-format.md):

- **Standard:** the rule itself, in the owning skill's `references/`, as the placement ladder above routes it; its format is the [standard format](standard-formats-standard.md).
- **Change document:** a proposed change to one or more standards, kept in the work package of the work that proposes it, carrying the design outline and a planning section; its format is the [change format](standard-formats-change.md). A design note proposing a change is a change document. `ki-work-package`'s [change documents](../../../work/ki-work-package/references/standard-work-package.md#46-change-documents) section owns its life cycle, from draft to deletion, with [`ki-work design`](../../ki-work/SKILL.md) for the design loop.
- **Design document:** the design that stands, of any kind, changed only through change documents, under `docs/design/` in a repository; its format is the [design format](standard-formats-design.md), and [`ki-design`](../../ki-design/SKILL.md) owns its life cycle.
- **Presentation:** a deck of slides with their speaker notes, kept as Markdown beside what it presents, or under `docs/presentations/`, and exported to a deck only as a derived copy; its format is the [presentation format](standard-formats-presentation.md).
- **Sources file:** a skill's record of the outside specifications and decisions its standards rest on; its format is the [sources format](standard-formats-sources.md).

Run briefs, run reports and the work package's own files keep the shapes their owning skills set.

Transitional rule: an existing `.design.md` design note whose `ki-document-type` is not `design` stays readable as a change document during the rollout and is not renamed, since a reader goes by `ki-document-type`, not the name; delete this line once none remains.

[Back to contents](#contents)

### 4.3 Promotion loop

1. Capture the observation with enough context to judge it, but do not make a durable write by default.
2. Classify its scope: session, user, agent host, repository, reusable operation, a piece of work, shared governance, or unfinished work.
3. Test the evidence in the placement ladder and choose one owner.
4. Write or update that owner only with the appropriate confirmation and verification.
5. Reconcile the source layer: remove a duplicate, replace it with a pointer, or explicitly retain it only when it serves a different audience.
6. Revisit the placement when its scope changes; promotion is not a reason to preserve obsolete lower-layer copies.

**Owner niggles.** A niggle, a small correction the owner has to make to delivered work, is always captured at step 1, with its cause, where the commits that make each correction are read, one for each occurrence. Every occurrence is recorded, repeats included. A cause that an earlier lesson already names has recurred, which is the promotion evidence: it goes through steps 2 to 5 to its owner as a rule or a check, and the repeat's line links that rule or check.

[Back to contents](#contents)

### 4.4 Classifying user-level instructions

Use this method when an owner asks for an existing user-level instruction file, such as a rendered personal runtime instruction file or one it imports, to be reviewed for content that belongs elsewhere. The input is prose the owner supplies or a tracked source the owner points to, never a scan of a home directory.

1. Take one section at a time.
2. Compare it with the current standard of the skill or repository that would own it.
3. Classify it as exactly one of:
   - **Already owned:** the owning standard already states it. Remove it from the user file or leave a pointer.
   - **Missing portable doctrine:** reusable doctrine its owner lacks. Generalise it into the owning skill through that skill's change route rather than copying personal prose.
   - **Conflicting:** it contradicts the current portable standard. Retire it; do not promote it.
   - **Repository fact:** it applies to one repository. Route it to that repository's `AGENTS.md`.
   - **Personal or machine-specific:** an interaction preference or local binding. Retain it in user scope.
4. Verify each affected skill without the user file: in a session that loads no user-level instructions, confirm that the skill's tracked files state every rule the reviewed sections relied on. Route a gap to the owning skill, not back to user scope. When user-level evidence is unavailable, report that as a limit rather than a pass.

The [`ki-repo-dotfiles-chezmoi`](../../../repository/ki-repo-dotfiles-chezmoi/SKILL.md) agent-instruction layering rule points here; [`ki-skills`](../../ki-skills/SKILL.md)' `KI-SHAPE-10` remains the skill-level portability judgment.

[Back to contents](#contents)

### 4.5 Replaceable execution environments

An agent runtime or coordination system is additive, not the durable owner of a repository's knowledge or operating model. A runtime can be replaced, so what matters must live where the repository can still be read without it. Keep each of these in its repository-owned home:

- purpose;
- procedures;
- authority;
- accepted decisions;
- work state;
- verification evidence;
- residual learning.

Runtime memory, task conversations, and scheduler history may aid execution but must not be the only record needed to understand or continue the work.

The continuity test is practical. With the repository, its referenced durable sources, and verified declared skills and tooling, can a person or another execution environment determine:

- what matters;
- what happened;
- what remains;
- what authority is required;
- how to proceed?

This is not a promise of dependency-free or offline operation. Keep secrets outside Git, declare external dependencies and access prerequisites, and retain non-secret evidence locators.

Changing the executor neither changes repository authority nor permits replaying uncertain work; reconcile in-flight claims, holds, and returned evidence before handover.

**Files first.** Files are the source of truth for every design system and every artifact worth keeping, such as a canvas, a deck or a dashboard: in a Git repository, or, for material unsuitable for Git, in the [sources store](../../ki-repo/references/standard-repository.md#421-kind-and-stores) the repository declares. An artifact's files live in the repository of the thing it serves; one that serves no single repository lives in the principal repository of the territory it serves, or of the territory that owns the work when it spans several.

**A cloud artifact is never a durable home.** A cloud artifact, canvas or design-system artifact is only a published view of those files, refreshed from them and never edited as the source, and it records its url, type, publishing account and source revision. The way out of the account that holds it is writing its files to disk, never publishing an artifact for another account to read. [`ki-design-system`'s Projections](../../../design/ki-design-system/references/standard-design-system.md#411-projections) sets how a view records its account, who republishes it and the two routes to disk.

[Back to contents](#contents)

### 4.6 Boundaries

- `AGENTS.md` holds portable repository guidance; runtime files hold only genuinely runtime-specific detail.
- A reference holds the detailed rule or evidence; a skill owns reusable execution. Neither should restate the other wholesale.
- Existing guides are destinations when appropriate; this process does not automatically invent documentation structures.
- User confirmation governs durable learning writes. This standard decides where an approved learning goes; it does not grant permission to write it.
- Agent-local auto-memory is off by default. Route candidate learning through existing repository intake and approval rules into reviewed guidance or an appropriate KB note; a runtime's auto-memory is never the canonical store. A KB's tracked `Admin/MEMORY.md` remains its repository index, not agent-local auto-memory.

[Back to contents](#contents)
