---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-26T20:44:47Z
ki-status: in force
---

# Knowledge Islands repo standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Layer 1 — repo files](#41-layer-1--repo-files)
    - [4.1.1 Root files](#411-root-files)
    - [4.1.2 `.ki/` — legacy migration state, not an executor](#412-ki--legacy-migration-state-not-an-executor)
    - [4.1.3 Top-level folders and folder names](#413-top-level-folders-and-folder-names)
    - [4.1.4 File names](#414-file-names)
    - [4.1.5 Held paths](#415-held-paths)
  - [4.2 Repository kind and Knowledge Base stores](#42-repository-kind-and-knowledge-base-stores)
    - [4.2.1 Kind and stores](#421-kind-and-stores)
    - [4.2.2 Project shapes](#422-project-shapes)
    - [4.2.3 General Project](#423-general-project)
  - [4.3 Repository write authority](#43-repository-write-authority)
  - [4.4 Working areas](#44-working-areas)
  - [4.5 Commit gate](#45-commit-gate)
  - [4.6 Layer 2 — core GitHub settings](#46-layer-2--core-github-settings)
    - [4.6.1 Repository settings](#461-repository-settings)
    - [4.6.2 Package.json identity & metadata](#462-packagejson-identity--metadata)
  - [4.7 Layer 3 — deeper GitHub](#47-layer-3--deeper-github)
  - [4.8 Repository naming](#48-repository-naming)
  - [4.9 Visibility](#49-visibility)
  - [4.10 Island maturity](#410-island-maturity)
  - [4.11 Per-repo overrides](#411-per-repo-overrides)
  - [4.12 Coverage cascade](#412-coverage-cascade)
  - [4.13 Applying it](#413-applying-it)
  - [4.14 Verifying it](#414-verifying-it)
    - [4.14.1 Running the audit](#4141-running-the-audit)
    - [4.14.2 What is read locally and what is read from GitHub](#4142-what-is-read-locally-and-what-is-read-from-github)
    - [4.14.3 Greening up a repository](#4143-greening-up-a-repository)
  - [4.15 Conformance](#415-conformance)
  - [4.16 Repository housekeeping](#416-repository-housekeeping)
  - [4.17 Entering a repository](#417-entering-a-repository)
- [5. Reference](#5-reference)
  - [5.1 The `.ki.toml` tables this standard uses](#51-the-kitoml-tables-this-standard-uses)
  - [5.2 The `package.json` identity fields](#52-the-packagejson-identity-fields)
  - [5.3 The canonical hook, step by step](#53-the-canonical-hook-step-by-step)
  - [5.4 The hook checks](#54-the-hook-checks)
  - [5.5 The plan of `gh` commands](#55-the-plan-of-gh-commands)
  - [5.6 The agent and documentation file names](#56-the-agent-and-documentation-file-names)

## 1. Introduction

> **Temporary v0.4.0 bridge:** AUDIT accepts the exact predecessor `tools-ki` `.gitignore` bytes alongside the current composition. CONFORM still emits only the current composition; any predecessor-byte drift remains a failure. Remove this repository-specific exception after released v0.4.0 governs `tools-ki` CI and the current `.gitignore` is restored.

This standard says what a Knowledge Islands repository carries, so that repositories look and behave alike and that sameness is something a tool can check rather than something people remember. A Knowledge Islands repo is a Git repository that carries a `.ki.toml`, and the file's presence is the compliance marker. The standard applies to any such repository: the [`knowledgeislands`](https://github.com/knowledgeislands) organisation is the reference set it was derived from, not its boundary.

The rules fall into three layers: the files in the repository (Layer 1), the core GitHub settings (Layer 2), and the deeper GitHub settings for security and Actions (Layer 3). They were derived and applied on 2026-05-31 from an audit of all 10 `knowledgeislands` repos. The structured catalogue under `../scripts/rubric/` is the executable source, hosted by native `ki repo` operations. The sources behind these rules are in [the sources file](sources.md).

Sections 1 to 4 say what each rule requires and why. The precise material that tools read and people only look up, the `.ki.toml` tables, the `package.json` identity fields, the canonical hook step by step, the hook checks and the plan of `gh` commands, is in [section 5](#5-reference), and the rules point to it where they need it.

[Back to contents](#contents)

## 2. Scope

The configuration every Knowledge Islands repo carries, locally and on GitHub, and how it is applied and verified.

### 2.1 In scope

- Layer 1, the repository files, including orientation, the ignore contract and the legacy `.ki/` state.
- The top-level folders every repository shares, and the case of folder names.
- The repository kind, a principal repository's kind, store roles and Project shapes.
- Repository write authority, working areas, sharing what a session makes, and the commit gate.
- Layer 2, the core GitHub settings and `package.json` identity, and Layer 3, the deeper GitHub settings.
- Repository naming, visibility, island maturity, per-repo overrides and the coverage cascade.
- Applying, verifying and conforming to the standard.

[Back to contents](#contents)

### 2.2 Out of scope

- The full `.ki.toml` contract: [the `.ki.toml` standard](standard-configuration.md).
- The routing of durable documentation: [documentation topology](standard-documentation-topology.md).
- The record shape and retention of specialist working-area subareas: their owning skills.
- How an authorised commit is prepared: [`ki-git`](../../../repository/ki-git/SKILL.md).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Knowledge Islands repo** | A git repo that carries a `.ki.toml`, whose presence is the compliance marker. **Standard:** this one, [1](#1-introduction) |
| **Working areas** | The fixed `+/` and `-/` scaffold, holding temporary inputs to further work and temporary produced outputs. **Standard:** this one, [4.4](#44-working-areas) |
| **Partial knowledge base** | A repository holding some of a whole knowledge base's zones, which people outside Knowledge Islands also commit to; it carries no `.ki.toml`, and its host declares it as the `shared` store role. **Standard:** this one, [4.2.1](#421-kind-and-stores) |
| **Primary shape** | The declared `primary_shape`: one core shape, `ki-repo-project` for a general Project, or `ki-repo-kb` for a Knowledge Base. **Standard:** this one, [4.2.2](#422-project-shapes) |
| **Org default** | The rubric's default for a check, which a repo may flip only for an overridable check in `[skills.ki-repo.checks]`. **Standard:** this one, [4.11](#411-per-repo-overrides) |
| **Island maturity** | The level an island declares in `maturity`, on the fixed ordinal scale `founding`, `growing`, `settled`, `thriving`. **Standard:** this one, [4.10](#410-island-maturity) |
| **Housekeeping** | A repository's own recurring upkeep (layout and lint checks, syncs, drift, index rebuilds), declared in its `.ki.toml`, with a row in the jobs register that names the repository. **Standard:** this one, [4.16](#416-repository-housekeeping) |
| **Coverage cascade** | The audit that, once `.ki.toml` confirms a ki-repo, checks it declares every governance skill whose applicability is detectable in it. **Standard:** this one, [4.12](#412-coverage-cascade) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Layer 1 — repo files

The files every repo carries at its root, the legacy `.ki/` state, and the folders every repo shares.

#### 4.1.1 Root files

Every repo carries these at the root. A local audit reads the selected checkout's repository tree, configuration, and package metadata first. A remote-only or scheduled audit with no filesystem reads the GitHub default branch through its API instead. Neither mode silently substitutes the other source; findings identify the source used.

| File | Why |
| --- | --- |
| `README.md` | The repo's entry point. ‡ |
| `LICENSE` | The declared license's text (default MIT); proprietary copyright text if `license` is `UNLICENSED`. |
| `.gitignore` | Composes declared skill-owned ignores, retains visible repository-specific rules, and excludes generated output. |
| `.editorconfig` | Shared editor defaults across the workspace toolchain. |
| `CLAUDE.md` | Agent instructions — the always-loaded anchor for any repo-specific gate or convention (skills rubric SHAPE-7). |
| `.ki.toml` | Opens with the standard conformance header and declares expected config under `[skills.ki-repo]`. † |

† The values it carries: mandatory `title`, `description`, and `capital` (the territory Capital, a canonical HTTPS GitHub URL), `visibility`, the declared `license` (SPDX id, default MIT), and any per-repo check overrides. A repository that declares `ki-work-roadmap` also carries its stable `repo_code` here. An optional `held_paths` array names the paths the repository holds, as in [4.1.5](#415-held-paths).

‡ The root `README.md` is not a folder page: `docs/` and every folder below it open on `_index.md` alone, in a project repository and a Knowledge Base alike, with no `README.md` pointer beside it, under `ki-authoring`'s [folder pages](../../ki-authoring/references/standard-readme.md#46-folder-pages). DOC-2 warns on a `docs/` with no page, and on a `docs/README.md`, an old position the one-time migration renames to `docs/_index.md`.

**Baseline governance is declared, not assumed.** Every Knowledge Islands repo is governed by `ki-repo` **and** `ki-authoring`; both are required declarations — a `.ki.toml` missing `[skills.ki-authoring]` is a FAIL (`authoring-baseline`). Authoring is no longer an implicit universal hidden in the tooling ([ADR-KI-HARNESS-005](../../../../docs/decisions/ADR-KI-HARNESS-005-validate-down-ki-toml-contract.md)); the config shows the full governance set. Portable tokenomics and the real environment capabilities mapped from `[skills.ki-repo].supported_runtimes` are likewise explicit required capabilities. `ki-repo` derives the exact names and checks their declarations without reading sibling-owned contents; verified source resolution and managed runtime projections remain host evidence.

**Foundation scaffolding is owner-controlled and bounded.** `ki-repo` owns the file-level contract and writes the exact opening conformance header, its `[skills.ki-repo]` block, and the required bare `[skills.ki-authoring]` foundation marker. Its native CONFORM session creates a missing file with all three, or prepends only a missing header and appends only a missing exact root marker to a partial file; a dotted `[skills.ki-repo.checks]` sub-table alone does not satisfy `[skills.ki-repo]`. Apart from those bounded additions it preserves all existing bytes, is idempotent, and makes no write in dry-run. Sibling skills may conform their own tables under the validate-down/conform-down boundary. CONFORM completes this local repair before any live GitHub work, which [4.13](#413-applying-it) governs, and carries no TOML template for another skill.

**Native self-check capability is required.** A confirmed ki-repo must be auditable by resolving its declared governance roots to compatible registered operations in the verified active installed collection. It is not self-sufficient by carrying a vendored `.ki/bin` runner: package-local runners, manifests, and a nearby backpack checkout are not execution fallbacks.

`ROADMAP.md` is **expected but not required** — a warn, not a fail. A project repository and a Knowledge Base alike keep it at the root, with the roadmap's records in `docs/roadmap/items/`, under `ki-work-roadmap`'s [Repositories it applies to](../../../work/ki-work-roadmap/references/standard-repository-roadmaps.md#41-repositories-it-applies-to).

**Root orientation for a multi-runtime repo.** When a repo's declared [`supported_runtimes`](standard-configuration.md#43-backpacks-and-the-skills-namespace) includes a runtime other than `claude-code` (e.g. `chatgpt-codex`), the repo's orientation should live in a literal physical root `AGENTS.md`, not an `@`-import index or a redirect to `CLAUDE.md`, since a non-Claude-Code runtime can't resolve that syntax. Any root `CLAUDE.md` then contains a bare `@AGENTS.md` import line and stays a thin, Claude-only appendix.

`RUNTIMES-4` reports violations as WARN while the existing estate is conformed; promotion to FAIL requires a separately reviewed conformance boundary. The check is root-only and does not infer a violation from nested orientation files.

A repo whose `supported_runtimes` is `["claude-code"]` only has no reason to split: `CLAUDE.md` alone, with its own topic-file imports, is sufficient.

**Claude orientation location.** `.claude/CLAUDE.md` is not an orientation location, at repository root or within a nested package. `RUNTIMES-5` fails on each such repository file independently of the declared runtimes. Move shared guidance into root `AGENTS.md` and Claude-only details into root `CLAUDE.md` after reviewing their scope; the audit does not move or delete either file.

**Repository skill links.** The `ki-` links in `.agents/skills/` and `.claude/skills/` are machine-local projections of the installed backpack, ignored by Git, so a backpack that retires, renames or moves a skill leaves them dangling. `RUNTIMES-8` warns on each link that does not resolve, naming its target, except `ki-self` (`RUNTIMES-3`) and a vendored copy (`RUNTIMES-6`), which have their own checks. It warns rather than fails because conform's initial audit must pass before it writes, and `ki repo repair` is what re-points or removes the link; the audit changes nothing.

**Orientation records local facts and points at the skill.** A root `AGENTS.md` (or `CLAUDE.md` where it is the only orientation file) carries what is true of this repository and nothing a declared skill already owns: its subject, its paths, its published surface, its own scripts, and the working rules that are genuinely local. A restated skill rule is a second copy of a governed contract in a file nothing checks, so it goes stale silently and then contradicts the skill it was copied from — and because orientation is always in context, the stale copy is the one an agent acts on. Where orientation needs to invoke a governed rule, name the skill or the Decision Record and stop there rather than summarising its content. The one shared block is the orientation section `ki-work-package` sets for every `AGENTS.md`, naming the work package the repository serves, under [a repository stands on its own](../../../work/ki-work-package/references/standard-work-package.md#418-a-repository-stands-on-its-own). `ki-repo` reviews this as a governance lens rather than a mechanical check: judging whether a sentence restates a contract needs the skill's text, not a pattern match.

**Repository-local ki-self projection.** A repository may author a local `ki-self` at `.agents/skills/ki-self/`; this is its one canonical committed source and Codex reads it directly. It is repository-specific governance, not a bootstrap payload or installed-backpack capability. If `claude-code` is declared in `supported_runtimes`, `.claude/skills/ki-self` must be a non-broken relative symbolic link resolving to that canonical source. If Claude Code is not declared, that projection must be absent. Do not maintain a copied Claude skill directory. This check is conditional because `ki-self` itself remains optional; once present, its runtime projection must match the declared support surface.

**Runtime skill ignore contract.** `.gitignore` follows the declared `supported_runtimes`: `claude-code` requires `.claude/skills/*`; `chatgpt-codex` requires `.agents/skills/*`. Every repository re-includes the reserved canonical `.agents/skills/ki-self/` source with `!.agents/skills/ki-self/` and `!.agents/skills/ki-self/**`, regardless of the declared runtime set, so it remains trackable whenever a repository elects to author it. These rules keep bootstrap-created links out of history without excluding the canonical local source.

**Compositional ignore contract.** `ki-repo` is the sole writer of the root `.gitignore`. It derives a dependency-stable sequence of marker-bounded blocks from the repository's declared skills, while each contributing skill owns only the rules and explanatory comment in its named block. This central composition is one atomic file proposal: contributing skills do not race to write overlapping versions of `.gitignore`.

The `ki-repo` block reserves `reports/` at any depth for disposable generated reports, with no exception now that a work package keeps no reports, and `tmp/` at any depth for the disposable working area below, and includes common OS/editor temporary files, local Claude settings, log files, and the runtime-skill rules above. It deliberately leaves `.vscode/` and a generic `logs` directory unmanaged because repositories may commit shared editor configuration or durable operational logs. [`ki-engineering`](../../../repository/ki-engineering/SKILL.md) contributes dependencies, compiled output where no website skill owns it, TypeScript caches, package-manager logs, and real environment files. [`ki-repo-website`](../../../repository/ki-repo-website/SKILL.md) contributes its generated `dist/` seam. [`ki-repo-website-cloudflare`](../../../repository/ki-repo-website-cloudflare/SKILL.md) contributes `.wrangler/` and `.dev.vars`. A skill with no portable generated or local-only artifact contributes no block merely to appear in the file.

Every composed file ends with these exact lines:

```gitignore
# Unmanaged repository-specific ignores
# These rules are preserved but are not currently reconciled by a KI skill.
```

Existing non-managed rules are retained below that header and reported as informational inventory rather than silently promoted, reordered into a skill block, or deleted. REFRESH reviews recurring fleet patterns and assigns a rule to a skill only when the producing capability and portability boundary are clear. Malformed managed markers fail closed: CONFORM does not rewrite the file until the marker structure is repaired.

A repository that authors this source explicitly declares `[skills.ki-self]`. The native `ki` host may then resolve only the exact physical, contained `.agents/skills/ki-self/` source and its `scripts/rubric/items/index.ts` catalogue as `repository-local:ki-self`; every other repository skill remains an installed-backpack capability. The local provider is not activated, repaired, or upgraded as a managed runtime projection.

[Back to contents](#contents)

#### 4.1.2 `.ki/` — legacy migration state, not an executor

Under ADR-KI-HARNESS-012, `.ki/` is not a governance working-artifacts area or an execution surface. The former vendored checker tree, aggregate runner, wrapper, and manifest are retired without a compatibility path; `ki repo` must never invoke `.ki/bin`, a manifest payload, or a nearby checkout. `.ki` is deliberately not ignored, and any physical return is a failure even when a stale ignore rule would otherwise hide it. CONFORM may remove only an untracked physical `.ki` tree whose complete contents are regular files and directories below `.ki/audits/` or `.ki/conform/`; tracked paths, links, special files, or any other child fail closed without removing recognised content.

No document may represent a legacy `.ki/bin` runner as the current self-check contract or as a fallback. Repository activation belongs to the native `ki` host. A rubric may request an exact capability set, but only the host may resolve verified sources, preflight every declaration and managed discovery link, publish a bounded dry-run or apply plan, and re-audit the result. The rubric receives no direct filesystem or subprocess activation capability.

[Back to contents](#contents)

#### 4.1.3 Top-level folders and folder names

Every repository, project or Knowledge Base, shares three top-level folders:

- **`+/`** for inbound material, awaiting further work, under [4.4](#44-working-areas).
- **`-/`** for outbound material, awaiting delivery, under the same section.
- **`docs/`** for management functions: `roadmap/`, `design/`, `diagrams/`, `guides/` and `specs/`, and in a project repository `decisions/`, each made only when something goes in it. `docs/` holds only what tools read or produce, so it never becomes a Knowledge Base zone.

Beside them, each repository adds the folders its primary responsibility expects:

- A project repository adds its workspaces, `package.json` and the like.
- A Knowledge Base adds its four knowledge zones, `admin/`, `journal/`, `pillars/` and `resources/`, under `ki-repo-kb`. It keeps its decision records in `admin/governance/decisions/`, and nothing in `pillars/` moves under `docs/`.
- A Knowledge Base may also keep a graph folder, any folder carrying a `_graph.md` wherever it sits and whatever it is called, the repository root included, which [`ki-knowledge-graph`](../../ki-knowledge-graph/SKILL.md) governs: no check reads inside it, and no rule here applies within it. A `_graph.md` at the root makes the whole repository a graph, so the folder-name rule stands down for every folder but the working areas `+/` and `-/` and `docs/`, which is management, never knowledge; a Knowledge Base's own zone rules, under `ki-repo-kb`, still apply. A folder without `_graph.md` is plain Markdown.

The root keeps `README.md`, `AGENTS.md`, `ROADMAP.md` and `.ki.toml`, with an untracked `tmp/` beside them for disposable output.

Folder names are lowercase kebab-case in every repository, with no uppercase letter and no space, as in `docs/roadmap/items/`, and that includes every subject folder beneath a knowledge zone, `admin/`, `journal/`, `pillars/` or `resources/`: `pillars/engineering-practice/`, not `pillars/Engineering Practice/`, in any repository, declared Knowledge Base or not, since a repository holding only a zone, or a zone linked in from a shared store, reads as a partial knowledge base. A Title Case folder fails `FOLDER-1`. A folder whose name opens with a record identifier, such as `PERSONAL-DOTFILES-UE-107/`, the record folders `docs/roadmap/items/`, `docs/decisions/`, `admin/governance/decisions/` and `docs/housekeeping/`, anything under a harbour's `intake/` or `received/` folder, and any path the repository declares held, as in [4.1.5](#415-held-paths), are not read. `ki-repo-kb` warns on the old capitalised zone names, such as `Calendar/` for `journal/`. -->

A folder the system manages directly in `+/` or `-/` keeps a leading underscore and is lowercase. A Capital manages only two, `+/_harbour/` and `-/_digests/`, under `ki-repo-kb`.

A bounded chat export keeps the names it arrived under, and only its own content is exempt. An export is a folder below the repository root holding a `_chat.txt` or a `WhatsApp Chat*.txt`, or a folder named `WhatsApp` (in any case) holding a file named as a WhatsApp attachment, as `IMG-20200101-WA0001.jpg` or `PTT-20200101-WA0002.opus`. Its content is the chat text, files named as WhatsApp names an attachment and files the chat text itself references (`<attached: NAME>` or `NAME (file attached)`); the export's folder, and a subfolder holding only such content, are not read for `FOLDER-1`. A note or other authored file inside the folder, or a subfolder holding one, is read as any other. A chat file at the repository root marks no folder and hides no other folder or file, and a folder whose tree also holds a repository-owned unit, such as a README, `AGENTS.md`, `SKILL.md`, `package.json`, `.ki.toml`, `_graph.md` or `_index.md`, is not a received export. A folder named `WhatsApp` that holds only ordinary notes, or nothing, is read as any other too. The file test is the one `ki repo rename-files` applies, mirrored in the rule's context because a rubric cannot import it; the rubric is stricter in these bounds. `FOLDER-2` leaves only the export's own files alone, and reads its authored notes (see 4.1.4).

Folders whose names an outside tool fixes are not read: a hidden folder such as `.github/` and everything in it, a Homebrew tap's root `Formula/` and `Casks/`, and a chezmoi source tree, whose folder names are its targets'. Code source trees are skipped too, because the case of their folders is a code convention: everything under the root `apps/`, `packages/` and `src/`, and under each workspace the root `package.json` declares. `FOLDER-1` reads the tracked folders of a local Git checkout and fails each folder whose name has an uppercase letter or a space, warning only for a folder in the working areas `+/` and `-/`, whose material keeps the name it arrived under; it names at most twenty and counts the rest, and a remote-only run has no checkout to read, so it is not applicable there. A territory renames its folders by the note-name migration route below, a case-only rename going through a temporary name.

[Back to contents](#contents)

#### 4.1.4 File names

A file name is lowercase kebab-case: lowercase letters and digits joined by single hyphens, then any extensions, as in `change-format.change.md` and `standard-repository.md`, with no spaces or underscores. A leading underscore, as in `_index.md`, and an ISO 8601 basic timestamp, as in `20261130T2019Z-brief.md`, keep their form. This is the rule for every new file, and for a file renamed; each type of document keeps the pattern its format sets, under `ki-authoring`.

Some names are not read, because a tool, a standard or a record fixes them:

- **Fixed by a tool or a standard:**
  - the agent and documentation files and the agent entry files that bots and Orca read by exact path, listed in [5.6](#56-the-agent-and-documentation-file-names);
  - the repository and build files `LICENSE`, `CONTRIBUTING.md`, `SECURITY.md`, `CODEOWNERS` and the build files tools find by name, such as `Dockerfile` and `Makefile`;
  - Python modules, any file ending `.py`, whose names code reads by `import`, so they follow Python's snake case, as `render_scenes.py`, whatever their case; other files beside them are read as usual;
  - hidden files; code source trees, as for folders; everything inside a graph folder and a chezmoi source tree; and a Homebrew tap's `Formula/` and `Casks/`;
  - the files an agent host owns in its own home, such as an Orca bot's `SOUL.md`, `MEMORY.md`, `AGENTS.md`, `CLAUDE.md` and `bot.json`, are outside any repository this standard reads.
- **A record's name:** the working areas `+/` and `-/`, whose files keep the name they arrived or leave under, except the session-digest folder `-/_digests/`, in any spelling, whose digests the system names, so `FOLDER-2` reads them and fails an old-form digest name while names migrate, as `ki-repo-kb`'s [session digest structure](../../../repository/ki-repo-kb/references/standard-knowledge-base.md#48-session-digest-structure) sets; the record folders `docs/roadmap/items/`, `docs/decisions/`, `admin/governance/decisions/` and `docs/housekeeping/`, whose file names are the records' identifiers, such as `KI-TOOL-KI-CLI-215.md`, which every link and citation spells in capitals and which [`ki-decision-records`](../../../authoring/ki-decision-records/SKILL.md)' `FILENAME-1` requires in uppercase in both decisions folders; and sources and evidence kept outside Git, such as the OneDrive `sources-*` folders, whose names are the record of what was received.

**Existing names migrate, and fail meanwhile.** A note already in a repository whose name is not lowercase kebab-case, such as `Working note.md`, fails `FOLDER-2` until its territory migrates it; another file type, such as `Estate Map.html`, warns. Every reader of a file name, `ki` included, reads the old form and the new. A category folder in a knowledge base, such as `pillars/collections/media/`, is not received material: its notes are read and fail like any other, and a tool that skips them is wrong. The export's own files, in a bounded chat export of the kind 4.1.3 describes, are not read, and a chat file such as `_chat.txt` keeps its name wherever it sits without exempting any other file: they keep the names the export gave them, the chat text, WhatsApp's attachment names and the files the chat text references, while a note inside the export folder is read like any other (`ki repo rename-files` leaves both alone, and the rubric also reads a root chat file's neighbours). The working areas `+/` and `-/`, which keep the name material arrived or leaves under, are not read for names either. Each territory's lead migrates its own repositories over time, one repository at a time, renaming no file without updating the links and wiki-links that point at it, and the window closes for a territory when `FOLDER-2` passes in all its repositories. A name that opens with a record identifier, such as `PERSONAL-DOTFILES-UE-107-note.md`, the files under a harbour's `intake/` or `received/` folders, and any path the repository declares held ([4.1.5](#415-held-paths)) are not read. Conform renames nothing, since a rename breaks links; it only reports. A case-only rename on a case-insensitive file system, such as macOS's, goes through a temporary name with `git mv`, since a direct rename is a no-op there.

**The note-name migration route.** A territory migrates a repository's names in batches, each one commit that leaves no link broken:

1. List the names from `FOLDER-2` in `ki repo audit`. Each new name is the old one in lowercase kebab-case, spaces and underscores becoming single hyphens and other punctuation dropped; the title a reader sees stays in the note's heading or `title`.
2. Rename each file, and each folder with an uppercase letter or a space, with `git mv`, and rewrite every Markdown link and wiki-link that names it in the same commit, with the repository's own tooling: an editor's rename that updates links, or a scripted replacement over the tracked Markdown. A wiki-link keeps its display text as an alias, as `[[working-note|Working note]]`.
3. Search the territory's other repositories for links to the old names, and update them in their own commits. A link the territory cannot update, such as a published address, keeps its note on the old name, recorded as a known exception, rather than being broken.
4. Run the audit again: `ki-repo-kb`'s `LINK-1` shows that every internal link still resolves in exact case, and `FOLDER-2` names fewer files.

`FOLDER-2` reads the tracked files of a local Git checkout and fails each note, and warns on each other file, whose name is not lowercase kebab-case, naming at most twenty and counting the rest; a remote-only run has no checkout to read, so it is not applicable there.

[Back to contents](#contents)

#### 4.1.5 Held paths

A repository declares the paths it holds in its tracked `.ki.toml`, as `held_paths = [...]` under `[skills.ki-repo]`. A path a repository declares held is never opened, and its checks report held, not evaluated. A held path is not a `ki-authoring` chronology path: that one is opened for every rule except no-history ([4.9](../../ki-authoring/references/standard-authoring.md#49-no-history-in-documents)).

- **Entries.** Each entry is a glob-free, repository-relative path with `/` separators: an exact file, or a folder prefix that holds everything below it. `"."` holds the whole repository. Matching is case-insensitive. An entry that is a glob, an absolute path, contains `..` or contains a comma is unsupported: `CHECKS-2` warns, and it is not a shared held declaration, so it protects no graph or knowledge-base content. A comma is unsupported because rumdl splits `--exclude` on commas and cannot name such a path literally; `ki-authoring` therefore withholds its formatter, reporting `held, not evaluated`, when a declared or on-disk held name cannot be passed literally.
- **No declaration, nothing held.** There is no implicit hold by name or by location; a repository holds only what its own `.ki.toml` declares.
- **Held, not evaluated.** The check tests a path against the declaration before it lists, opens or reads it. `FOLDER-1` and `FOLDER-2` report an INFO outcome, `held, not evaluated`, with a count and no path, beside their result, so a pass covers only the names outside the hold. A wholly held repository reports `held, not evaluated` for both in place of a result. A held scope is never reported as clean or as not applicable.
- **Shared reader.** `scripts/shared/held-paths.ts` holds `readHeldPaths` and `isHeld`, a dependency-free module that each skill reading repository paths carries as a byte-identical copy; `ki-repo`'s drift test holds the copies level. The skills that carry it include `ki-work-package` and `ki-work-roadmap`, which read `work/` and the roadmap.

[Back to contents](#contents)

### 4.2 Repository kind and Knowledge Base stores

The repository kind and its stores, and the shapes a Project composes.

#### 4.2.1 Kind and stores

`ki-repo` owns the repository kind: **Project** or **Knowledge Base**. Every repository declares both `repo_type` and `primary_shape` under `[skills.ki-repo]`. A Project writes `repo_type = "project"`; a Knowledge Base writes `repo_type = "kb"` and `primary_shape = "ki-repo-kb"`. No omitted kind, inferred default, alias, or declaration under another skill table is accepted. A general Project's structure is this standard's [4.2.3](#423-general-project); a Knowledge Base's is the declared `ki-repo-kb`.

A principal repository is a Knowledge Base, so it can hold the Project registry: a repository whose `capital` names itself, as a Capital's does, or whose GitHub name ends `-principal`, declares `repo_type = "kb"` with `primary_shape = "ki-repo-kb"`. `KIND-3` warns on one declared a Project. Its change of kind follows [4.2.3](#423-general-project)'s migration.

A Knowledge Base declares its roles with `store_roles`. `notes` is required and names the selected repository itself; `shared`, `sources` and `legacy` are optional external roles. A project repository may declare `store_roles = ["sources"]`, the `sources` role only, so both shapes may keep a sources store; `notes`, `shared` and `legacy` are a Knowledge Base's, and any other role in a Project fails `KIND-1`. Roles are stable identities only, never filesystem paths, URLs, or local bindings. User-local tooling chooses and validates physical bindings separately, so an external store is not silently made a KI repository.

A shared store is a **partial knowledge base**: a repository holding some of a whole knowledge base's zones, which people outside Knowledge Islands also commit to, linked into the host Knowledge Base's zones. Only the host declares it, as `shared`, as it names its sources store by `sources`; the binding stays the machine-local links, such as mgit's symbolic links. The part carries no `.ki.toml`, so it is no KI repository: it is not registered, not a territory member and not a coverage target, and its files, hooks, branches, README, agent files, sources and GitHub settings are its team's. Its team's process, such as committing straight to `main` with its own formatter, wins wherever it meets a KI rule. The host's audit reads it through the links with warnings only, and nothing conforms or fixes there, under `ki-repo-kb`'s [shared store](../../../repository/ki-repo-kb/references/standard-knowledge-base.md#471-a-shared-store-in-the-zones); a host session may write there under [4.3](#43-repository-write-authority), and it has no commit gate under [4.5](#45-commit-gate).

A sources store holds material kept as it came: originals, binaries, caches, exports and verbatim text such as `.eml.txt`. The repository keeps a source mirror for each file it draws on, under `ki-repo-kb`'s source-mirror rules, which apply wherever `sources` is declared; images a note embeds stay in Git beside the note. Its local binding conventionally follows `sources-<territory code>/<repository>/` for a territory's repository and `sources-<purpose>/` for a store kept for one purpose, under the user's synced store root.

Delivery destinations, source-store roles and the inbound and outbound working areas are the ones the repository's tracked `.ki.toml` and root `AGENTS.md` declare, with physical locations resolved through the local KI registry. An agent never infers a binding from a repository name or creates a store speculatively, and reports a missing required binding to the repository's owner. The declared `+` and `-` working areas are kept tidy.

```toml
[skills.ki-repo]
repo_type = "kb"
primary_shape = "ki-repo-kb"
store_roles = ["notes", "sources", "legacy"]
```

A KB must declare `ki-repo-kb`. It may also declare `ki-work-roadmap`, whose records sit in `docs/roadmap/items/`, with `ROADMAP.md` at the root, exactly as in a project repository; [`ki-work`](../../ki-work/SKILL.md) owns adapter compatibility. Conversely, the `ki-repo-kb` structure declaration requires `repo_type = "kb"`. This validates operating model separately from the structural skill that implements its layout.

[Back to contents](#contents)

#### 4.2.2 Project shapes

A Project composes the shape skills it actually needs. The core shapes are [`ki-repo-dotfiles-chezmoi`](../../../repository/ki-repo-dotfiles-chezmoi/SKILL.md), [`ki-repo-backpack`](../../../repository/ki-repo-backpack/SKILL.md), `ki-repo-homebrew-tap`, [`ki-repo-mcp`](../../../repository/ki-repo-mcp/SKILL.md), [`ki-repo-tools`](../../../repository/ki-repo-tools/SKILL.md), and `ki-repo-website`.

Each shape is a skill of the same name, except two whose skills were folded into another and whose names stay as `primary_shape` values: the general Project, `ki-repo-project`, owned by `ki-repo` itself and needing no table of its own, and the Homebrew tap, `ki-repo-homebrew-tap`, owned by `ki-repo-tools`, whose table it needs. `ki-repo-specifications` was retired the same day, and its repository is a general Project. Website content, app, and Cloudflare declarations refine the website shape; they are not additional primary-shape candidates. Knowledge Base substructure skills refine the KB kind. `ki-engineering` is a governance capability, not a repository kind or shape.

Every Project explicitly selects `primary_shape`, naming one of its declared core shapes or `ki-repo-project` for a general Project. A Knowledge Base always selects its declared `ki-repo-kb` baseline. Missing, unsupported, undeclared, or kind-incompatible values fail validation. Declaring one specialist does not imply selecting it; adding another specialist does not alter the chosen primary shape. The choice identifies the repository's main responsibility without disabling its other skills. Directory names, display names, TOML table order, and an agent's judgment never replace these fields. Setup may emit an explicit general-Project scaffold; audits and consumers must not infer missing values.

Packages are an overlay on a Project, not a core shape. A repository whose `packages/<name>/` folders each ship their own lock tool is a package repository, and `ki-repo`'s coverage cascade detects it from that pair: the folder and its lock tool (`tooling/lock.*`), with no `<name>-lock.json` at the repository root, since a consumer's vendored copy carries the same lock tool but keeps its lock at its root. The repository stays a general Project and declares the overlay beside it, in the [`ki-repo-packages`](../../../repository/ki-repo-packages/SKILL.md) table of `.ki.toml`, as `packages = [...]` listing every vendored folder, even when there is only one:

```toml
[skills.ki-repo]
repo_type = "project"
primary_shape = "ki-repo-project"

[skills.ki-repo-packages]
packages = ["stoa"]
```

The single `package = "<name>"` key is the legacy form: it is still read, with a warning. A consumer of a package, holding a root `<name>-lock.json` beside its vendored `packages/<name>/` copy, is detected by that pair too and declares the same table without keys, which holds it to `ki-repo-packages`' consumer standard; its own `package.json` takes no exemption from the `private` rule. `ki-repo-packages` owns the table's rules; the overlay never selects or replaces `primary_shape`, so a package repository is selected as `ki-repo-project` and the overlay carries the package delta (`COV-1`).

Skill prerequisites are the required edges declared in `ki-depends-on`, evaluated before the skill's own rules. For example, `ki-repo-mcp` requires `ki-engineering`; a shell-only tools repository does not. Optional dependencies and independently detected coverage remain distinct. The [`ki-skills`](../../ki-skills/SKILL.md) composition contract governs the dependency graph.

[Back to contents](#contents)

#### 4.2.3 General Project

A Project with no specialised responsibility selects `primary_shape = "ki-repo-project"`, the general Project shape. `ki-repo` owns it whole: its declaration is that value alone, and a leftover `[skills.ki-repo-project]` table is stale (`STRUCT-2`). Its commit gate is check-only, under [4.5](#45-commit-gate) and `HOOK-6`.

Every Project repository inherits the `ki-repo` baseline. A specialised structure may add layout, toolchain, deployment, or publication rules, but it must not silently redefine the primary classification or install a second change tracker. A Project does not select a work tracker: `[skills.ki-work]` separately selects `roadmap` or `linear`.

Changing Project to Knowledge Base, or back, changes the repository's primary contract. Treat it as an explicit migration: decide the destination tracker, migrate canonical records, update the configuration atomically, and verify the destination structure before removing the source declaration.

[Back to contents](#contents)

### 4.3 Repository write authority

The selected repository is the sole default write target for a task. Its task-scoped files may be edited and committed under the repository’s normal workflow. A sibling repository is read-only by default, including when a workspace or local checkout makes it visible.

A host Knowledge Base's [shared store](#421-kind-and-stores) is part of the host's task, not a sibling: a host session may write the owner's own notes there through the host's links and commits them in the part with `git -C <part>`, under `ki-git` and the part's team process, never touching colleagues' files or the part's own settings. The audit, CONFORM and every fix still write nothing there.

A caller must explicitly authorise a bounded sibling write before it is made. That approval names the target repository and intended change; after the target and staged scope are known, every sibling commit needs its own explicit approval. `ki-git` governs how an already authorised commit is prepared; `ki-repo` owns whether that repository may be changed.

[Back to contents](#contents)

### 4.4 Working areas

Every KI repository carries this fixed working-area scaffold:

```text
+/
└── README.md
-/
└── README.md
```

`+/` holds temporary inputs to further repository work, whether received from elsewhere or created locally. `-/` holds temporary produced outputs awaiting use or delivery. Keep either only while useful. Canonical roadmap items, plans, decisions, and knowledge belong in their owning collections; working areas are not an automatic transfer channel. Specialist owners define record shape and retention, including any explicit release or active-work guard. The two generic README files are canonical direction-and-boundary orientation owned by `ki-repo`; AUDIT checks them and CONFORM creates or restores the exact text. The generic directories and README files remain present whether or not another capability defines a subarea.

During the tools-ki v0.4.0 release bridge, `WORK-1` audit also accepts the exact predecessor README text published with v0.3.6. This bounded acceptance exists only so the released and candidate executables can both govern one bridge checkout; current text remains the sole canonical template, arbitrary drift remains a failure, and predecessor acceptance is removed through separately reviewed work after the released-tool CI cutover.

Every KI repository, Knowledge Bases included, may also use a top-level `tmp/` working area for disposable local output: build previews, scratch renders, and anything else safe to delete and rebuildable from committed sources. The managed `ki-repo` ignore block reserves it, so nothing under it is ever tracked. It is not scaffolded and carries no README; create it when needed and delete it freely. Unlike `+/` and `-/`, it holds nothing awaiting further work or delivery: material that must survive, or be handed on, belongs in a directional working area or its owning collection.

No repository keeps a trades area: information passes between territories through the leadership structure and Cairn's meeting rooms, not between repositories. `WORK-2` warns on a `_TRADES/` or `trades/` folder directly in `+/` or `-/`; the one-time migration parks its material with the trades idea in the estate Harbour, `ki-cairn-harbour`, at `knowledge/maturation/ideas/knowledge-islands/ki-agent-backpack/trades.md`.

Working areas stay tidy. A top-level entry in `+/` older than 14 days, and one in `-/` older than 7, is warned on by `WORK-3` and `WORK-4`; `README.md`, `+/_harbour/` and `-/_digests/` are never counted. An entry's age is the date it was first committed, or, while untracked or ignored, its newest modification time within it.

A repository keeps an entry past its limit by listing it, with its reason in a comment, in `keep` under `[skills.ki-repo.working-areas]`; a keep naming nothing is reported so that stale keeps are cleared.

A working area with no `.ki.toml` of its own to hold that list, such as a source store's `+/` or `-/`, lists each kept entry in a `KEEP.md` in that folder instead, one line each with its reason and its owner. Whoever tidies an old entry files it into its proper home or keeps it on one of those lists; nothing is deleted without the owner.

`WORK-5` warns on a Git checkout or package root, a `.git`, `package.json` or `.ki.toml`, in or beneath either area, without entering `node_modules` and within a bounded depth and entry count.

A file finished for the owner goes in the repository's source store's `-/` folder, with at most a symlink in `~/Downloads`; `-/` in the repository holds only what still awaits delivery, so it is near empty, and `WORK-J2` reviews that delivered entries are removed from it. `~/Downloads` is the owner's, for what they send or attach, and may be emptied at any time: an agent writes no plain output file there, leaves a symlink to a finished file there only when the owner needs it at hand, and always reports the file's actual location. Outputs go to the run's scratch folder or their proper home.

A declared capability with a stable specialist working-area subarea owns an exact README scaffold, requires it while declared, retains it when no records remain, and safely restores it through its own CONFORM. The scaffold is the visible capability boundary; records inside retain their shorter owner-defined lifecycle. Before removing the declaration, resolve or remove owned records and then remove the now-undeclared scaffold. `ki-repo` owns only the generic working-area scaffold and neither creates, interprets, nor retains specialist subareas.

- `ki-work-package` owns no working area: a work package lives in the Cairn store, at `work/<territory>/<id>/`, and a `+/_WORK/` left in a repository holds only earlier copies of packages, out of place: `ki-repo`'s audit warns on it under COV-1, naming the Cairn store, and `ki-work-package`'s audit lists its packages for their owner.
- `ki-repo-kb` owns `-/_digests/README.md` and session digests in a Knowledge Base.

For the work model's tolerance window, which phase 5 of the migration closes, the thread-model areas stay accepted until each territory's migration moves them, each with a COV-1 warning naming its new home: `ki-work-package`'s `+/_CHECKPOINTS/README.md` and its old checkpoints, and [`ki-delegation`](../../../agentic-ecosystems/ki-delegation/SKILL.md)'s `+/_THREADS/<run>/` thread folders, a coordinating thread's decisions log and its background agents' reports.

A session working in a repository shares what the owner is to see where the owner can open it. It commits it in a form GitHub shows, such as Markdown with its tables and trees, pushes it where `ki-git` lets it push, and gives the link that opens where the owner is reading, as the agent host shows: the file's local path when the owner reads on the machine that holds it, its GitHub link on `main` when the owner may be elsewhere, never a link that needs another sign-in, and both when it cannot tell; it names a file not yet pushed as such, with the machine that holds it. A page made with an agent host's own tool, such as a hosted artifact, may sit beside the committed file, never in its place. In a meeting, the agenda says where each participant's outputs go, under [`ki-meeting`](../../../work/ki-meeting/SKILL.md).

[Back to contents](#contents)

### 4.5 Commit gate

Every KI repository whose primary shape declares a hook commits two hooks in `.githooks/`, `pre-commit` and `commit-msg`, and binds them with the relative `git config core.hooksPath .githooks`, so the gate travels with the source, is reviewed with it and reaches every linked worktree ([ADR-KI-HARNESS-SKILLS-016](../../../../docs/decisions/ADR-KI-HARNESS-SKILLS-016-commit-gate-existence-and-content-are-owned-separately.md)). Each hook is the whole hook, a tracked regular file with mode `100755`, since Git ignores a hook that is not executable. Husky is retired: its untracked `.husky/_` runtime leaves an uninstalled clone or worktree committing unchecked, and a committed hook bound by one `prepare` line needs nothing else from it. A package-backed repository binds through `prepare`; elsewhere the binding is set in each clone. A shape may declare no hook: `ki-repo-dotfiles-chezmoi` does, and its manual gate stands in its place. A repository without `.ki.toml` is outside these standards. A host's [shared store](#421-kind-and-stores) has no gate: a committed hook there would gate its team's clones, so the owner's own commits there follow `ki-git` by judgement. As of `ki` 0.32.0, `ki repo conform` holds back the package-shape hooks, with their Husky retirement and `core.hooksPath` binding, until the repository declares the toolchain those hooks run, either `[skills.ki-engineering]` in `.ki.toml` or a `package.json` that already declares the tools; until then the repository keeps its current gate.

Beside those two, the same repository commits a third canonical hook, `.githooks/pre-push`, bound by the same `core.hooksPath`. It carries the placement check of [4.9](#49-visibility), which also ends `pre-commit`, after a Git LFS hand-off that acts only where `.gitattributes` names `filter=lfs` (5.3 step 8), so private material is refused at commit time and again at push time. It is the whole guard, since no GitHub push ruleset can hold a public repository ([4.13](#413-applying-it)).

**Private repositories carry it too.** The rule is the same in every gated repository, public or private, Capitals included, and `HOOK-7` reads it the same way in each. In a private repository the hook reads `visibility = "private"` from each pushed commit's `.ki.toml` and lets the push through untouched, at the cost of one `git show` per pushed commit; it never refuses there. It is carried all the same for three reasons. A repository that turns public does so by declaring `visibility = "public"` in a commit, and the hook already in place checks that commit's push and every one after it, so the first public push is guarded without anyone remembering to add a hook. One canonical set of three hooks per shape keeps every repository's hooks byte-identical, so `HOOK-4` finds drift by comparison. And conform writes it, so carrying it costs nothing. What the hook does not do is rewrite or re-check the history pushed while the repository was private: material already on the remote is `VIS-1`'s and the owner's to clear before the repository turns public.

A hook runs only fast, check-only lint, format and message checks over what is staged, quiet on success and offline: `rumdl check` without `--fix`, `biome check` without `--write`, the Syncpack check, `shellcheck`, `bash -n`, `mandoc -T lint` and `ruby -wc` where the shape calls for them, and Commitlint or `ki git check-message`.

It runs no `ki repo audit`, `ki repo conform`, `ki repo repair` or any fix, no test suite, whole-project type check, build or network fetch. The full `ki repo audit` runs in CI, which keeps `ki repo repair` as its setup step and remains the authoritative gate with the manual gate root orientation names; a local hook gives immediate feedback and can be bypassed with `--no-verify`. Hooks stay simple: an audit or conform never belongs in `pre-commit`.

The `ki-repo` audit's collector must select local-only evidence before authentication and must never execute `gh`, including `gh auth status`, when `KI_REPO_OFFLINE=1` is set or its internal `--offline` collector argument is given; that argument selects the same boundary and refuses an organisation-wide target. Full audits without the offline request retain hosted checks.

There is one canonical hook for each primary shape and package presence. `ki-repo` composes it in a fixed order, with no extension point, so that every repository of a shape gets byte-identical hooks and drift is found by comparison. The eight steps, in order, are in [5.3](#53-the-canonical-hook-step-by-step); in outline, the `pre-commit` composition opens with its header, leaves at once on an empty index, refuses to run if a required tool is missing, then runs the staged lint, the shape's own lint lines, the no-history check and the placement check. `pre-push` is not that composition: it hands the push to Git LFS where the repository uses it, then runs the Git/POSIX placement check, as 5.3 says.

No hook calls `ki`: the shape's audit, the general Project's `ki-repo` audit included, runs in CI.

Each content command ends `|| exit 1`, so failure propagates. `commit-msg` follows the same frame and runs `commitlint --edit "$1"` where a package exists and `ki git check-message "$1"` where none does.

A repository-specific check that is fast and check-only becomes a line of its shape's block in the composer, never a local edit to a hook; anything slower or that writes belongs to CI.

Each shape skill publishes its canonical hooks, generated by `ki dev skill generate ki-repo`, under `assets/githooks/package/` and `assets/githooks/no-package/`, and a repository copies them byte-exact. A shape whose skill was folded into another publishes under its owner in a folder named for the shape: `ki-repo`'s `assets/githooks/ki-repo-project/` and `ki-repo-tools`' `assets/githooks/ki-repo-homebrew-tap/`.

`ki-repo` owns existence, binding and the canonical text, and checks them with `HOOK-1` to `HOOK-7`, listed with what each reads in [5.4](#54-the-hook-checks).

`HOOK-1` to `HOOK-4`, `HOOK-6` and `HOOK-7` are not applicable where the primary shape declares no hook; `HOOK-5` applies everywhere. They are WARN while the estate converges wave by wave, and move to FAIL after the last wave. `ki-repo` defines the canonical text and `ki repo conform` writes it: it publishes the three canonical hooks executable, only where one is missing or differs, retires Husky and sets the binding, so a repository that copied its asset is found already canonical.

Each shape skill also keeps one content criterion over the hook, not applicable without one, so a shape audit names a check-only breach or its own missing line in its own terms:

- `ki-engineering`: `SCR-11`.
- `ki-authoring`: `MD-hook`.
- `ki-repo`: `HOOK-6`, for the general Project.
- `ki-repo-kb` and `ki-repo-backpack`: `GATE-1`.
- `ki-repo-tools`: `SHELL-HOOK` and, for the tap, `TAP-HOOK`.

Each of them fails a hook that runs `ki repo audit`, `ki repo conform`, `ki repo repair`, `--fix` or `--write`.

[Back to contents](#contents)

### 4.6 Layer 2 — core GitHub settings

The core settings for every repo on GitHub, and the `package.json` identity this skill checks.

#### 4.6.1 Repository settings

For every repo on github.com:

| Setting | Value | Why |
| --- | --- | --- |
| Default branch | `main` | Uniform; what tooling and docs assume. |
| License | Live GitHub license matches the declared `license` SPDX id (default MIT) | Decoupled from visibility. |
| Package license | `package.json` `"license"` matches the declared id (`UNLICENSED` if proprietary) | Matches the declared license. |
| Description | Equals declared `ki-repo` `description`; synced with `package.json` where present | One-line identity on GitHub. |
| Merge methods | **Squash only** — merge-commit off, rebase off | One commit per PR; clean, linear `main`. |
| Auto-delete branch | On | No stale merged branches. |
| Issues | Off unless `[skills.ki-work-github-issues]` is declared | Follows the selected work adapter. |
| Wiki | Off | Docs live in-repo. |
| Projects | Off | Unused. |
| Discussions | Off | Unused. |

Public repos additionally carry **topics** — per-repo discovery metadata, not a fixed org set. Topics are effectively the repository's keywords: the same terms belong in `package.json` `"keywords"`, where they also reach any published npm package. Mechanically (`TOPICS-1`), a public repo's topic set must be non-empty, and where `package.json` declares `"keywords"` the two lists must agree modulo GitHub's normalisation (lowercase, spaces to hyphens) — keywords are the in-repo source of truth. Which topics to choose is judgment (`TOPICS-2`): pick terms that describe what the repository actually is, and consider whether each **common estate topic** applies — currently `typescript`, `bun`, `claude`, and, for MCP servers, `mcp` and `model-context-protocol`. A common topic that doesn't apply is simply omitted, never a failure; REFRESH's estate scan harvests newly common topics and keywords into this consider list.

**`main` is open by default** — no branch protection, so direct pushes are allowed and no PR, status check, or linear-history rule gates it. Squash-only merge (above) keeps history tidy for PRs that do happen, but nothing forces work through a PR. A repo that _wants_ a protected `main` overrides the `branch-protection` check on (see [Per-repo overrides](#411-per-repo-overrides)) — protection is then `main`: require a PR (0 approvals), the `build` status check, linear history, no force-push, no deletion, admins **not** enforced.

[Back to contents](#contents)

#### 4.6.2 Package.json identity & metadata

`bugs` is adapter-selected metadata, not a generic GitHub default. It is absent unless the root `[skills.ki-work-github-issues]` table is declared; when declared, `bugs.url` is exactly `https://github.com/<owner>/<repository>/issues`.

The engineering coverage manifest assigns the `package.json` **identity & metadata** keys to this skill (engineering owns the closed key set; this skill owns their content). Where the repo has a `package.json`, its identity fields are checked, and the table in [5.2](#52-the-packagejson-identity-fields) gives each field's rule and its severity, FAIL or WARN.

**Package repositories.** A repository that declares `[skills.ki-repo-packages]` and holds a vendored package source, a `packages/<name>/` folder with its lock tool and no root `<name>-lock.json`, keeps its root `package.json` as a private workspace that is never released, so its `"private": true` is exempt from the `private` rule even when the repository is public; its vendored packages carry the releases, under `ki-repo-packages`.

**Homepage.** `.ki.toml` is the master for the repository's homepage, as it is for its description: an optional `homepage` in `[skills.ki-repo]` names the repository's one live landing page, and the root `package.json` `homepage` and the GitHub homepage mirror it, never the other way round. Where `.ki.toml` declares no `homepage`, the repository has no homepage: a value left in the root `package.json` or on GitHub is stale, the audit reports it as drift, and conform proposes clearing it but clears nothing without explicit approval. Workspace packages' own `homepage` fields are outside this rule. The `present` warning in 5.2 stands until the metadata checker that implements this rule lands; the checker then replaces it.

**Keywords.** `.ki.toml` is likewise the master for the repository's keywords: an optional `keywords` array of strings in `[skills.ki-repo]` holds its discovery terms, and the root `package.json` `"keywords"` mirror it, never the other way round, so that the public topics, which follow `package.json` under `TOPICS-1`, follow it too. Where `.ki.toml` declares no `keywords`, the root `package.json` keeps its own.

Workspace packages' own `keywords` are outside this rule. No checker compares the two lists yet; the `non-empty array` warning in 5.2 stands until one does.

[Back to contents](#contents)

### 4.7 Layer 3 — deeper GitHub

| Setting                             | Value | Scope                                                          |
| ----------------------------------- | ----- | -------------------------------------------------------------- |
| Dependabot alerts                   | On    | All repos                                                      |
| Dependabot security updates         | On    | All repos                                                      |
| Always suggest updating PR branches | On    | All repos (`allow_update_branch`; keeps PRs current with base) |
| Secret scanning                     | On    | Public repos (plan-limited on private — out of scope)          |
| Secret-scanning push protection     | On    | Public repos                                                   |
| Actions `allowed_actions`           | `all` | All repos (CI pulls marketplace actions like setup-bun)        |

Dependabot is a security signal, not an update channel. Every repository, knowledge bases included, keeps alerts and security updates on. Routine version updates come from the repository's `bun run ki:deps:update` run, which a human reviews like any other change, so a repository carries no Dependabot version-update configuration (`.github/dependabot.yml`). No repository carries a workflow that auto-merges dependency pull requests: an unreviewed merge would carry a compromised upstream release straight to `main`. Under XDR-KI-HARNESS-001 a released `ki` pin is moved by the owner's local post-release sweep, not by a workflow. DEP-1 fails a workflow named for Dependabot auto-merge and warns on a Dependabot configuration file, which may legitimately tune security updates only.

[Back to contents](#contents)

### 4.8 Repository naming

A site repository is named `apps-` followed by its hostname's labels in reverse order, from the top-level domain inwards, so that a domain's repositories sort together under their top-level domain: `example.co.uk` is `apps-uk.co.example`, `rig.example.org` is `apps-org.example.rig` and `home.humansnotrobots.be` is `apps-be.humansnotrobots.home`. The rule reverses every label after `apps-`, multi-part public suffixes and nested subdomains included. It names the repository alone: the hostname, DNS, Cloudflare configuration, Worker names and work identifiers are untouched by it. It holds for new site repositories across the estate; Humans Not Robots had renamed its site repositories this way on 26 October 2026.

The rule applies uniformly to existing site repositories too, every Personal and Legal site repository included: the domain stays and only the order of its labels changes, and `apps-example.co.uk` became `apps-uk.co.example`. A host-order name still in place is a rename waiting to happen, not a valid alternative form. Before a rename, the repository is clean and level with its remote and no live run, session or worktree is working in it; a busy repository is skipped and renamed later. A rename covers, in order:

1. **GitHub.** Rename the repository under its owner. GitHub redirects the old URL, but nothing relies on the redirect.
2. **Checkouts on every machine.** Move each local checkout to the new directory name and set its `origin` URL. On each other machine, an idempotent script makes the same move, skipping a dirty checkout, and is run by the owner there.
3. **mgit configuration.** Update the territory's mgit configuration, together with any generated workspace or trusted-folder entry naming the checkout, in its chezmoi source, then apply only the affected targets after reviewing `chezmoi diff`.
4. **KI registry.** Remove the old registry key and register the new checkout with `ki registry`.
5. **Repository contents and references.** Update `.ki.toml`, `package.json` repository URLs, README, AGENTS and guides in the renamed repository, and current references in other repositories. A package `name` that is not the repository name is left alone. Only a Decision Record or a dated report keeps the name it used; every other document takes the new name.
6. **Drift-check paths.** Repoint every vendored-copy drift check that names the renamed repository as its canonical source, and run each one.
7. **Workers Builds check.** Confirm that each Worker's Workers Builds connection, under Settings → Build, shows the new repository name, then push or retry a build. The GitHub App connection is normally bound to the repository identifier and survives the rename, but a stale connection fails silently.

A transfer to another owner is a rename plus the transfer itself. Step 7's assumption that the Workers Builds connection survives holds only under the same owner, so after the transfer the steps above are followed by:

- a check of the new owner's GitHub app installs;
- linking each Cloudflare account to the new owner: Build → Connect → GitHub, then Save on the organisation's configure page;
- reconnecting each Worker to its repository;
- registering the checkout again in the KI registry;
- updating `territory_members` in both Capitals, the one it leaves and the one it joins.

The estate's own steps for its GitHub organisations live in its chezmoi guide to them.

A rename names the repository alone, so the hostname, DNS, Worker names and Cloudflare configuration do not change. Where the owner's site-safety limit cannot be met, the rename waits and the current name is retained until it can.

[Back to contents](#contents)

### 4.9 Visibility

Each repo **declares** its expected visibility in `.ki.toml` (`visibility = "public"` or `"private"`); the auditor checks that declaration against the live GitHub visibility. It is a deliberate per-repo choice, **not inferred from the name**. (In practice private repos are Knowledge Bases or internal skills and the `mcp-*` repos are public servers — a pattern, not the rule.)

`.ki.toml` is a shared per-repo file; each skill reads and may conform the schema of its own `[table]`, while `ki-repo` owns the file-level contract and required foundation markers. The full cross-skill contract — its presence as the compliance marker, the table-per-skill model, and the validate-your-own-table protocol — is in [the `.ki.toml` standard](standard-configuration.md). The native configuration operation establishes the canonical foundations only; native self-check resolves the verified installed collection rather than writing a repository-local executor. Then edit the values; an annotated example of the table is in [5.1](#51-the-kitoml-tables-this-standard-uses):

`title` and `description` are mandatory repository identity. The title is exactly the README H1. The description is exactly the GitHub description and, where present, package.json `description`. A repository that declares `ki-work-roadmap` also declares its stable uppercase `repo_code` in this same table; `ki-work-roadmap` consumes that code and owns only its issuing-area and component vocabulary.

**Placement.** Private material never lands in a public repository. Three kinds of material are private wherever they come from: a report, `*.report.md`, which a session writes for its owner and not for outside readers; an earlier copy of a work package under `+/_WORK/`, whose home is the Cairn store, under [4.4](#44-working-areas); and anything naming what another territory keeps private, such as its clients, people, jobs and work. Such material belongs in a private repository of its own territory or in the Cairn store. A repository that declares `visibility = "public"` refuses all three through the placement check that ends its `pre-commit` and makes up its `pre-push`, under [4.5](#45-commit-gate) and `HOOK-7`:

- **Visibility** is read from `.ki.toml` at the revision being committed or pushed: the index for `pre-commit`, and each pushed commit for `pre-push`. The hook makes no network call, so it trusts the declaration, which `VIS-1` holds to the live GitHub visibility. A repository that declares `private`, or carries no `.ki.toml`, passes untouched.
- **Paths:** a staged or pushed path ending `.report.md`, at any depth, and any path under `+/_WORK/`. At push time every commit the remote lacks is checked, including a file added and then removed, since a public repository keeps its whole history.
- **Names:** each territory keeps its private names in the Cairn store, one per line in `roster/territories/<code>/private-names.txt` beside the territory's `_index.md`, with `#` opening a comment line. The hook finds the store as the backpack's `coordinator-footer` hook does, from `[store] path` in Cairn's own `config.toml` under `$XDG_CONFIG_HOME/cairn/` or `~/.config/cairn/`. It reads every territory's list except the one whose `ki-capital` is the repository's own `capital`, matches each name as a whole word, ignoring case, in every path and added line, and names only the path in its refusal, never the name. The list is never committed to a public repository, and the hook never reads one from the repository it checks. A clone with no Cairn configuration, such as an outside contributor's, has the paths checked alone; a clone whose configuration names no readable roster warns that the names go unchecked, and passes.

A repository that goes public, or returns to it, first has all three cleaned from its history, and goes public only once this check is live in it. The hooks are the whole guard: no GitHub push ruleset backs them, as [4.13](#413-applying-it) records.

[Back to contents](#contents)

### 4.10 Island maturity

Each island, each repository, declares its own maturity, so a reader such as the Wayfinder takes it from the island's declaration rather than inferring it from commit age. The declaration lives in its `.ki.toml`, and its subjectivity is accepted. The key is `maturity` in `[skills.ki-repo]`, and its value is one level of this fixed, ordinal scale, lowest first:

| Level | Meaning |
| --- | --- |
| `founding` | The island is being established; its contract and purpose are still forming. |
| `growing` | In active development towards what it is for. |
| `settled` | Established and doing what it is for, with work continuing. |
| `thriving` | Settled and doing what it needs to, however long since its last commit. |

```toml
[skills.ki-repo]
maturity = "settled"
```

The level is declared and subjective by design. It carries no score or percentage, and decline and ruin are never levels of it. MATURITY-1 warns while the key is absent and fails a value outside the scale; `--educate` proposes the key commented out, so no level is chosen on a repository's behalf. An archived island has no level of its own; a reader takes it from the repository's archived state and its audit health.

Decline and ruin are read from audit health, never declared:

1. **Failure first.** An audit that cannot complete, or that has any failure, reads as ruin; otherwise any WARN reads as decline; otherwise neither applies. An older successful audit never hides a newer failed attempt.
2. **Latest full audit.** The source is the latest completed whole-repository `ki repo audit` of every applicable declared skill, with no skill or path filter, judged by its structured findings and execution outcome rather than its exit status alone or filtered terminal output, because a warning-only audit does not fail the command.
3. **A current label.** Decline is the island's current audit-health label, not a measure of change over time. It never changes the declared level, and a missing or invalid `maturity` remains a separate declaration finding.
4. **No exemption.** Because MATURITY-1 warns while the key is absent, an otherwise passing island that has not declared a level reads as decline; the warning is not exempted.

A reader distinguishes four cases: a clean audit reads as neither, a warning-only audit as decline, an audit with a failure and a warning as ruin, and an audit that cannot complete as ruin.

[Back to contents](#contents)

### 4.11 Per-repo overrides

GitHub Issues is not an override. The root `[skills.ki-work-github-issues]` declaration is the authority: absent means Issues disabled and no `package.json` `bugs`; present means Issues enabled and the canonical GitHub Issues URL.

The rubric carries the **org default** for every check. Most are bedrock — file presence, default branch, description, merge policy, auto-delete-branch, visibility, Dependabot — and aren't negotiable.

License is bedrock and **declared, not inferred from visibility**: a repo names its license as an SPDX id in `[skills.ki-repo]` `license` (default MIT), and the auditor checks that the live GitHub license (`license`), a present LICENSE file (`license-file`), and `package.json` `"license"` (`package-license`) all match it.

A proprietary declaration (`UNLICENSED`/`proprietary`) expects no recognised OSI license on GitHub — including GitHub's `unlicensed` classification for a custom copyright licence — and `"UNLICENSED"` in `package.json`.

Visibility is a separate, independent check — a private repo may be MIT, a public repo proprietary.

The rest are **overridable**: a repo flips one for itself with a single boolean in its `[skills.ki-repo.checks]` table, where `true` = enforce this check and `false` = don't. A check you omit takes the org default, so **a fully-conforming repo writes no overrides at all**. The auditor reports every active override as a `note` (never a failure), so a deliberate departure stays visible without reading as drift.

An override records a departure the owner chose, never a way to make a failing check pass: a finding is fixed in the repository, or the rule is changed by its skill's owner on the owner's word, as `ki-skills`' [Rules stay hard](../../ki-skills/references/standard-knowledge-islands.md#46-rules-stay-hard) sets.

| Check               | Org default | When enforced, the auditor requires…                |
| ------------------- | ----------- | --------------------------------------------------- |
| `branch-protection` | **off**     | `main`: enforces the protection set ‡               |
| `wiki`              | on          | Wiki disabled.                                      |
| `projects`          | on          | Projects disabled.                                  |
| `topics`            | on          | _(public)_ non-empty topics, synced with keywords †. |
| `secret-scanning`   | on          | _(public)_ secret scanning enabled.                 |
| `push-protection`   | on          | _(public)_ secret-scanning push protection enabled. |
| `structure`         | on          | Declares at least one repo-structure table §.       |

† `topics` requires a non-empty topic set that agrees with `package.json` `"keywords"` (modulo GitHub normalisation) where keywords exist — see the topics rule above.

‡ When enforced, `branch-protection` requires: a PR (0 approvals), the `build` status check, linear history; no force-push/deletion; admins not enforced.

§ `structure` WARNs (never FAILs) — see the cardinality rule below. Set `structure = false` for a repo that genuinely carries no repo-structure table (e.g. a dotfiles/config repo).

- "Org default **on**" means the check fails unless satisfied — the standard's normal behaviour — and a repo sets the key `false` to step out of it (e.g. `wiki = false` to keep a Wiki). `branch-protection` is the one check that's **off** by default; a repo sets it `true` to protect `main`.
- The required status check for `branch-protection` is **`build`** — the single job in each repo's `.github/workflows/ci.yml` (workflow "CI"). A repo that turns it on but lacks that job can't satisfy the check; add the CI job first.
- `topics` / `secret-scanning` / `push-protection` are **public-only** — they don't apply to a private repo regardless of the override, so private repos need say nothing about them.
- A key under `[…checks]` that names no overridable check (a typo, or a bedrock check) **WARNs** — it would otherwise silently do nothing. The auditor's `CHECK_DEFAULTS` registry is the source of truth for what's overridable.
- A **redundant** override — one whose value just restates the org default (e.g. `wiki = true`) — does nothing, so the auditor flags it with a `note` advising it be dropped. The aim is that a `.ki.toml` carries only genuine divergences, and a conforming repo's `[…checks]` is empty or absent.
- `coverage-<skill>` (for example `coverage-website-content = false` for a vendored Eleventy config) is also accepted here — it opts the repo out of **one** coverage signal of the cascade below. It does not disable `coverage-website-interactive` or `coverage-website-cloudflare`. A key naming no coverage skill WARNs, like any unknown check.

[Back to contents](#contents)

### 4.12 Coverage cascade

`ki-repo` is the sole owner of repository applicability detection. Its `SKILL.md` declares the complete, duplicate-free detector registry as `ki-detects: [<skill-name>...]`. Every registry target must exist and declare `ki-applicability: detected`; every detected skill must appear in the registry; and the registry must exactly match the target skills represented by executable coverage evidence below. Baseline, declaration-only, and invocation-only skills never appear in `ki-detects`. The registry describes applicability only: it neither activates a skill nor creates a dependency edge.

`.ki.toml`'s presence is the **gate** (Layer 1): once it confirms the repo is a ki-repo, the auditor checks that the repo **declares an opt-in `[skills.ki-<skill>]` table for every governance skill whose applicability it can detect**.

Website signals are deliberately separate: Eleventy requires the neutral website core plus the content implementation; React/Vite requires the core plus the app implementation; Wrangler independently requires the Cloudflare hosting adapter, found by a `wrangler.*` default-named config or by a `wrangler-configs` declaration under `[skills.ki-repo-website-cloudflare]` that names an existing non-default config file in the site root. React/Vite discovery resolves the Vite configuration and dependencies from the core-owned `site-root`, including the default `apps/site/package.json`. An MCP SDK dependency, plugin manifest, tool layout, Homebrew formula, package folder with its own lock tool, or skill source similarly selects only its own standard.

Documentation roots select their named owners: `docs/decisions/` (and the Knowledge Base decision path) selects `ki-decision-records`, `docs/specs/` selects [`ki-specs`](../../../authoring/ki-specs/SKILL.md), `docs/guides/` selects [`ki-guides`](../../../authoring/ki-guides/SKILL.md), and `docs/design/` selects [`ki-design`](../../ki-design/SKILL.md), whose design documents follow `ki-authoring`'s design format. Detected-but-undeclared FAILs; a declared table with no matching artifact WARNs as possibly stale.

A repo that is **not** a ki-repo (no `.ki.toml`) is never coverage-checked — it just takes the `ki-config` FAIL, so a lookalike repo (an `eleventy.config` but no marker) is not falsely told to opt in. This is `ki-repo`'s single cross-table read. It normally reads only table **presence**; the one value it consumes is the core website `site-root`, solely to locate the app evidence whose coverage it detects. The owning website skill validates that value. The full signal list and the marker-vs-config model live in [the `.ki.toml` standard](standard-configuration.md#410-coverage-enforcement). Silence one signal with `coverage-<skill> = false` under `[skills.ki-repo.checks]`; the resulting informational note makes the intentional omission visible.

The cascade's companion is a **primary-structure** rule: Project and Knowledge Base are mutually exclusive structures matching the explicitly declared repository kind, so a Project declares no `[skills.ki-repo-kb]` and a Knowledge Base no `[skills.ki-repo-project]`. Either FAILs (`STRUCT-1`, bedrock — not overridable). The remaining `ki-repo-*` standards are composable specialisations and do not count.

`primary_shape` alone selects the structure: a table left from a retired shape skill, `[skills.ki-repo-project]`, `[skills.ki-repo-homebrew-tap]` or `[skills.ki-repo-specifications]`, WARNs (`STRUCT-2`, check `structure`) until it is removed.

So does a `[skills.ki-repo-kb-activities]`, `[skills.ki-repo-kb-live-artifacts]`, `[skills.ki-repo-kb-principal]` or `[skills.ki-repo-kb-streams]` table, whose keys belong under `[skills.ki-repo-kb]`, and a `[skills.ki-trades]` table with its child tables, since no repository keeps a trades area.

So, too, does a table for a skill on `ki-repo`'s retired-skill list, which holds the skills merged away or retired, each with the skill that takes in its settings, as a family lead takes in a runtime skill merged into it. The list is `RETIRED_SKILLS` in [the audit's retired-skill module](../scripts/rubric/contexts/retired-skills.ts), and the `ki` command resolves every declared skill table before `ki-repo` runs and stops on a name no declared backpack provides unless that name is on its own retired list. Together, the audit's list and the tables `STRUCT-2` names above mirror the `ki` command's retired list in tools-ki, and a skill merged away or retired joins the audit's list and the `ki` command's list in the same change, the latter released by tools-ki's owner. The warning names the skill that takes in the retired one's settings, and fires only where the backpack running the audit does not provide the name. Where the audit cannot read the backpack's skills, it does not fire. A skill the backpack provides never warns.

Website composition has its own narrower cardinality. A repository declaring `[skills.ki-repo-website]` selects exactly one purpose-specific implementation: [`[skills.ki-repo-website-content]`](../../../repository/ki-repo-website-content/SKILL.md) or [`[skills.ki-repo-website-interactive]`](../../../repository/ki-repo-website-interactive/SKILL.md). Declaring both FAILs; declaring the core without either WARNs, unless it declares `stack = "static"` for a plain static site (no Eleventy, no Tailwind), which selects neither and WARNs if an implementation is declared beside it. Hosting adapters such as `[skills.ki-repo-website-cloudflare]` are orthogonal and do not participate in this count.

[Back to contents](#contents)

### 4.13 Applying it

`gh` CLI, authenticated with the GitHub **Administration** permission required for each target repository. The commands in [5.5](#55-the-plan-of-gh-commands) are a reference plan, not an unattended conformer: inspect the live state and exact target set first. The owner has decided that a territory's bot may apply the plan, and `ki repo conform`'s tracked-file fixes, to the repositories it owns without the owner confirming each change, within four limits:

1. only the owner's own repositories, in that bot's territory;
2. never change visibility, and never archive, delete or transfer a repository;
3. on an organisation repository that other people use, check with the territory's lead first;
4. a genuine choice the standard does not settle, such as which licence, stays a question for the owner.

Apply only through a bot that owns the repository. Any other session keeps the confirm-first rule: show the proposed diff and obtain explicit confirmation before each mutation batch.

What the plan does: for every repo it sets squash-only merging, branch auto-deletion and Issues, Wiki and Projects off, with Issues turned back on only where `.ki.toml` declares `[skills.ki-work-github-issues]`; it sets each repository's description; on public repositories it sets topics from the `package.json` keywords; it strips any protection from `main` and applies the protection set in [4.11](#411-per-repo-overrides) only to a repo that overrides `branch-protection` on; and it turns on Dependabot alerts and security updates and always-suggest-updating-PR-branches for every repo, and secret scanning with push protection for public ones. Visibility is verified, not set, by the plan.

**No push rulesets.** The placement rule of [4.9](#49-visibility) uses no GitHub push ruleset. GitHub offers push rulesets only on private and internal repositories, so none can hold a public repository, and the `knowledgeislands` organisation stays on the free plan, which allows none on private ones. The placement check that ends `pre-commit` and makes up `pre-push`, `HOOK-7`, is the whole guard.

Booleans in `gh api` need `-F`, not `-f`. `-f has_projects=false` sends the string `"false"`, which the API accepts and ignores: the call succeeds, the response still reports `true`, and the setting is silently unchanged. The `-F allow_update_branch=true` in the plan is the correct form, and the difference is invisible unless the response is read back.

Syncing a description is a cascade rather than a single edit. `.ki.toml`, the root `package.json` and any workspace member `package.json` each carry one, and the audit blocks on the next one as soon as the previous is fixed, so expect to walk all of them in one pass rather than to finish after the first.

Layer 1 files are added with a normal commit, pushed straight to `main` (it is unprotected) or via a PR if you prefer.

[Back to contents](#contents)

### 4.14 Verifying it

How to run the audit, and where its evidence comes from.

#### 4.14.1 Running the audit

```zsh
# Requires the verified active installed collection.
ki repo audit --repo example-repository
```

The native command resolves declared operations and checks every applicable layer.

[Back to contents](#contents)

#### 4.14.2 What is read locally and what is read from GitHub

Evidence comes from two distinct sources, and every finding identifies which one supplied it. A local checkout is primary for Layer 1 file presence, `.ki.toml`, tree-based coverage, and `package.json`; it includes tracked, staged, and unignored working-tree content, plus an explicit physical check for the forbidden `.ki` tree. A local unpushed change therefore appears in a local audit. If a caller explicitly selects a local target and it cannot be read, the audit fails that local evidence collection rather than falling back to GitHub.

An organisation or other filesystem-free remote run reads that same file and configuration evidence from the repository's GitHub default branch. This lets a scheduled or sandboxed judgmental run assess a repository without granting it filesystem access. It sees published state, not a developer's checkout.

Live GitHub settings — visibility, default branch, merge and toggle configuration, topics, branch protection, required checks, security, and Actions policy — exist only on the remote and are always read through GitHub. A finding that compares a local manifest or declaration with a live setting identifies both sources.

[Back to contents](#contents)

#### 4.14.3 Greening up a repository

Read the failures first, since a full report buries them among warnings and notes, and widen only once they are cleared:

```zsh
ki repo audit --concise                                   # one verdict per repository
ki repo audit --reporter-levels FAIL                      # the failures alone
ki repo audit --skill <skill> --reporter-levels FAIL,WARN # one skill's failures and warnings
```

Then work each finding through the same steps:

1. **Judge it both ways.** Ask whether the repository is wrong or the rule is. A rule that misreads a sound, deliberate choice is corrected by its skill's owner on the owner's word, never by the reader. Only a departure the owner has already chosen is recorded as an override under [4.11](#411-per-repo-overrides); a new opt-out is never declared to clear a finding.
2. **Fix the failures,** then the warnings that are cheap to clear; a warning that needs real work becomes a recorded follow-up rather than holding up the rest.
3. **Preview conform** with `ki repo conform --dry-run`, which writes nothing, and agree its proposal with the owner.
4. **Conform for real** once agreed, then audit again to confirm the repository is green.

[Back to contents](#contents)

### 4.15 Conformance

Conformance means the native command resolves every declared operation, the local proposal is bounded and reviewable, and every live GitHub change is applied within [4.13](#413-applying-it)'s limits by the territory's bot that owns the repository, or else shown and explicitly confirmed before execution. Legacy vendored-runner status is not conformance to ADR-KI-HARNESS-012.

A decision that bears on repositories lands as an item of the owning skill's rubric, so that `ki repo audit` and conform carry it to every other repository. A rollout goes by audit and conform, never by hand repository by repository.

[Back to contents](#contents)

### 4.16 Repository housekeeping

Every recurring job has one row in the chezmoi jobs register, naming its owner and home. The register is `.chezmoidata/jobs.yaml` in the chezmoi source, rendered to `~/.config/rig/jobs.json`; its reader contract is JOBS-READ-001 to 003 in chezmoi's `docs/specs/jobs-register.md` (`schema` 1). It lists jobs only, and Rig, Orca and the housekeepers stay the authorities for what runs. A one-off wait or reminder needs no row.

The register is split by what the job serves:

- **A repository's housekeeping belongs to the repository.** Layout and lint checks, syncs, drift checks and index rebuilds are declared in the repository's tracked `.ki.toml` and run by the machine housekeeper, or by CI. A failure goes to the repository's owning bot. Where Orca stays the runner of a repository's check, it keeps the cheap precheck, so that a bot wakes only on failure.
- **A job that wakes a bot to act belongs to that bot's seat,** as an Orca automation: a daily fresh chat, a focus check-in, a weekly estate audit, an overnight rhythm.

A repository declares its housekeeping by the register ids of its jobs, and each row names its repository:

```toml
[skills.ki-repo.housekeeping]
jobs = ["ki-cairn-store-layout-check"] # register ids, each one row in the jobs register
```

A row's `repository` field is `<territory>/<name>` in the repository's registered path, as `cairn/ki-cairn-store`, and absent means the job is no one repository's upkeep. The declaration stays because the register cannot say that a repository has housekeeping the register has no row for; the row's `repository` is what ties a row to its repository, so a repository need not guess from names.

`HOUSE-1` warns on a declared job with no register row, on a row that names another repository or none, and on a row that names this repository but is not declared. `HOUSE-2` warns on a row that is disabled or names no owner, and reads each job's last run with `scheduled/status --last-run <id>`: it warns when the job has never run, its last run failed, or the last run is older than twice the longest gap of the row's Rig `cadence`; a row with no cadence is never stale. Both only warn. A repository that declares none and that no row names is not applicable. A register or status command that cannot be read where the audit runs, as on CI, or a runner whose runs are not readable here (a Headroom agent or the Beacon), is reported as information and not checked. The audit reads the register at `KI_JOBS_REGISTER` when that is set, and otherwise at `~/.config/rig/jobs.json`, and the status command at `KI_JOBS_STATUS`, and otherwise at `~/bin/scheduled/status`; it compares rows to the checkout's `<territory>/<name>` in its registered path, so a checkout elsewhere has its declared ids looked up and its rows' repository not compared. `HOUSE-J1` reviews that each recurring check of the repository sits in its own declaration rather than in a bot's automation. The register and its rows belong to the rigs' owners; this standard owns only the declaration and the checks.

[Back to contents](#contents)

### 4.17 Entering a repository

On entering a repository to work in it, whether the session starts there or goes there from another folder or another repository's work, and before it changes anything:

- **Read the repository's root `AGENTS.md`, and its `CLAUDE.md` where it adds to it.** A session that starts outside the repository, in an agent's home folder or in another repository, does not load the repository's own rules file by itself.
- **Load the skills the repository declares** under `[skills.<name>]` in its `.ki.toml`. A session does not gain them by working there; where one is absent from its list, it reads that skill's `SKILL.md` by path, as `ki-keystone`'s [skill access in delegated work](../../ki-keystone/references/standard-bootstrap.md#44-skill-access-in-delegated-work) sets.
- **Follow those files and skills over its own habits.**
- **Commit from inside the repository,** with `git -C <repo>`, so that its hooks run, and name the rules file it read in its first commit note there.

[Back to contents](#contents)

## 5. Reference

The material below is what a tool reads and a person only looks up. Each rule in section 4 that needs it names the part it points to.

### 5.1 The `.ki.toml` tables this standard uses

The repository table and the required foundation marker, as [4.9](#49-visibility) uses them:

```toml
# .ki.toml — one [table] per skill that needs per-repo options
[skills.ki-repo]
title = "Example repository" # exact README.md H1
capital = "https://github.com/owner/capital" # territory Capital; a Capital names itself
description = "One sentence describing the repository." # exact GitHub and package.json description where present
visibility = "public"   # "public" | "private"
license = "MIT"         # SPDX id; use "UNLICENSED" for proprietary

# Optional. One boolean per overridable check; omit any to take the org default.
# A repo that fully conforms needs nothing here.
[skills.ki-repo.checks]
branch-protection = true   # default off — protect `main` on this repo

# Required foundation marker — declared, never injected.
[skills.ki-authoring]
```

[Back to contents](#contents)

### 5.2 The `package.json` identity fields

The fields [4.6.2](#462-packagejson-identity--metadata) checks, where the repo has a `package.json`:

| Field         | Rule                                                                    | Severity  |
| ------------- | ----------------------------------------------------------------------- | --------- |
| `name`        | present, non-empty                                                      | FAIL      |
| `version`     | semver (`x.y.z`)                                                        | FAIL      |
| `description` | present; **synced** with the GitHub description                         | FAIL      |
| `author`      | present (string or object)                                              | FAIL      |
| `license`     | matches the declared `license` id (`UNLICENSED` if proprietary) — above | FAIL      |
| `private`     | `true` iff the repo is private                                          | FAIL      |
| `repository`  | carries a `url`; should reference the repo's `owner/name`               | FAIL/WARN |
| `bugs`        | absent unless `ki-work-github-issues` is declared; then canonical URL   | FAIL      |
| `homepage`    | present                                                                 | WARN      |
| `keywords`    | non-empty array                                                         | WARN      |

[Back to contents](#contents)

### 5.3 The canonical hook, step by step

The composition [4.5](#45-commit-gate) describes, in the fixed order `ki-repo` writes it:

1. `#!/bin/sh`, a header comment naming the shape and variant, then `root="$(git rev-parse --show-toplevel)" || exit 1` where a package exists.
2. In `pre-commit`, `git diff --cached --quiet && exit 0`, so an empty index exits before any tool is required.
3. Refuse unless every required tool is present: `node_modules/.bin/<tool>` for package tools, `command -v <tool>` for tools on `PATH`. The refusal names the missing tools and the install step, and ends "do not bypass with --no-verify; a gate that cannot run is unknown, not a pass."
4. Where a package exists, put `$root/node_modules/.bin` on `PATH`.
5. The staged lint: `ki-engineering` `SCR-11`'s `lint-staged --quiet --no-stash` and `syncpack format --check` where a package exists, `ki-authoring` `MD-hook`'s staged `rumdl check` where none does.
6. The shape's own staged check-only lint lines, if any: the `ki-repo-tools` shape adds `shellcheck`, `bash -n` and `mandoc -T lint`, and the `ki-repo-homebrew-tap` shape, which `ki-repo-tools` owns, adds `ruby -wc`. Then, in `pre-commit` and `commit-msg`, the `ki-authoring` no-history check, `provenance-added-lines.ts` run with `bun` from the repository's own copy or the installed backpack, refusing a breach; like every other tool in the hook, a missing `bun` or a missing script refuses the commit, naming the step that installs it, since a check that cannot run is unknown, not a pass.
7. The placement check, last in `pre-commit`, over what is staged. `pre-push` is the header, the Git LFS hand-off and then the same check over every commit the remote lacks for each pushed ref. It calls only Git and the POSIX utilities, so it has no common refusal step.
8. The Git LFS hand-off, in `pre-push` only, between its header and the placement check. It reads the pushed refs once and, where `.gitattributes` names `filter=lfs`, passes them with the remote name and URL Git gave the hook to `git lfs pre-push "$@"`, as the hook that `git lfs install` writes does, and refuses with status 2 if `git-lfs` is not on `PATH`. A repository that keeps files in LFS therefore keeps its large-file upload when conform replaces its hook; one that does not name `filter=lfs` skips the step, so there is still one canonical text per shape and package presence.

[Back to contents](#contents)

### 5.4 The hook checks

The checks [4.5](#45-commit-gate) names, each in the form `ki-repo` runs it:

- `HOOK-1` checks that `.githooks/pre-commit` is a safe regular file tracked with mode `100755`.
- `HOOK-2` checks the effective `core.hooksPath` of the audited working tree, so a worktree-scoped override shows, and names the exact command when it is absent or points elsewhere, calling out Husky's `.husky/_` as the common wrong value. It is not applicable without a committed `pre-commit`, or in CI where no local binding is configured.
- `HOOK-3` checks `.githooks/commit-msg` the same way, wherever a gate is, with a package or without one.
- `HOOK-4` compares each committed hook byte for byte with the canonical hook for the declared `primary_shape` and package presence, and names the first differing line and the asset to copy. Exact comparison subsumes the frame: every canonical text starts `#!/bin/sh`, exits on an empty index before its refusal, tests every external tool it calls and never suggests `--no-verify`. Without a resolvable shape, only that frame is judged, while the configuration items report the shape. There is one canonical hook per shape and package presence, audited by exact comparison, with no extension point.
- `HOOK-5` checks that Husky is gone: no tracked `.husky/` path, no `husky` dependency, no Husky call in `prepare`, no hook delegating to `.husky/`, and locally no leftover untracked `.husky/_`.
- `HOOK-6` is the general Project's content criterion, taken in from `ki-repo-project`'s `GATE-1`: where `ki-repo-project` is the primary shape and a committed `pre-commit` exists, it fails any `ki repo audit`, `ki repo conform`, `ki repo repair`, `--fix` or `--write` line. Specialised primary shapes keep their own gates.
- `HOOK-7` checks `.githooks/pre-push` as `HOOK-1` checks `pre-commit`, wherever a gate is, public or private; `HOOK-4` holds it, like the other two, to its canonical text.

[Back to contents](#contents)

### 5.5 The plan of `gh` commands

The commands [4.13](#413-applying-it) describes. In zsh use an array, not a bare string, because an unquoted `$var` does not word-split.

```zsh
all=(
  apps-cairn.local apps-knowledgeislands.info homebrew-tap ki-agent-backpack ki-principal
  ki-specifications ki-techne-harness mcp-acquire-whatsapp mcp-git-audit mcp-gsuite
  mcp-housekeeping-chatgpt mcp-housekeeping-claude mcp-ki-kb-fs mcp-m365 packages-stoa
  packages-tessera tools-git-almanac tools-ki tools-mgit tools-rig tools-techne
)
public=(
  apps-knowledgeislands.info homebrew-tap ki-agent-backpack ki-principal ki-specifications
  ki-techne-harness mcp-git-audit mcp-gsuite mcp-housekeeping-chatgpt mcp-housekeeping-claude
  mcp-ki-kb-fs mcp-m365 packages-tessera tools-git-almanac tools-ki tools-mgit tools-rig tools-techne
)

# Layer 1 — each repo declares its config in .ki.toml (committed via PR like any file).
#   Native conform scaffolds/repairs [skills.ki-repo] + [skills.ki-authoring] only.
#   It resolves the verified installed collection; it never vendors self-checks.
# Visibility is verified (declared vs live), not set here; change actual visibility deliberately:
#   gh repo edit knowledgeislands/<name> --visibility public|private --accept-visibility-change-consequences

# Layer 2 — every repo: squash-only + auto-delete branch + Issues/Wiki/Projects off
for r in $all; do
  gh repo edit "knowledgeislands/$r" \
    --enable-merge-commit=false --enable-rebase-merge=false --enable-squash-merge=true \
    --delete-branch-on-merge=true --enable-issues=false --enable-wiki=false --enable-projects=false
done

# Re-enable Issues only where .ki.toml declares [skills.ki-work-github-issues].
gh repo edit knowledgeislands/<github-issues-repo> --enable-issues=true

# Layer 2 — descriptions and topics (both per repo; topics public-only).
# Topics mirror the repo's package.json "keywords" — set both from the same list.
gh repo edit knowledgeislands/<name> --description "…"
gh repo edit "knowledgeislands/<name>" --add-topic <keyword-1> --add-topic <keyword-2> …

# Layer 2 — branch protection is overridable, default OFF. Default: `main` open — strip any leftover protection:
for r in $all; do gh api -X DELETE "repos/knowledgeislands/$r/branches/main/protection" 2>/dev/null || true; done
# Only for a repo that overrides it on (branch-protection = true under [..checks] in its .ki.toml):
read -r -d '' body <<'JSON'
{ "required_status_checks": {"strict": true, "checks": [{"context": "build"}]}, "enforce_admins": false,
  "required_pull_request_reviews": {"required_approving_review_count": 0}, "restrictions": null,
  "required_linear_history": true, "allow_force_pushes": false, "allow_deletions": false }
JSON
printf '%s' "$body" | gh api -X PUT "repos/knowledgeislands/<opted-in-repo>/branches/main/protection" --input -

# Layer 3 — Dependabot (all) + always-suggest-updating-PR-branches (all) + secret scanning (public)
for r in $all; do gh api -X PUT "repos/knowledgeislands/$r/vulnerability-alerts"; gh api -X PUT "repos/knowledgeislands/$r/automated-security-fixes"; done
for r in $all; do gh api -X PATCH "repos/knowledgeislands/$r" -F allow_update_branch=true >/dev/null; done
for r in $public; do
  printf '%s' '{"security_and_analysis":{"secret_scanning":{"status":"enabled"},"secret_scanning_push_protection":{"status":"enabled"}}}' \
    | gh api -X PATCH "repos/knowledgeislands/$r" --input -
done
```

[Back to contents](#contents)

### 5.6 The agent and documentation file names

The names [4.1.4](#414-file-names) leaves as they are, because a tool reads them by exact path:

- the agent and documentation files `README.md`, `AGENTS.md`, `CLAUDE.md`, `SKILL.md`, `CHANGELOG.md`, `ROADMAP.md` and `MEMORY.md`;
- the agent entry files `BOTS.md`, `SOUL.md`, `STORE.md`, `VOICE.md` and `CAPTURE.md`.

[Back to contents](#contents)
