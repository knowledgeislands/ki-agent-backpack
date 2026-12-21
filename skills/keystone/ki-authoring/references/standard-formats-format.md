---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T09:39:18Z
ki-version: 0.x.x
ki-status: in force
---

# Format format

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Document types](#41-document-types)
  - [4.2 Front matter](#42-front-matter)
  - [4.3 Version refs](#43-version-refs)
  - [4.4 Shape](#44-shape)
  - [4.5 Naming](#45-naming)
  - [4.6 What each format says](#46-what-each-format-says)
  - [4.7 Validation](#47-validation)
- [5. Reference](#5-reference)
  - [5.1 Fields KI defines](#51-fields-ki-defines)
  - [5.2 Fields outside tools define](#52-fields-outside-tools-define)
  - [5.3 Nested keys and old forms](#53-nested-keys-and-old-forms)
  - [5.4 Version lines](#54-version-lines)

## 1. Introduction

This standard sets out what every type of document shares, and what the format standard for each type must say. Each type of document, such as a standard, a change or a record, has its own format standard; this standard holds the parts they have in common, so that a reader who knows one type's layout can find their way in another. Every format standard is an instance of this one, this one included. The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The parts every type of document shares.

### 2.1 In scope

- Document types and their format standards.
- The front matter every document carries, the `ki-` prefix and kebab case of the fields KI defines, and version refs.
- The shape every document shares.
- How documents are named.
- What each format standard says, and what a validator of any format checks.

[Back to contents](#contents)

### 2.2 Out of scope

- What is particular to one type: its own format standard says it.
- Where a document lives: each owner says.
- The formats of a skill's own files: `SKILL.md`, a mode file, `exemplars.md` and a generated `rubric.md` follow [`ki-skills`](../../ki-skills/SKILL.md)' skill, mode, exemplars and rubric formats, which are instances of this one and are checked by its rubric.
- A knowledge graph's cards, whose own `type` names their card type and keeps its name.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Document type** | The kind of a document, such as standard, change or sources: the same word in its `ki-document-type` field and its file name. **Standard:** this one, [4.1](#41-document-types) |
| **Format standard** | The standard that sets how one type of document looks, named `standard-formats-<type>.md`. **Standard:** this one, [4.1](#41-document-types) |
| **Front matter** | The YAML block at the top of a document, holding what is about it rather than in it. **Standard:** this one, [4.2](#42-front-matter) |
| **KI field** | A top-level front matter field KI defines, written with the `ki-` prefix and in kebab case after it, as against a field an outside tool defines, such as `title`. **Standard:** this one, [4.2](#42-front-matter) |
| **Version ref** | What follows an `@`: for a format standard, the version line the document follows, such as `0.x.x`; for anything else, an ISO 8601 date and time in UTC to the second, such as `2026-11-09T08:12:34Z`, or a Git ref, such as a commit hash. **Standard:** this one, [4.3](#43-version-refs) |
| **Significant change** | An edit the author judges to alter what a document says in a way a reader would want to know of, as against a minor one such as reformatting or renaming a field; it moves `ki-revised`. **Standard:** this one, [4.2](#42-front-matter) |
| **Version line** | A semantic version, `<major>.<minor>.<patch>`, in which `x` marks any part still moving, as `0.x.x`; a formalised standard's `ki-version`. **Standard:** this one, [4.2](#42-front-matter) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Document types

- **Each type has one word,** such as `standard`, `change` or `sources`, used in its `ki-document-type` field and its file name.
- **Each type has one format standard,** `standard-formats-<type>.md`, in `ki-authoring`'s `references/`, but for a skill's own files, whose formats sit in `ki-skills`' `references/`, beside the rubric that checks them.
- **A type is also a viewer's profile.** A viewer draws every document on one shared base and adds a profile for a type such as `change`; a type with no profile reads on the base alone. How is in [the reading and review standard](standard-reading-review.md#41-one-base-with-profiles).
- **A format standard not yet agreed** stands at its final path as a draft, with `ki-status: draft`, so that documents of its type have something to name; the agreed standard later replaces it at the same path.

[Back to contents](#contents)

### 4.2 Front matter

Front matter is the short block at the top of a document that says what the document is and when it last changed significantly, so that tools and readers can tell without reading the body. Every document opens with it, then its title. Every type carries at least:

```yaml
---
ki-document-type: <type>@<version ref of standard-formats-<type>.md>
ki-revised: 2026-11-17T00:55:00Z
---
```

- **`ki-document-type`** always names the kind of document a file is, and adds `@` and a version when that kind has a format standard: here, the format standard the document follows, at the version it follows. There is no separate format field. A document whose kind has no format standard, such as a resource's `ki-document-type: actor`, names its kind alone, and a reader takes the part before `@` as the kind, so the field has one sense everywhere. A knowledge graph's card keeps its own `type`, which names its card type, such as `type: term`.
- **`ki-revised`** is the date and time, in UTC to the second, of the document's last significant change. It is a timestamp, set by judgement: the author moves it when a change matters to a reader, and leaves it for a minor one such as reformatting, renaming a field or a sweep. A commit that changes no substance in a typed document, such as a link repair, a rename or a sweep, carries the trailer `Revised-Unchanged: true` and leaves `ki-revised` as it is; a commit of substance moves `ki-revised`. Documents left behind by older commits without the trailer clear as each next changes. Nothing checks `ki-revised` against the file's commits. A date survives a repository's history being squashed, where a commit would not.
- **`ki-version`** is carried only by a formalised standard that other documents follow, such as a format standard, and by no other document, which carries `ki-revised` alone. It is a version line, a semantic version in which `x` marks any part still moving, as `0.x.x`: a part stays `x` while it is still moving, and is fixed when it settles. The format standards start at `0.x.x`. [5.4](#54-version-lines) gives the reading.
- **The title** is the document's name alone; when it stands is in `ki-revised`.
- **The title is the page header, and nothing else is.** A reader app shows the title and its button bank in the page header, at the same height as the navigation header. It shows the front matter, the status and the viewing state in a separate status bar beneath. So a document puts none of these in a line under its title, such as a status line, a date or a count. The front matter holds them, and the app draws them. This follows the change [Page chrome (82)](https://github.com/knowledgeislands/ki-cairn-store/blob/main/work/cairn/cairn.apex/82-page-chrome.change.md).
- **The break is recorded.** The old Atrium header API took a line and status fields, and every app used them. Atrium 0.81.0 removed them, so every app had to migrate. The owner accepted that. A document written for the old header, with metadata under its title, is brought into line when it is next changed.
- **Every top-level front matter field KI defines is `ki-` and kebab case,** in every repository, project repositories and Knowledge Bases alike: the `ki-` prefix, then lower-case words joined by hyphens, so that no other tool reads or misreads it. Each format standard names its fields in this form, and [5.1](#51-fields-ki-defines) gives examples. A skill document's fields and a Knowledge Base note's stay two vocabularies, a document's `ki-document-type` and `ki-revised` beside a note's `ki-note-type`, `ki-updated` and `ki-reviewed`, since their values differ.
- **A field an outside tool defines keeps that tool's name,** from one tracked list: the language-neutral data file [`assets/outside-fields.json`](../assets/outside-fields.json), which the shared module [`ki-authoring:outside-fields`](../scripts/shared/outside-fields.ts) restates, a test failing when the two drift. The checks read that list, and so does the one-time migration script, so no file carries both an outside field and a `ki-` copy of it. A field joins the list in the data file and the module together, never in a check of its own, and a tool outside the backpack reads the data file. [5.2](#52-fields-outside-tools-define) names the tools and their fields. A knowledge graph's card keeps its own `type`, and the `<kind>:` that opens a typed id's value, as in `actor:alder`, is part of the value, not a field, and is unchanged.
- **Only top-level fields take the prefix.** The keys nested inside a KI field's value are already inside its namespace and keep their names, and the checks read only top-level fields. [5.3](#53-nested-keys-and-old-forms) gives examples.
- **Old forms warn.** A top-level field written unprefixed and not on the outside list, or with the prefix and not in kebab case, is in an old form: the check warns on it, naming its `ki-` kebab name, and never reads it, so a document whose `ki-document-type` is missing beside an old `type` is warned on and checked no further. The one-time migration script renames the old forms, `type` to `ki-document-type` and every other field to its prefix and kebab case. [5.3](#53-nested-keys-and-old-forms) gives examples.

[Back to contents](#contents)

### 4.3 Version refs

- **Lines, times or commits.** A format standard is followed by its version line. Elsewhere, a version ref is a time or a commit, where it fits: a commit is exact but has to be checked against its repository; a time is simple and usually enough, and is given to the second, since minutes can collide. A document written before the version lines names the time it followed; that is left to review, and moves to a version line when the document is next changed.
- **A format standard's version is its `ki-version`.** A document's version ref names the version line it follows, as `standard@0.x.x`, the line the standard carried when the document was written or last brought into line. A commit ref, or a time, the older form, is not a version line and is left to review.
- **Out of date.** Parts are compared left to right, major, minor, then patch, as numbers, and the first fixed part that differs decides: the document is out of date when its part is lower. An `x` part, in either line, stops the comparison, so a line still `x` in a part is never out of date in that part. It need not be revised at once: when it is next changed, it is brought into line and its `ki-document-type` moves up to the current line.
- **A version change is decided as part of a set of changes,** on its change document, never alone: the change document that makes a format's rules move says which part of its `ki-version` moves, or is fixed, and why.

[Back to contents](#contents)

### 4.4 Shape

1. **Contents** after the title, linking every section and subsection.
2. **Sections are numbered,** and subsections numbered `4.1`, `4.1.1`, so their level shows in any viewer.
3. **Each section ends** with a **Back to contents** link.
4. **A section with subsections** holds only a short lead-in before them: no table or list.

A format standard sets its type's sections; these four hold for every type.

[Back to contents](#contents)

### 4.5 Naming

Every type names its files by one of two patterns:

- **Suffix:** `[<name>.]<type>.md`, such as `change-format.change.md`, or `change.md` alone.
- **Prefix:** `<type>[-<name>].md`, such as `standard-markdown.md`.

A name is in lowercase kebab case, such as `formats-change`, with no spaces or underscores, as the [repository standard's file names](../../ki-repo/references/standard-repository.md#414-file-names) set for every file, `FOLDER-2` warning on one that is not; a name that a tool, a standard or a record fixes, and a name already standing, keep their form until their territory migrates them. A pattern is a default: a place with good reason to differ may, and says why.

[Back to contents](#contents)

### 4.6 What each format says

A format standard says, for its type:

1. its type word, and which naming pattern it uses;
2. its front matter, adding to `ki-document-type` and `ki-revised`, and for a format standard `ki-version`, each field it adds `ki-` and kebab case;
3. its sections and their order;
4. anything it adds to or replaces from this standard;
5. what a validator checks beyond [4.7](#47-validation).

A format standard is itself a standard, so it follows the standard format as well as this one.

[Back to contents](#contents)

### 4.7 Validation

A validator of any format checks:

1. **Front matter:** `ki-document-type` and `ki-revised` are present, and `ki-document-type` names a format standard that exists. `ki-revised` is set by judgement and is not compared with the file's commits; `ki-version` is required of no document.
2. **The prefix:** every top-level field is `ki-` and kebab case, or on the outside list; one in an old form is warned on and not read.
3. **Format version:** the version line in `ki-document-type` has no fixed part, compared major, minor, then patch up to the first `x`, that differs from the format standard's `ki-version`; if one is lower, the document is reported out of date.
4. **Name:** the file name follows its format's pattern, or the place says why it differs.
5. **Shape:** Contents, numbered sections and Back to contents links are present.
6. **Title alone:** no status, date, count or other metadata line stands between the title and Contents; the front matter holds them.

These checks, and each format's own, are `ki-authoring`'s rubric items in its FMT family. They are run by `ki repo audit --skill ki-authoring` over every Markdown document in a repository whose `ki-document-type` names a format at a version, a document naming one only in the old `type` being warned on by the prefix check alone.

Of the six, the first three are run mechanically, as warnings, the last commits being read with one `git log` for many files; the name, the shape, the title and each format's own checks are by judgement, unless a format in force runs its own checks mechanically, as the record format's FMT-record does, failing. A skill's own files are passed over here: `ki-skills`' SKILL-FMT items check them.

[Back to contents](#contents)

## 5. Reference

Precise detail that the rules above point to.

### 5.1 Fields KI defines

Examples of top-level fields in the `ki-` kebab form: `ki-document-type`, `ki-revised`, `ki-status`, `ki-id`, `ki-inputs`, `ki-outputs`, and a Knowledge Base note's `ki-reading-until`.

[Back to contents](#contents)

### 5.2 Fields outside tools define

These keep their tools' names and are on the outside list:

- Obsidian's `tags`, `aliases` and `cssclasses`.
- The Agent Skills specification's `SKILL.md` fields, `name`, `description` and its others, with the agent hosts' `argument-hint`.
- `title` and `date`, which a site generator or formatter reads.

[Back to contents](#contents)

### 5.3 Nested keys and old forms

- **Nested keys** keep their names: a `ki-workers` entry's `id`, `role` and `tier`, a `ki-participants` entry's `id` and `route`, or the `last_run` of a `housekeeping` mapping.
- **Old forms** a check warns on: unprefixed fields not on the outside list, as `type`, `revised`, `note_type` or `status`, and prefixed fields not in kebab case, as `ki-created_at`.

[Back to contents](#contents)

### 5.4 Version lines

A version line has three parts, `<major>.<minor>.<patch>`, each a number or `x`. Compared with the standard's current `ki-version`, only the line a document follows has fixed parts that count:

| Document follows | Standard is at | Standing |
| --- | --- | --- |
| `0.x.x` | `0.x.x`, `0.3.x` or `0.4.2` | current |
| `0.x.x` | `1.x.x` | out of date |
| `0.2.x` | `0.3.x` | out of date |
| `0.2.x` | `0.x.x` | current |
| `0.9.x` | `1.0.x` | out of date |
| `1.2.x` | `1.10.x` | out of date |
| `1.0.x` | `0.9.x` | later than the standard; names no version of it |
| `0.4.x` | `0.3.x` | later than the standard; names no version of it |

[Back to contents](#contents)
