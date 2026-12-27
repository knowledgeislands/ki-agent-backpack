---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — agent-host housekeeping: the shared rules and each runtime reference

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-env-housekeeping --write`.

Line-by-line criteria for auditing ki-env-housekeeping. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)
- [HOUSE — Shared housekeeping](#house--shared-housekeeping)
- [SELECT — Native-memory selection](#select--native-memory-selection)
- [RUNTIME — Server-runtime boundary](#runtime--server-runtime-boundary)
- [IDX — Index/file agreement](#idx--indexfile-agreement)
- [FM — Frontmatter](#fm--frontmatter)
- [LINK — Explicitly not checked](#link--explicitly-not-checked)
- [DOC — Content doctrine](#doc--content-doctrine)
- [STATE — ChatGPT and Codex session housekeeping safety](#state--chatgpt-and-codex-session-housekeeping-safety)
- [MEMORY — `chatgpt-codex` local-memory policy](#memory--chatgpt-codex-local-memory-policy)

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic

## HOUSE — Shared housekeeping

→ [standard](standard-housekeeping.md)

Native memory is an explicit policy, durable learning goes into reviewed guidance, session sources stay read-only, and evidence and authority are bounded.

- **HOUSE-1 [J] — native memory is an explicit policy** — A repository whose runtimes have a runtime reference here sets `auto_memory` to disabled, transition or enabled; transition is closed once its notes are routed, and enabled has the owner's express approval and a project-scoped opt-in. (standard-housekeeping.md#41-native-memory-policy)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Is the native-memory policy explicit, any transition being closed, and any enabled memory approved and opted in?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **HOUSE-2 [J] — durable learning goes into reviewed guidance** — Durable learning goes to the home `ki-authoring`'s placement ladder gives it, never to native memory, and no repair creates or deletes a memory. (standard-housekeeping.md#42-durable-learning)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Has durable learning been routed into reviewed guidance rather than kept in native memory?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **HOUSE-3 [J] — session sources stay read-only** — Housekeeping keeps only a content-minimised inventory of sessions; reading a session's knowledge is left to acquisition, and discovery or checkpoint evidence grants no capture, harvest or retirement authority. (standard-housekeeping.md#43-session-sources)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Did housekeeping keep to a content-minimised inventory, leaving capture and retirement to their own authority?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **HOUSE-4 [J] — evidence and authority are bounded** — State is read only from the exact selected location, missing evidence is reported as unavailable, managed settings are never changed as a repair, and each deletion has separate, explicit authority. (standard-housekeeping.md#44-bounded-evidence-and-authority)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Was evidence read only from its selected location, and did every deletion have its own explicit authority?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.

## SELECT — Native-memory selection

→ [standard](standard-runtime-claude-memory.md)

Evidence that bounds the local native-memory inspection.

- **SELECT-1 [M] — Auto-memory state and project scope established** — An explicit KI lifecycle declaration is required; omission fails even when no memory directory exists. Disabled KI policy skips memory index and file checks. Effective `claude-code` auto-memory must also be disabled unless transition is declared; enabled policy requires a project-scoped `claude-code` opt-in. Malformed or unsupported settings fail closed. (standard-runtime-claude-memory.md)
  - _Remediation:_ diagnostic — Reconcile the KI lifecycle declaration with effective `claude-code` settings and environment overrides, then rerun audit.
- **SELECT-2 [M] — Selected auto-memory directory and transition reconciled** — An existing selected memory directory warns unless KI policy explicitly enables auto-memory. Transition always warns, even without a directory. Review whether to opt in or reconcile existing learning before closing transition; the audit never creates, moves, or deletes memory files. (standard-runtime-claude-memory.md)
  - _Remediation:_ diagnostic — Review whether a project-scoped opt-in is intended; otherwise reconcile existing memory through repository or KB intake and retain files until approved.

## RUNTIME — Server-runtime boundary

→ [standard](standard-runtime-claude.md)

Unavailable server state remains explicit in the local audit.

- **RUNTIME-1 [M] — Server execution evidence is distinct** — This bounded local audit does not infer server registration, access exposure, or an executed server audit from a source payload or inventory declaration. Those runtime facts remain unavailable unless separately presented. (standard-runtime-claude.md)
  - _Remediation:_ diagnostic — Obtain and report server registration, access exposure, and executed-audit evidence separately; do not treat source presence as runtime evidence.

## IDX — Index/file agreement

→ [standard](standard-runtime-claude-memory.md)

Memory index and file agreement.

- **IDX-1 [M] — Memory index exists** — `MEMORY.md` exists in each discovered physical memory directory. Missing is a FAIL because a non-empty memory directory without an index is unusable. (standard-runtime-claude-memory.md)
  - _Remediation:_ diagnostic — Add the required memory index, then rerun the audit.
- **IDX-2 [M] — Index entries resolve** — Every `MEMORY.md` entry in the `- [Title](file.md) — hook` shape resolves to a physical file in the same memory directory. A dangling entry is a FAIL. (standard-runtime-claude-memory.md)
  - _Remediation:_ diagnostic — Correct the dangling index entry, then rerun the audit.
- **IDX-3 [M] — Memory files are indexed** — Every `memory/*.md` file other than `MEMORY.md` appears in the index. An unindexed file is a WARN because it is invisible to future recall. (standard-runtime-claude-memory.md)
  - _Remediation:_ automatic
- **IDX-4 [M-heuristic] — Index size is measured** — The audit reports the observed aggregate UTF-8 size of `MEMORY.md`. This is evidence only: the rubric does not infer an effective native loading limit from individual line length or a local file size. (standard-runtime-claude-memory.md)
  - _Remediation:_ diagnostic — Use current native runtime evidence before selecting a size policy.
- **IDX-5 [M] — Headroom block markers** — A Headroom auto-generated block, if present, has both `<!-- headroom:learn:start -->` and `<!-- headroom:learn:end -->` markers in order and a valid `YYYY-MM-DD` generation date. A malformed block is a WARN. (standard-runtime-claude-memory.md)
  - _Remediation:_ diagnostic — Correct the memory index entry, then rerun the audit.
- **IDX-6 [M-heuristic] — Headroom learned entries are local** — Entries inside a `headroom:learn` block are not rooted in another repository. A foreign absolute `knowledgeislands/<repo>` path in the selected repository memory is stale cross-repo capture and a WARN. Repair the Headroom database source through the explicit list/show/delete procedure in the standard before clearing rendered output; relative sibling references remain valid. (standard-runtime-claude-memory.md)
  - _Remediation:_ diagnostic — Correct the index ordering, then rerun the audit.

## FM — Frontmatter

→ [standard](standard-runtime-claude-memory.md)

Memory frontmatter requirements.

- **FM-1 [M] — Frontmatter is present** — A `---`-delimited frontmatter block is present at the top of every `memory/*.md` file. Missing is a FAIL. (standard-runtime-claude-memory.md)
  - _Remediation:_ diagnostic — Add valid frontmatter, then rerun the audit.
- **FM-2 [M] — Frontmatter name matches filename** — The `name` field is present and matches the kebab-case filename without its `.md` suffix. Mismatch is a FAIL. (standard-runtime-claude-memory.md)
  - _Remediation:_ automatic
- **FM-3 [M] — Frontmatter description is present** — The `description` field is present and non-empty. Missing is a FAIL. (standard-runtime-claude-memory.md)
  - _Remediation:_ diagnostic — Add a non-empty description, then rerun the audit.
- **FM-4 [M] — Frontmatter type is valid** — `metadata.type` is present and is exactly one of `user`, `feedback`, `project`, or `reference`. Missing or invalid is a FAIL. (standard-runtime-claude-memory.md)
  - _Remediation:_ diagnostic — Correct the metadata type, then rerun the audit.
- **FM-5 [M] — Frontmatter names are unique** — No two files share the same `name:` slug. A duplicate is a FAIL. (standard-runtime-claude-memory.md)
  - _Remediation:_ diagnostic — Resolve duplicate memory names, then rerun the audit.

## LINK — Explicitly not checked

→ [standard](standard-runtime-claude-memory.md)

Informational link treatment.

- **LINK-1 [M-heuristic] — Unresolved wikilinks are informational** — `[[wikilink]]` cross-references that do not resolve to another file’s `name:` slug are counted and reported as INFO only because the memory doctrine permits intentional forward references. (standard-runtime-claude-memory.md)
  - _Remediation:_ diagnostic — Review the unresolved link and correct it when it is not an intentional forward reference.

## DOC — Content doctrine

→ [standard](standard-runtime-claude-memory.md)

Judgment-applied memory content doctrine.

- **DOC-1 [J] — Content doctrine** — `feedback` and `project` memories carry the rule/fact, then a **Why:** line and a **How to apply:** line — not just a bare assertion. (standard-runtime-claude-memory.md)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Do feedback and project memories carry their rule or fact, Why, and How to apply?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **DOC-2 [J] — Content doctrine** — `project` memories use absolute dates, not relative ones ("2026-03-05", not "Thursday"). (standard-runtime-claude-memory.md)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Do project memories use absolute rather than relative dates?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **DOC-3 [J] — Content doctrine** — No memory duplicates content that belongs in a `CLAUDE.md` (codebase conventions, file layout, architecture, anything derivable from the repo or git history). Flag promotion candidates instead of leaving them to drift from the code. (standard-runtime-claude-memory.md)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Do memories avoid duplicating content that belongs in CLAUDE.md or is derivable from current repository evidence?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **DOC-4 [J] — Content doctrine** — `user`-type memories describe role/preferences/knowledge neutrally — no content that reads as a negative judgment of the user. (standard-runtime-claude-memory.md)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Do user memories describe role, preferences, and knowledge neutrally?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **DOC-5 [J] — Content doctrine** — No memory is stale — a `project` memory whose fact or decision has visibly been superseded by current repo state (check against `git log`/current files, not the memory’s own text). (standard-runtime-claude-memory.md)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Do project memories remain current against repository state and history?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **DOC-6 [J] — Semantic index ordering** — `MEMORY.md` entries are organized semantically by topic, not chronologically. (standard-runtime-claude-memory.md)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Are MEMORY.md entries organised semantically rather than chronologically?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.

## STATE — ChatGPT and Codex session housekeeping safety

→ [standard](standard-runtime-chatgpt.md)

Provider-specific inventory, provenance, and source-mutation boundaries.

- **STATE-1 [J] — discovery is physical and content-minimised** — Discovery accepts one configured physical store, enumerates only recognised non-symlinked record paths, and returns provenance without decoded conversation content. (standard-runtime-chatgpt.md#412-the-chatgpt-local-store)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the runtime evidence prove path containment, opaque handling, and content-minimised discovery?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **STATE-2 [J] — source mutation is unavailable during acquisition** — The provider exposes only discover, list, read, and checkpoint; KI staging and any later archive/delete decision remain separate. (standard-runtime-chatgpt.md#412-the-chatgpt-local-store)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the provider preserve its no-decrypt, no-write, no-delete boundary?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **STATE-3 [J] — Codex inventory is exact and content-minimised** — Codex inventory matches one physical repository exactly, includes active and archived roots and complete descendants, and excludes transcript content. (standard-runtime-chatgpt.md#414-repository-identity, standard-runtime-chatgpt.md#415-inventory)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does the `chatgpt-codex` provider prove exact repository identity and complete, content-minimised inventory?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.
- **STATE-4 [J] — Codex deletion is explicitly reviewed and fail-closed** — Permanent deletion requires a reviewed artifact, exact selection, destructive confirmation, complete revalidation, and partial-execution reporting. (standard-runtime-chatgpt.md#416-deletion)
  - _Evidence scope:_ The target skill and the evidence named by this criterion.
  - _Review prompt:_ Does `chatgpt-codex` deletion preserve the reviewed selection and every pre-delete safety gate?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Record the review as conforming, a named Gap with its next action, or an explicit justified exclusion.

## MEMORY — `chatgpt-codex` local-memory policy

→ [standard](standard-runtime-chatgpt-memory.md)

Explicit repository policy, readable runtime configuration, and retained-memory reconciliation.

- **MEMORY-1 [M] — repository memory policy is explicit** — A repository supporting `chatgpt-codex` declares disabled, transition, or human-approved enabled memory. (standard-runtime-chatgpt-memory.md#412-repository-policy)
  - _Remediation:_ diagnostic — Inspect the selected `chatgpt-codex` memory store, then explicitly declare disabled or transition; enabled requires human approval.
- **MEMORY-2 [M] — readable `chatgpt-codex` settings agree with policy** — Readable `chatgpt-codex` configuration must not enable memory against KI policy; enabled requires project opt-in. (standard-runtime-chatgpt-memory.md#413-runtime-settings)
  - _Remediation:_ diagnostic — Review `chatgpt-codex` configuration precedence and session overrides; do not change managed user settings without review.
- **MEMORY-3 [M] — retained local memory is reconciled** — Transition always warns; memory files under disabled policy need reviewed knowledge routing. (standard-runtime-chatgpt-memory.md#414-reconciliation)
  - _Remediation:_ diagnostic — Preserve local files until useful learning is approved in repository guidance or KB notes.
