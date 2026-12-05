---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — portable work packages

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-work-package --write`.

Line-by-line criteria for auditing ki-work-package. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)
- [CONFIG — Capability declaration](#config--capability-declaration)
- [STRUCTURE — Work-package locations](#structure--work-package-locations)
- [RECORD — Work-package record](#record--work-package-record)
- [LIFECYCLE — Work-package lifecycle](#lifecycle--work-package-lifecycle)
- [FOLDER — Work-package closed list and tidy](#folder--work-package-closed-list-and-tidy)
- [BOUNDARY — Runtime-neutral reconstruction](#boundary--runtime-neutral-reconstruction)

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic

## CONFIG — Capability declaration

→ [standard](standard-work-package.md)

The repository opts into one portable contract without embedding runtime or retention policy.

- **CONFIG-1 [M] — the declaration has no private options** — The optional `ki-work-package` declaration is an empty capability marker. It carries no runtime, session, retention, or lifecycle options; repository policy and optional adapters remain separate owners. (standard-work-package.md#41-activation-and-ownership)
  - _Remediation:_ diagnostic — Remove unsupported declaration options, then rerun the audit.

## STRUCTURE — Work-package locations

→ [standard](standard-work-package.md)

One folder per piece of work, under its territory in `work/`, holds its package; earlier copies are listed; Git supplies history.

- **STRUCTURE-1 [M] — `work/` holds only territory folders of packages** — `work/` is a physical directory holding only territory folders, each named by the first segment of its packages' ids and holding only package folders, each a physical directory with its regular `_index.md`. Symlinks, loose files, empty folders, and timestamped, archived or alternate layouts are invalid; the one nesting is a sub-package. (standard-work-package.md#42-location-and-identity, standard-work-package.md#43-the-shape)
  - _Remediation:_ diagnostic — Move each stray entry to its owning package or delete it where it is temporary output, and remove empty folders. Fix only your own work's package; tell other work by a message.
- **STRUCTURE-2 [M + J] — earlier copies of packages are listed** — A retired working area, `+/_WORK/`, `+/_WORK_REVIEW/`, `+/_THREADS/` or `+/_CHECKPOINTS/`, left in a declaring repository holds earlier copies of packages. Each is listed for its owner, who moves any live package to `work/<territory>/<id>/` in the Cairn store; the listing is never permission to delete. (standard-work-package.md#410-the-tidy)
  - _Remediation:_ guarded — Move any live package to the store under the tidy, then remove the earlier copy on its owner's word, Git keeping its history.
  - _Evidence scope:_ Every retired working area the listing names, and the package in `work/` that replaces each copy.
  - _Review prompt:_ Is each listed copy already replaced by a package in the store, or still the only copy of live work?
  - _Outcomes:_ replaced, remove on the owner's word; move to the store first; escalate to owner
  - _Conforming guidance:_ Remove an earlier copy only on its owner's word, and never before its live work is in the store.

## RECORD — Work-package record

→ [standard](standard-work-package.md)

Closed metadata and document shape make one work package portable and deterministically readable.

- **RECORD-1 [M-heuristic + J] — package identity is chosen and consistent** — Each package folder is named by the work's dotted id, lower-case kebab segments joined by `.` with no mechanically recognisable opaque runtime-session identifier, and stands in the territory folder of the id's first segment; a node beneath an apex is `<territory>.<slug>`, an id still naming its kind, `sop`, `prj` or `reg`, warned on under the role migration file; a sub-package's id is `<parent id>+<slug>`, its folder named by the slug, the earlier `<parent id>.<slug>` warned on under the role migration file. The folder, the `id` field of `_index.md` and its H1 agree. (standard-work-package.md#42-location-and-identity, standard-work-package.md#47-sub-packages)
  - _Remediation:_ guarded — Correct package identity only through an explicit rename the work's owner selects.
  - _Evidence scope:_ Every package and sub-package folder, its id field and its H1.
  - _Review prompt:_ Is each id a stable chosen lookup key rather than a vendor or runtime identifier?
  - _Outcomes:_ conforming; explicit rename required; escalate to user
  - _Conforming guidance:_ Keep the work id as the lookup key; do not derive or replace it from runtime metadata.
- **RECORD-2 [M + J] — the entry file uses the closed schema** — A package's `_index.md` declares id, level, description, worker, supervisor and `repositories`, a list that may be empty of repositories, each named `<territory folder>/<repository>`; project at project level and only there; level root on the root, `cairn.apex`, alone; no parent on the root or on a territory's apex, `<territory>.apex`, which stand apart, and a parent on every other package, a node of the same territory, with no parent chain looping, the tree beneath a node being its register; on a sub-package, parent naming its parent package and its parent's level, or level regular beneath the root or an apex; its role, one role from the role standard's catalogue, its absence and the old words assistant, keeper and steward warned on under the role migration file; and at most the optional label, created-at, territory-mode, which RECORD-4 reads, and `records`, a list of full record ids, as `KI-HARNESS-GOV-152`, each a record the package was pulled from, and each standing on its roadmap, in progress or awaiting review, with `work/<package id>` as its assignee, warned on where it does not; the record is read through the local ki registry, by the repository code its id begins with, and nothing is said of a record whose repository the registry cannot reach. Beside them stand the state fields: state and since; target in handoff and only there; no retired hold field (a package still carrying `on-hold` or `hold` is warned); at most the optional blocking, received, beat, mark and method-read, each of its stated type, method-read a short backpack revision string or null; raised, on a guardian's package and only there, a non-empty list of entries each holding only a query's tag and its UTC since, absent when nothing is raised; the thread capability fields, listening-enabled and syncing-enabled booleans, listening-status and syncing-status on or off, each status required while its capability is enabled, optional otherwise and on only while it is enabled, as ki-coordination sets them, and syncing-enabled true only where listening-enabled is true; and the optional `workers`, a list of live seats, each its binding: a mapping of `role`, one catalogue role, and `tier`, that role's catalogue tier, and at most `id`, the holding actor's typed id `actor:<id>`, an actor with no name taking its seat's id, `<package>@<role>`, and the earlier `<work id>+<role>` warned on, `since`, a UTC timestamp, and `status`, active, idle or vacant, a vacant seat carrying no id or since and at most `carried_by`, its carrier's typed id `actor:<id>`, an actor the store's roster, `roster/actors/<id>/`, knows where the audit runs in the store, warned on where it is not that form or stands on a seat that is not vacant, and never counted as a seat, an actor's id standing in one seat across the store's packages, a second warned on, checked against the catalogue table read at audit time, its presence left to the roster, and an entry's focus, uri, designation, listening, name or actor and the old tiers enablers and doers warned on under the role migration file, as is a leftover covers or theme. Nothing else stands in the front matter, and every field named here takes the `ki-` prefix and is kebab case after it, as `ki-id`, `ki-state` and `ki-method-read`, the keys inside a `workers` entry, a hold or a raised entry keeping their names, as only top-level fields are read; a field written in an old form, without the prefix or in snake case after it, as `ki-created_at`, is read as its `ki-` kebab name and warned on until packages are swept. Its body is the id H1, then Goals, Scope, an optional one-line Values, Now, Held and Changes, each saying something, if only None; a Scope naming no Signposts is warned on. (standard-work-package.md#44-the-entry-file, standard-work-package.md#45-the-state, standard-work-package.md#47-sub-packages)
  - _Remediation:_ guarded — Correct the entry file only through an explicit update by the package's keyholder.
  - _Evidence scope:_ Every package's and sub-package's entry file: its front matter, headings and sections.
  - _Review prompt:_ Can the schema correction be made without inventing or discarding user-owned work state?
  - _Outcomes:_ conforming; explicit update required; escalate to user
  - _Conforming guidance:_ Ask the user to update uncertain authored content; the checker must not infer missing work state.
- **RECORD-3 [J] — a record is pulled through its four moves** — A roadmap record enters a package only by the pull: the keeper asks the owner in Ready's decision shape, with the record's link, the package, the acceptance, any concern and the territory's in-hand count against three; on a yes seeds the package's first change document from the record's Pull section, field by field, citing the record in `ki-inputs` and naming it in `ki-records`; marks the record with the Pull move; and returns work the owner no longer wants pulled by cancelling its change, its open questions withdrawn with it, never setting it aside. A Project takes no pull of its own; only its records are pulled. (standard-work-package.md#the-pull, standard-work-package.md#no-setting-aside)
  - _Evidence scope:_ Every package's `ki-records`, the change document each record seeded, and each record the package returned to its roadmap.
  - _Review prompt:_ Was each record the package holds pulled on the owner's yes, its first change document seeded field by field from the record's Pull section and citing it in `ki-inputs`, and was any work no longer wanted closed as a cancelled change with its questions withdrawn, rather than set aside?
  - _Outcomes:_ conforming; pulled without the owner; change document not seeded from the record; returned work lost
  - _Conforming guidance:_ Put an unasked pull to the owner now; reseed a change document that does not trace to its record's Pull section; close work the owner no longer wants pulled as a cancelled change, its open questions withdrawn with it. Never edit the record to match the package: nothing keeps the two in step once it is pulled.
- **RECORD-4 [M] — a territory mode marks only an apex** — A territory whose apex package takes only ways-of-working rollouts, its own work and questions on its roadmap items, records it in the apex's `_index.md` as `ki-territory-mode: rollout-only`, and a territory moving its own work leaves the field absent. The field stands only on a territory's apex, `<territory>.apex`, never on the root, a node beneath it or a sub-package. A value other than `rollout-only`, or the field on any other package, is warned, never failed, so the rollouts and escalations read from the files stay true. (standard-work-package.md#44-the-entry-file, ../../ki-coordination/references/standard-territory.md#rollout-only)
  - _Remediation:_ diagnostic — The apex's keyholder corrects the field on the owner's word: write `rollout-only`, move it to the territory's apex or remove it from another package.

## LIFECYCLE — Work-package lifecycle

→ [standard](standard-work-package.md)

Update, resume, and removal preserve one package per piece of work without inventing lifecycle state.

- **LIFECYCLE-1 [M + J] — timestamps agree** — A package's created-at is no later than its since. Removal deletes the package rather than creating a retired state. (standard-work-package.md#45-the-state, standard-work-package.md#415-removal-lifecycle)
  - _Remediation:_ guarded — Correct lifecycle metadata only through an explicit UPDATE request; use REMOVE to delete a package.
  - _Evidence scope:_ Every package's state and timestamps.
  - _Review prompt:_ Does the proposed lifecycle correction preserve explicit user authority and the one-package-per-work rule?
  - _Outcomes:_ conforming; explicit update required; explicit removal required
  - _Conforming guidance:_ Do not change state or timestamps until the user supplies UPDATE direction; REMOVE deletes the package.
- **LIFECYCLE-2 [J] — package content is current and durable facts are promoted** — The entry file's definition is stable, its description routing clearly against its neighbours, and its state is current and agrees with the work's last move, with no moves list. Decisions are applied to their change document's outline or Steps, never logged, and the results of landed changes, accepted work state and reusable knowledge already live with their canonical owners; nothing is set aside, every change being open, done or cancelled, every question staying in its change's Open section until answered, withdrawn or cancelled with its change, and no package, change or question parked or put on hold to take it out of view; removal follows the closing mark or explicit direction and does not manufacture completion. (standard-work-package.md#44-the-entry-file, standard-work-package.md#46-change-documents, standard-work-package.md#no-setting-aside, standard-work-package.md#415-removal-lifecycle)
  - _Evidence scope:_ Every package, its change documents, its named durable owners, and removal authority.
  - _Review prompt:_ Is each package current and concise, its description routing clearly and its state agreeing with its last move, with the results of landed changes carried by their canonical owners, every change open, done or cancelled with no question taken out of Open unanswered and nothing parked or set aside, and any removal grounded in the closing mark or explicit user direction rather than inferred completion?
  - _Outcomes:_ conforming; explicit update required; promote durable fact
  - _Conforming guidance:_ Promote facts through their owning lifecycle and update or remove a package only with explicit authority.
- **LIFECYCLE-3 [M-heuristic + J] — the state stays short and carries no history** — A description runs to at most 500 characters, and Now to at most five lines, and Now and Held carry no bulk history: no dated log lines, runs of commit identifiers or test counts, a single link being fine. These are warned, never failed. (standard-work-package.md#45-the-state)
  - _Remediation:_ guarded — Trim at the next update: link the detail and leave history to the Git log and the commit.
  - _Evidence scope:_ Every entry file the warning names.
  - _Review prompt:_ Is the flagged content needed in the state, or does it belong in a link, the commit or a durable home?
  - _Outcomes:_ conforming; trim at next update; escalate to user
  - _Conforming guidance:_ Trim only at the work's own next update; another session names the warning in a message.
- **LIFECYCLE-4 [J] — a change document carries no step that only waits to check later** — No change document carries a step that only waits to check on something later, such as confirming after a week that a change has held. Such a check is a follow-up roadmap record, or a record held `waiting-for` with a `review` date, so the change document can be deleted once the rest of its work has landed. (standard-work-package.md#no-follow-up-steps)
  - _Evidence scope:_ Every change document's Steps and outline.
  - _Review prompt:_ Does any step only wait to check on something later, rather than doing work, and so would keep the change document open after its work has landed?
  - _Outcomes:_ conforming; move to a roadmap record; escalate to user
  - _Conforming guidance:_ Name each such step; at the package's next update its keyholder replaces it with a follow-up roadmap record, or a record held until a review date, and removes it from the change document.

## FOLDER — Work-package closed list and tidy

→ [standard](standard-work-package.md)

Each package holds only its closed list and links all of its work, and what is due for close-out or a tidy is listed, so packages stay pruned without relying on memory.

- **FOLDER-1 [M] — every package holds only its closed list** — A package holds only its `_index.md`, its change documents `NN-<slug>.change.md`, at most one draft file `NN-<slug>.<word>.md` beside each change document, its number and slug that document's and its word one lower-case word other than `change`, `state`, `decisions`, `discussions`, `messages`, `brief`, `report`, `findings` or `feedback`, any stand-alone HTML page `<name>.html` that its `_index.md`, a change document or a draft file beside it links, for a view Markdown cannot serve such as an interactive or 3D one, any review image (PNG, SVG, JPEG, WebP or GIF) that such a Markdown page beside it links, or a folder named by a change document's slug holding only the review images it needs, while a decision is pending, each image above 1 MB warned on and one above 5 MB failed, and sub-packages of the same shape, each a folder named by a lower-case kebab slug holding its own `_index.md` and one or more change documents. Any other file or folder fails: a draft file with no change document beside it, an HTML file no Markdown page beside it links, an image no Markdown page beside it links outside such a folder, a second draft of one change document, a draft whose word is barred, `state.md`, `decisions.md`, `discussions.md`, `messages.md`, focus folders, run reports, briefs, findings, feedback, scripts, screenshots other than review images, scratch folders and tool output. (standard-work-package.md#43-the-shape, standard-work-package.md#46-change-documents, standard-work-package.md#html-page, standard-work-package.md#review-images, standard-work-package.md#47-sub-packages)
  - _Remediation:_ diagnostic — Under the tidy, fold the state into `_index.md`, apply live decisions to the change document they belong to and move open points into its Open section, and delete what has a durable home or is temporary output, which belongs in the run's temporary directory. Fix only your own work's package; tell other work by a message.
- **FOLDER-4 [M] — no finished work's package is left standing** — Finished work keeps its package with `state: finished` only until its close-out; no coordinator reads a Finished work's package, so every package whose state is `finished` is due for close-out, whatever its mark. (standard-work-package.md#410-the-tidy, standard-work-package.md#415-removal-lifecycle)
  - _Remediation:_ diagnostic — The finishing coordinator deletes the package at the mark that closes it; where the package outlives the finishing thread, territory work closes it at an owner-authorised mark whose report names it: once every close-out check holds, it deletes the package in one commit, Git keeping it, and otherwise deletes nothing and puts one open point to the owner in a change document of its own.
- **FOLDER-8 [M] — every change document and sub-package is linked from Changes** — A package's `_index.md` Changes section links every change document and every sub-package the package holds, so that an agent pointed at the entry file reaches all of its work. (standard-work-package.md#44-the-entry-file, standard-work-package.md#47-sub-packages)
  - _Remediation:_ diagnostic — Add one list item under `## Changes` for each unlinked change document or sub-package, saying in a line what it is and where it stands. Fix only your own work's package; tell other work by a message.
