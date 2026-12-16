---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-08T21:44:40Z
ki-version: 0.x.x
ki-status: in force
---

# Standard format

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Front matter](#41-front-matter)
  - [4.2 Shape](#42-shape)
  - [4.3 Naming](#43-naming)
  - [4.4 How a change lands](#44-how-a-change-lands)
  - [4.5 Validation](#45-validation)
  - [4.6 Written for people](#46-written-for-people)

## 1. Introduction

What a standard is: a document holding rules themselves, in a skill's `references/`, which changes land into. It states what is required, and why, as things stand now; the decisions behind a rule are not kept in it, and Git history is their only trace, as [4.4](#44-how-a-change-lands) says. It follows the [format format](standard-formats-format.md), and this standard follows itself. The sources behind these rules are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

The format of a standard, and how a change lands into one.

### 2.1 In scope

- A standard's front matter, shape and name.
- How a landed change shows in a standard.
- What a validator checks beyond the format format.

[Back to contents](#contents)

### 2.2 Out of scope

- What every type of document shares: the [format format](standard-formats-format.md).
- Where a standard lives: the placement ladder in `ki-authoring`.
- What any one standard says.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Standard** | A document holding rules themselves, in a skill's `references/`, which changes land into. **Standard:** this one, [1](#1-introduction) |
| **In force** | The status of a standard whose rules apply. **Standard:** this one, [4.1](#41-front-matter) |
| **Reference part** | The optional last section of a standard, headed `5. Reference`, holding precise machine detail: schemas, field lists, hashes, vectors and examples. **Standard:** this one, [4.2](#42-shape) |
| **Landing** | Carrying an agreed change's content into the standards it outputs. **Standard:** [change format](standard-formats-change.md) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Front matter

```yaml
---
ki-document-type: standard@2026-11-09T21:36:32Z
ki-revised: 2026-11-09T21:36:32Z
ki-status: <draft or in force>
---
```

- **`ki-status`** is `draft` while the standard stands ahead of the change that sets it, and `in force` once that change lands.
- **There are no inputs or outputs:** a standard is an input others are written against, and its history is in Git.

[Back to contents](#contents)

### 4.2 Shape

1. **Sections:** 1 Introduction, 2 Scope (2.1 In scope, 2.2 Out of scope), 3 Terms and definitions, 4 Rules.
2. **The Introduction** says what the standard governs and links to its skill's sources file, which records what its rules rest on.
3. **Terms and definitions** is a two-column table of concepts, each definition ending with a **Standard:** line naming the standard that defines it.
4. **Rules** holds the rules, in subsections by topic.
5. **Reference** is an optional fifth section, the **reference part**, and the one place for precise machine detail. Its heading is exactly `## 5. Reference`, its subsections `### 5.1`, `### 5.2` and so on, each named for what it holds, and nothing follows it. A standard with no such detail has no fifth section. The rules in section 4 cite it by number, as "the field list in 5.1", and give the reason a reader needs before the detail itself.
6. **No change parts:** no Steps, Changes, Open or Deltas call-outs; those belong to the change that alters the standard.
7. **Written for people:** sections 1 to 4 are plain prose a capable reader can follow, as [4.6](#46-written-for-people) sets out.

[Back to contents](#contents)

### 4.3 Naming

A standard uses the prefix pattern, `standard-<name>.md`.

[Back to contents](#contents)

### 4.4 How a change lands

When a change lands, its Introduction, Scope, Terms and Outline carry into the standard's Introduction, Scope, Terms and Rules. The standard's `ki-revised` moves up, and the change document is deleted once its work has landed; the standard carries the result, and Git history is the only trace of the decisions behind it. Nothing from the change's Open section is written into the standard, which stands complete within its scope.

[Back to contents](#contents)

### 4.5 Validation

Beyond the format format's checks, a validator checks:

1. **Status:** `ki-status` is `draft` or `in force`.
2. **Sections:** the four sections are present, in order, then the optional Reference, and none of a change's parts.
3. **Sources:** the Introduction links to the skill's sources file.
4. **Detail in its place:** sections 1 to 4 carry no long field list, no schema or example block of fifteen lines or more, and no hash-like token of 32 or more hexadecimal characters; each belongs in the reference part. `ki-authoring`'s rubric checks this as FMT-reference, mechanically, as a warning only for now, since many standards have yet to be reshaped; a warning is cleared by moving the detail into section 5 or by shortening it, never by hiding it.
5. **Plain prose:** the reading test in [4.6](#46-written-for-people), applied by judgement as FMT-plain.

[Back to contents](#contents)

### 4.6 Written for people

A standard is read by the owner and by other capable people, as well as by agents, and it is written first for the people. It is not simplified: every rule stays exact. It is written so that a reader who knows the field but not this system can follow the model and the reasons from the main text alone.

1. **The main text explains.** Sections 1 to 4 say what the model is, what each rule requires and why, in sentences and short lists a person reads once. A rule that exists for a reason gives the reason.
2. **Machine detail goes to the reference part.** Schemas, field-by-field lists, hash and identifier formats, test vectors, long examples and similar precise detail that a tool needs and a person only looks up sit in section 5, [Reference](#42-shape). The main text names the detail and points to it; it does not repeat it.
3. **A short example may stay in the main text** where it makes a rule clearer, up to the limits in [4.5](#45-validation).
4. **The reading test.** Read sections 1 to 4 as a capable person new to the system. Can you say, in your own words, what the model is and why each rule is there, without opening section 5? If not, the prose needs work, not the detail.
5. **Warn first.** FMT-reference warns and never fails, and FMT-plain is a judgement item, so that a new rule across every standard does not fail most of them on the day it lands; each standard is brought into line when its readability pass reaches it. The warning is to become a failure only by a later change to this standard.

[Back to contents](#contents)