- **FOLDER-9 [M-heuristic] — change documents are kept short and hold no Decided section** — A change document carries the agreed change and its open points, not settled matter: it is flagged for a tidy when its prose runs past about 1,500 words, its front matter, fenced code blocks, HTML comments and link targets not counted, or when it holds a Decided section, a heading at any level that is or begins with Decided once any section number is set aside. Both are warned, never failed. A change document's draft file is not a change document, and is not read. (standard-work-package.md#46-change-documents, standard-work-package.md#410-the-tidy)
  - _Remediation:_ diagnostic — At the package's next tidy, apply each decided point to the outline or Steps and remove it from the document, and delete the document once its work has landed. Fix only your own work's package; tell other work by a message.
- **FOLDER-10 [M] — every Defer and Blocked clause is in its machine form and reaches what it waits on** — An open question or unticked step in a change document is do unless it carries a Defer clause, or a Blocked clause that counts it blocked, and carries one of them at most, ending its item once, in its machine form: `**Defer:** <holder> · until <YYYY-MM-DD>`, optionally with a UTC time, `<HH:MM> UTC`, after a space, or `**Defer:** <holder> · after [<change title> (<n>)](<relative path>.change.md)`, optionally with `step <k>` after a space; or `**Blocked:** <holder> · since <YYYY-MM-DD>`, optionally with a UTC time likewise, then ` · on ` and what blocks it, plain text holding no link or `[<change title> (<n>)](<relative path>.change.md)`, optionally with `step <k>` after a space; the holder in either `owner`, `run/<name>` or an actor's name. The item is read whole, its continuation lines included. A clause not in that form or not at its item's end, two on one item, a Defer and a Blocked clause together, a date that is no real calendar date or a time outside 00:00 to 23:59, or a link that is not a relative path or reaches no change document is warned, never failed, so the do, defer and blocked piles read from the files stay true. A clause inside inline code or a fenced block is an example, and is not read. (standard-work-package.md#defer-clause, standard-work-package.md#blocked-clause, standard-work-package.md#46-change-documents)
  - _Remediation:_ diagnostic — Rewrite the clause in its machine form at the end of its question or step, keep one of Defer and Blocked, or repoint its link at the change document it waits on; where that change document has gone, its work has landed, so remove the clause and the item is do again. Fix only your own work's package; tell other work by a message.
- **FOLDER-11 [M] — a change is only ever open, done or cancelled** — Nothing is set aside, set by the owner on 5 December 2026 (SETASIDE-NONE a): a change document's `ki-status` is open (`draft`, `review`, `agreed` or `rolling out`), `done` or `cancelled`, so `on hold` and any other value fails, and `replaced`, the retired spelling of `cancelled`, is warned on. A change removed from its package fails where the store's Git history shows its last `ki-status` was open, or anything but `done`, `cancelled` or `replaced`, unless it was moved or renamed rather than removed: Git saw it renamed, a change of the same title stands anywhere in the work tree, open or closed, or was added by the removing commit, or a change of the same slug, its number aside, stands in the same territory or was added by that commit. The rule took effect on 5 December 2026: a change removed open before that date gives no finding at all, its history staying in Git and not restored unless it held live work (SETASIDE-OLD a), and one removed on or after it fails. A removal whose last version carried no `ki-status`, an older document, is not read, and nothing is read as removed where the history cannot be read. A change is closed, never removed open. (standard-work-package.md#no-setting-aside, standard-work-package.md#46-change-documents)
  - _Remediation:_ diagnostic — Close the change in place: `ki-status: done` where its work landed, or `cancelled` with a closing note naming what replaced it, its open questions withdrawn with it; bring a removed open change back from Git first, or keep it open. Write `cancelled` for `replaced`. Fix only your own work's package; tell other work by a message.
- **FOLDER-12 [M] — no question is parked or set aside** — A question stays in its change document's Open section until it is answered, withdrawn, or cancelled along with its change (SETASIDE-NONE a). A question in the Open section marked parked or set aside, or a question moved to a Parked or Set-aside section, fails. (standard-work-package.md#no-setting-aside, standard-work-package.md#46-change-documents)
  - _Remediation:_ diagnostic — Put the question back in the change document's Open section as an open question, with a Defer or Blocked clause if it waits, or withdraw it with a note, or cancel it with its change. Fix only your own work's package; tell other work by a message.
- **FOLDER-13 [M + J] — no open change waits on a date** — No change in a package waits on a date, set by the owner on 5 December 2026 (DATED-WAITS a). Work that can only move on a later date leaves the change as a dated roadmap checkpoint, which brings it back into play at that date, and the change then closes or carries only work that can move now. In an open change document's Steps or Open section, an unticked item that carries a `**Defer:** <holder> · until <YYYY-MM-DD>` clause, or a `Waits on:` note opening with a date, written as ISO or out in words, is warned on, so packages written before the rule can move. A ticked step, a closed change, a Defer clause that waits `after` a change document and a Blocked clause are not read, and a clause inside inline code or a fenced block is an example. Judgment reads the rest: work that waits on a date in other words. (standard-work-package.md#dated-waits, standard-work-package.md#defer-clause, standard-work-package.md#no-setting-aside)
  - _Remediation:_ diagnostic — Write the dated work as a dated roadmap checkpoint, a held roadmap record whose review is its date, under `ki-work-roadmap`'s dated roadmap checkpoint, and remove the item and its clause from the change; then close the change, or keep in it only work that can move now. Fix only your own work's package; tell other work by a message.
  - _Evidence scope:_ Each open change document's Steps and Open section in the packages the audit names.
  - _Review prompt:_ Does any unticked step or open question wait on a date or a time, however it is worded, so that it cannot move before then?
  - _Outcomes:_ moves now, nothing waits on a date; becomes a dated roadmap checkpoint; escalate to owner
  - _Conforming guidance:_ Write work that can only move later as a dated roadmap checkpoint and take it out of the change; leave the change closed or carrying only work that can move now.

## BOUNDARY — Runtime-neutral reconstruction

→ [standard](standard-work-package.md)

Portable package content never depends on a transcript, vendor session, or private runtime state.

- **BOUNDARY-1 [M-heuristic + J] — a work package contains current state only** — A package's `_index.md` and its change documents have no vendor-session field, conversation locator, role-by-role transcript, or mechanically recognisable claim that a fresh agent can reopen the originating session; they hold the work's definition and current state, not session continuity. A finding in `_index.md` fails; one in a change document warns, since the heuristic also matches prose about sessions. A locator is an address on a vendor's chat host, not a repository path or note title that names a session. (standard-work-package.md#416-prohibited-payloads-and-claims)
  - _Remediation:_ guarded — Remove session-continuity material only through an explicit user-authorised update of the entry file or change document.
  - _Evidence scope:_ Every package and sub-package, its entry file and its change documents.
  - _Review prompt:_ Would this package let an agent with no transcript or vendor-session access pick the work up, without implying that the originating conversation can be reopened?
  - _Outcomes:_ conforming; explicit update required; escalate to user
  - _Conforming guidance:_ Do not edit package content without explicit authority; ask the user when its content or ownership is uncertain.
