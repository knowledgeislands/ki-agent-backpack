---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — Knowledge Islands knowledge bases

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-repo-kb --write`.

Line-by-line criteria for auditing ki-repo-kb. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)
- [ZONE — zone layout](#zone--zone-layout)
- [CONFIG — KB configuration](#config--kb-configuration)
- [ADMIN — Admin zone](#admin--admin-zone)
- [ROUTE — routing and placement](#route--routing-and-placement)
- [NOTE — note conventions](#note--note-conventions)
- [MEM — memory cascade](#mem--memory-cascade)
- [LINK — base linking](#link--base-linking)
- [GATE — commit gate](#gate--commit-gate)
- [ENACT — Enactment gate](#enact--enactment-gate)
- [ACT — knowledge-base activities](#act--knowledge-base-activities)
- [LA — artifact structure](#la--artifact-structure)
- [LA-F — artifact frontmatter](#la-f--artifact-frontmatter)
- [PRINCIPAL — principal governance](#principal--principal-governance)

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic

## ZONE — zone layout

→ [standard](standard-knowledge-base.md)

Required zones, indexes, working areas, output placement, retained digest scaffold, graph folders, and digest names.

- **ZONE-1 [M] — required zone layout and top-level folders** — admin/, journal/, pillars/ and resources/, lowercase and at the top level, never inside a wrapper folder, resolve through any declared zone alias to readable directories, including directory symlinks; a zone still under its old capitalised name, as `Calendar/` for `journal/`, is read where it stands and warns, the one-time migration renaming it. Beside them the top level holds only +/, -/, docs/ and a graph folder, any folder carrying `_graph.md` whatever its name, and the root files: README.md, AGENTS.md, CLAUDE.md, ROADMAP.md, LICENSE, any hidden file, and an engineering toolchain only where the base declares ki-engineering. A graph is accepted wherever it sits, and a `knowledge/` or `graph/` folder without `_graph.md` is a plain folder and warns; docs/ holds only design/, diagrams/, guides/, ideas/, specs/ and roadmap/, with its _index.md, and ideas/ warns in a repository whose `.ki.toml` names another repository as its Capital, since ideas belong in the Capital of the territory. A Streams/ folder is the old position and warns, the one-time migration moving its contents to docs/roadmap/; any other folder or file at the top level or in docs/ warns, as does a folder wrapping a zone. Hidden files and folders and an untracked or ignored folder are passed over. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Correct the required zone layout; move an unknown top-level folder or file into a zone, docs/ or a working area, and an unknown docs/ folder into a zone, through the base owner. Leave Streams/ and the old capitalised zone names to the one-time migration.
- **ZONE-2 [M] — folder pages** — Each present zone opens on its `_index.md` folder page; a same-name `<Folder>.md` folder note anywhere in the zones is the old form and warns. CONFORM creates a missing zone page, never beside its old same-name note. (standard-knowledge-base.md)
  - _Remediation:_ automatic
- **ZONE-3 [M] — root memory index** — The resolved admin zone carries MEMORY.md. (standard-knowledge-base.md)
  - _Remediation:_ automatic
- **ZONE-4 [M] — working areas are not zones** — +/ and -/ are reported as working areas only and keep their README pages rather than folder pages. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Correct the required zone layout or placement, then rerun the audit.
- **ZONE-5 [M] — produced outputs use the outbound working area** — Notes with ki-note-type session-digest reside under the resolved -/ working area; in a declared shared store a misplaced digest warns, counted apart. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Correct the required zone layout or placement, then rerun the audit.
- **ZONE-6 [M] — session-digest scaffold is canonical** — A declared ki-repo-kb capability retains the exact -/_digests/README.md scaffold after digest records are removed. (standard-knowledge-base.md)
  - _Remediation:_ automatic
- **ZONE-7 [M] — a folder with _graph.md is a graph** — A folder carrying `_graph.md` beside its `_index.md`, at any depth, at the repository root and under any name, is a knowledge graph: its `_graph.md` is a root definition of card type graph, and its cards are checked against ki-knowledge-graph’s rules, the card-level note and link checks reading nothing inside it; a root graph keeps the zone checks, ZONE-1 to ZONE-6, whose subject is where things live, and leaves the working areas and docs/ plain. A folder without `_graph.md` is plain Markdown, checked as such. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Correct the required zone layout or placement, then rerun the audit.
- **ZONE-8 [J] — a graph is judged as a graph and plain Markdown as plain** — The cards of a folder carrying `_graph.md` follow ki-knowledge-graph’s rules; a folder without it is held to no graph rule, such as card ids or typed links, and is never required to gain structure. (standard-knowledge-base.md)
  - _Evidence scope:_ Each folder carrying `_graph.md`, and the plain Markdown folders beside it.
  - _Review prompt:_ Is each folder with `_graph.md` checked under ki-knowledge-graph, and is no plain Markdown folder held to graph rules?
  - _Outcomes:_ conforming; graph review required; plain folder wrongly held to graph rules
  - _Conforming guidance:_ Run ki-knowledge-graph over each graph folder; leave a plain Markdown folder as it is, adding `_graph.md` only when its owner chooses to make it a graph.
- **ZONE-9 [M] — session digests are named by their timestamp and topic** — Each file in the session-digest folder, its README.md and hidden files aside, is named `<YYYYMMDDTHHMMSSZ>-<short-topic>.md`: an ISO 8601 basic UTC timestamp keeping its `T` and `Z`, then the topic in lowercase kebab-case, as `20261216T121500Z-review-pack.md`. While names migrate, the old form `<YYYY-MM-DDTHHMMSSZ> <Short Topic>.md`, the topic in Title Case, also counts, and `ki-repo`’s FOLDER-2 fails on it; the window closes when FOLDER-2 passes in every territory. Each name is read in its exact case from the folder’s listing, and a name in neither form warns; conform renames nothing. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Name a new digest `<YYYYMMDDTHHMMSSZ>-<short-topic>.md`. Rename an old-form one with its territory’s migration, the timestamp losing its date hyphens and the topic becoming lowercase kebab-case, rewriting the links to it in the same commit; conform never renames.

## CONFIG — KB configuration

→ [standard](standard-knowledge-base.md)

Validate-down `[skills.ki-repo-kb]` configuration and zone aliases.

- **CONFIG-0 [M] — parseable KB configuration** — When present, .ki.toml parses before the KB table is evaluated. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Correct the TOML syntax before relying on KB configuration.
- **CONFIG-1 [M] — known configuration keys** — Only required_frontmatter, preflight, zones, templates, boolean strict_link_resolution, and the folded bindings activities_dir, backpack, artifacts_dir, sync_threshold_hours and process_note are recognised beneath [skills.ki-repo-kb]. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Correct the selected ki-repo-kb configuration evidence, then rerun the audit.
- **CONFIG-2 [M] — non-redundant zone aliases** — A zone alias does not restate its canonical folder name. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Correct the selected ki-repo-kb configuration evidence, then rerun the audit.
- **CONFIG-3 [M] — canonical zone alias keys** — Every [skills.ki-repo-kb.zones] key names a canonical zone or working area; a Streams key names the retired Streams/ zone and warns as an old form. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Correct the selected ki-repo-kb configuration evidence, then rerun the audit.
- **CONFIG-4 [M] — KB configuration boundary** — The checker validates only the ki-repo-kb table; shared ki-repo store_roles metadata selects mirror applicability without validating sibling tables. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Correct the selected ki-repo-kb configuration evidence, then rerun the audit.
- **CONFIG-5 [M] — declared preflight paths** — Literal preflight paths resolve under the base; globs remain runtime-resolved. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Correct the selected ki-repo-kb configuration evidence, then rerun the audit.
- **CONFIG-6 [M] — contained process note binding** — When process_note is declared, it resolves to a regular file beneath the base without symlink traversal. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Correct the selected ki-repo-kb configuration evidence, then rerun the audit.

## ADMIN — Admin zone

→ [standard](standard-knowledge-base.md)

Admin subdivisions, their lowercase fixed folders, the templates home and the governance baseline.

- **ADMIN-1 [M] — Admin subdivisions** — admin/ holds governance/, operations/ and templates/, lowercase, whether or not anything is in them yet; governance/ and operations/ each open on an `_index.md` folder page, a same-name note being the old form, and templates/ holds its templates. An absent governance/ or operations/ warns, since a base may not yet need it, an absent templates/ passes, and one spelt in the old capitals, as `Governance/`, the one-time migration renaming it. Any other folder directly in admin/ warns, since it moves into governance/ or operations/, or to a Pillar. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Add the required Admin evidence or correct its local structure, then rerun the audit.
- **ADMIN-2 [M] — governance charter** — An active admin/governance/ directory carries charter.md, or while names migrate its old name Charter.md, in exact case as read from the folder listing, so a case-insensitive file system agrees with Git; one standing under both names warns as ambiguous. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Add the required Admin evidence or correct its local structure, then rerun the audit.
- **ADMIN-3 [M] — governance conformance record** — An active admin/governance/ directory carries conformance.md, or while names migrate its old name Conformance.md, in exact case as read from the folder listing, so a case-insensitive file system agrees with Git; one standing under both names warns as ambiguous. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Add the required Admin evidence or correct its local structure, then rerun the audit.
- **ADMIN-4 [M] — the fixed Admin folders are lowercase** — The fixed folders directly beneath admin/governance/ and admin/operations/, `decisions/`, `conventions/` and `policies/`, and `processes/`, `activities/` and `live-artifacts/`, are lowercase, a space in an old name standing for the hyphen, as in `Live Artifacts/`; one spelt in the old capitals warns, the one-time migration renaming it. Any other folder beneath them is a subject folder, lowercase kebab-case too, and `ki-repo`’s FOLDER-1 fails it in Title Case; `MEMORY.md` stays as it is. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Add the required Admin evidence or correct its local structure, then rerun the audit.
- **ADMIN-5 [M] — every templates folder lives at admin/templates/** — Every folder named `templates`, in any case, a Pillar's own included, lives at admin/templates/; one anywhere else in the base warns, naming it, the one-time migration moving it. A folder whose name only contains the word, such as a governance note's `Note Templates/`, is a subject folder and is not read as one. The working areas, docs/, hidden folders and graph folders are not read. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Add the required Admin evidence or correct its local structure, then rerun the audit.

## ROUTE — routing and placement

→ [standard](standard-knowledge-base.md)

Judgment review of the knowledge-base routing test.

- **ROUTE-1 [J] — notes follow the routing test** — Notes are placed in the zone selected by their time-bound, settled-knowledge, or external-reference role; nothing in pillars/ moves under docs/. (standard-knowledge-base.md)
  - _Evidence scope:_ Sampled notes, their current zones, and the routing test.
  - _Review prompt:_ Does each sampled note sit in the zone selected by the routing test?
  - _Outcomes:_ conforming; move note; routing clarification
  - _Conforming guidance:_ Move a note only through the base owner’s routing decision; preserve staged records and established owners.

## NOTE — note conventions

→ [standard](standard-frontmatter.md)

Frontmatter mechanics and note-authoring judgment.

- **NOTE-1 [M + J] — declared required frontmatter** — When required_frontmatter is declared, each note with frontmatter carries those fields as declared; a field standing only in its old form, or a declaration naming an old form, warns; a typed document, whose ki-document-type names a format as <word>@<ref>, is set aside from the declared fields and follows its own format, and one still naming its format in the old-form type is not told to rename type to ki-note-type; otherwise field requirements remain a judgment call. (standard-frontmatter.md, standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Add the declared required frontmatter fields and declare them in their `ki-` kebab form, then rerun the audit; an old form is renamed by the one-time migration.
  - _Evidence scope:_ The base frontmatter convention and its host guidance.
  - _Review prompt:_ When no required_frontmatter list is declared, are the required keys appropriate to this base and its host guidance?
  - _Outcomes:_ conforming; convention revision; not applicable
  - _Conforming guidance:_ Set required keys through the base owner’s convention; do not infer them from a mechanical finding.
- **NOTE-1a [M] — well-formed frontmatter fences** — Every opening frontmatter fence closes; in a declared shared store it warns, counted apart. (standard-frontmatter.md)
  - _Remediation:_ diagnostic — Close the affected frontmatter fence, then rerun the audit.
- **NOTE-1b [M] — `ki-` kebab frontmatter fields** — Every top-level frontmatter field is `ki-` then kebab case, or a field an outside tool defines from the one tracked list; an unprefixed or prefix-then-snake field is an old form and warns. Nested keys keep their names. (standard-frontmatter.md)
  - _Remediation:_ diagnostic — Leave the old-form fields to the one-time migration, which renames them to their `ki-` kebab form; write new fields in that form.
- **NOTE-1c [M] — explicit note type metadata** — Every KB-owned note frontmatter declares ki-note-type and never the retired handoff classification; an old note_type or type field warns and is not read; a typed document, whose ki-document-type names a format as <word>@<ref>, or one still naming it in the old-form type, is not a note and follows its own format, which ki-authoring's format checks read; roadmap records and the Project registry under docs/roadmap/, a Capital's ideas under docs/ideas/, and checkpoint records, remain with their owning skills; a retired working-area folder's contents, left to its folder warning, and a declared shared store's notes are not read for it. (standard-frontmatter.md)
  - _Remediation:_ diagnostic — Declare ki-note-type for KB notes; an old note_type or type is renamed by the one-time migration. Reclassify or remove a retired handoff record through the base owner rather than relabelling it; preserve adapter and protocol metadata.
- **NOTE-2 [J] — note naming convention** — Journal notes are dated and other note names follow the base convention. (standard-knowledge-base.md)
  - _Evidence scope:_ Sampled notes and the base naming convention.
  - _Review prompt:_ Do note names follow the base-specific naming convention?
  - _Outcomes:_ conforming; rename note; convention revision
  - _Conforming guidance:_ Apply the base owner’s naming convention without inventing a new taxonomy.
- **NOTE-3 [J] — source and analysis distinction** — Facts are cited to a source path or reference, and analysis is labelled where the base distinguishes it. (standard-knowledge-base.md)
  - _Evidence scope:_ Sampled factual and analytical note content and the base convention.
  - _Review prompt:_ Are facts sourced and analysis labelled according to the base convention?
  - _Outcomes:_ conforming; note revision; convention revision
  - _Conforming guidance:_ Add evidence or labels according to the base convention; do not manufacture sources.
- **NOTE-4 [M + J] — substantive source mirrors** — Declared source mirrors name one aliased store file in ki-mirrors, an allowed ki-mirror-type, ki-mirror-sha256 checksum syntax and, unless indexed, some body content; an old-form mirror field warns and is not read; fidelity remains judgment. (standard-knowledge-base.md, standard-source-mirrors.md)
  - _Remediation:_ diagnostic — Have the base owner reconcile mirror provenance and durable extracts; never open a source store during this audit.
  - _Evidence scope:_ Sampled declared source mirrors and the base-owned enrichment record.
  - _Review prompt:_ Does each extract carry the durable facts a reader would otherwise open the binary for, without private detail of no enduring use? Are fidelity and checksum freshness verified only under base authority?
  - _Outcomes:_ conforming; mirror enrichment; not applicable
  - _Conforming guidance:_ A minimum word count is a pointer diagnostic, not evidence of source fidelity or authorisation.

## MEM — memory cascade

→ [standard](standard-knowledge-base.md)

Memory-index accuracy and its always-loaded anchor.

- **MEM-1 [J] — active-Pillar memory accuracy** — admin/MEMORY.md lists the Pillars actually active in the base. (standard-knowledge-base.md)
  - _Evidence scope:_ The memory index and active Pillars in the base.
  - _Review prompt:_ Does the memory index accurately list active Pillars?
  - _Outcomes:_ conforming; memory revision; not applicable
  - _Conforming guidance:_ Update the owned memory index from current base evidence; do not infer active status.
- **MEM-2 [M] — always-loaded memory cascade anchor** — Root CLAUDE.md or AGENTS.md anchors the memory cascade before substantive work. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Add or correct the root memory cascade anchor, then rerun the audit.

## LINK — base linking

→ [standard](standard-knowledge-base.md)

Mechanical internal-link resolution in exact case and judgment review of the standard GFM form.

- **LINK-1 [M + J] — Internal links resolve in exact case** — Ambiguous wikilinks fail; unresolved or wrong-case internal links warn unless strict_link_resolution is true; links in a declared shared store, and host wikilinks made ambiguous by a note there, only warn, counted apart; GFM is the standard and existing wikilinks are tolerated legacy syntax. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Repair missing or wrong-case destinations and qualify ambiguous wikilinks, then rerun the audit; supported link syntax alone is never a defect.
  - _Evidence scope:_ Sampled base notes and the prescribed linking convention.
  - _Review prompt:_ Do sampled notes use descriptive note-relative GFM links in angle brackets, with no freshly written wikilinks, while tolerated legacy wikilinks stay readable and a touched note keeps its meaning when it migrates?
  - _Outcomes:_ conforming; note revision; convention clarification
  - _Conforming guidance:_ Revise links to the established convention; do not change the convention from a sample alone.

## GATE — commit gate

→ [standard](standard-knowledge-base.md)

What a Knowledge Base commit gate runs.

- **GATE-1 [M] — check-only commit gate** — Where a committed `.githooks/pre-commit` exists, it runs only fast check-only staged lints: no `ki repo audit`, `ki repo conform`, `ki repo repair`, `--fix` or `--write`. The full `ki repo audit` runs in CI. `ki-repo` HOOK-1 owns whether the hook exists and HOOK-4 its canonical text. (standard-knowledge-base.md)
  - _Remediation:_ diagnostic — Copy the canonical pre-commit from `assets/githooks/`, then rerun the audit.

## ENACT — Enactment gate

→ [standard](standard-enactment-process.md)

The always-loaded canonical-change gate anchor, routing changes through ki-work.

- **ENACT-1 [M] — always-loaded change-management gate** — A base with governed work anchors its canonical-change routing in root CLAUDE.md or AGENTS.md. (standard-enactment-process.md)
  - _Remediation:_ diagnostic — Add the appropriate canonical change-management anchor only after confirming the base carries governed work and the always-loaded instruction surface.
- **ENACT-2 [J] — imperative gate directive** — The anchor is imperative and routes canonical changes through the selected ki-work adapter. (standard-enactment-process.md)
  - _Evidence scope:_ The always-loaded gate anchor and its stated exceptions.
  - _Review prompt:_ Is the anchor a genuine imperative directive with the appropriate exemptions?
  - _Outcomes:_ conforming; directive revision required; exception decision required
  - _Conforming guidance:_ Rewrite the anchor as a clear imperative directive and document only the process-approved exemptions.

## ACT — knowledge-base activities

→ [standard](standard-activities.md)

Activity note structure, frontmatter, realization-specific declarations, and safe index maintenance.

- **ACT-S-1 [M + J] — activity index** — The collection opens on its `_index.md` folder page when one or more activity notes exist, linking every note with Markdown links, where an existing legacy wikilink also counts; a same-name `Activities.md` is its old form and warns. (standard-activities.md)
  - _Remediation:_ automatic
  - _Evidence scope:_ The Activities index, its note entries, ordering, and reader-facing descriptions.
  - _Review prompt:_ Is the index current, well ordered, and informative rather than merely mechanically complete?
  - _Outcomes:_ conforming; index revision required; index structure decision required
  - _Conforming guidance:_ Revise the index ordering or descriptions so a reader can understand and navigate the active activity set; record a structure decision for a material reorganisation.
- **ACT-S-2 [M] — activity collection location** — The configured activity collection resolves safely beneath an existing base. (standard-activities.md)
  - _Remediation:_ diagnostic — Correct activities_dir so it resolves safely beneath the selected base, or repair the unsafe collection entry without following links.
- **ACT-S-3 [M] — current Activity configuration** — activities_dir and backpack sit in [skills.ki-repo-kb]; harness is read as backpack's old name and warned. CONFIG-1 owns the table's other keys. (standard-activities.md)
  - _Remediation:_ diagnostic — Rename harness to backpack, or remove harness where backpack is already declared.
- **ACT-F-1 [M] — activity status** — Frontmatter-bearing activity notes declare `ki-status` as `active`, `paused`, or `retired`. (standard-activities.md)
  - _Remediation:_ diagnostic — Add a valid activity status that reflects the activity’s actual lifecycle state.
- **ACT-F-2 [M] — activity realization** — Frontmatter-bearing activity notes declare a `ki-realization`. (standard-activities.md)
  - _Remediation:_ diagnostic — Declare the activity realization that accurately describes how the activity is invoked or operated.
- **ACT-F-3 [M] — recognized realization** — Unknown realization values are surfaced for environment documentation without blocking extension. (standard-activities.md)
  - _Remediation:_ diagnostic — Document an unknown realization in the agentic environment or select a known realization only when it accurately describes the activity.
- **ACT-F-4 [M] — activity author** — Frontmatter-bearing activity notes declare in `ki-author` who authored or adopted the activity. (standard-activities.md)
  - _Remediation:_ diagnostic — Declare the person or agent that authored or adopted the activity according to its actual provenance.
- **ACT-F-5 [M] — activity home and theme** — An active Activity's home is the territory's regular work, or the Project named in `ki-project` when it is that Project's own recurring check. A theme, `ki-theme` at the top level or `theme` in its housekeeping profile, is an optional label and the two agree; the former `ki-initiative`, or `initiative` in the profile, warns until 2026-11-07 and fails from that day. A home or theme field in its old form warns and is not read. (standard-activities.md#43-home)
  - _Remediation:_ diagnostic — Rename the former initiative to the optional theme, agreed with the Activity owner; name `ki-project` only for a Project's own recurring check.
- **ACT-R-1 [M] — slash-command skill field** — A `slash-command` activity declares its `ki-skill` field. (standard-activities.md)
  - _Remediation:_ diagnostic — Declare the owning SKILL.md for the slash-command activity after confirming the command’s intended capability.
- **ACT-R-2 [M] — slash-command skill resolution** — A declared slash-command skill resolves when a backpack path is supplied. (standard-activities.md)
  - _Remediation:_ diagnostic — Correct the declared skill or configure the intended backpack path; do not infer a substitute capability automatically.
- **ACT-R-3 [M] — scheduled-task name** — A `scheduled-task` activity declares its `ki-schedule-name`. (standard-activities.md)
  - _Remediation:_ diagnostic — Declare the external scheduler’s actual task name for the scheduled activity.
- **ACT-R-4 [M] — scheduled-task registration** — Scheduled-task registrations are surfaced for verification in their external environment. (standard-activities.md)
  - _Remediation:_ diagnostic — Verify the named task in its external scheduler and update the activity note or scheduler registration through the owning environment.
- **ACT-R-5 [M] — recurring-work lifecycle owner** — An Activity with a ki-housekeeping mapping requires declared ki-work; that capability validates its schedule, identity, and run evidence in the same note. A housekeeping mapping in its old form warns and is not read. (standard-activities.md#45-recurring-work-profile)
  - _Remediation:_ diagnostic — Declare and activate ki-work for recurring-work Activities, then audit its profile. Do not create a duplicate template or start a run.
- **ACT-J-1 [J] — activity note clarity** — Each activity note body explains what the activity does, when it runs, and why it was adopted. (standard-activities.md)
  - _Evidence scope:_ Every activity note body and its stated purpose, trigger, and adoption rationale.
  - _Review prompt:_ Does each activity note clearly explain what it does, when it runs, and why it was adopted?
  - _Outcomes:_ conforming; narrative revision required; rationale required
  - _Conforming guidance:_ Add a concise explanation of behaviour, trigger or cadence, and adoption rationale while retaining the note’s operational focus.
- **ACT-J-2 [J] — activity index quality** — The activity index is current, ordered, and useful to a reader. (standard-activities.md)
  - _Evidence scope:_ The Activities index and its ordering, descriptions, and current activity coverage.
  - _Review prompt:_ Is the activity index current, ordered, and useful rather than just mechanically complete?
  - _Outcomes:_ conforming; index revision required; organisation decision required
  - _Conforming guidance:_ Revise ordering and descriptions to aid a reader, or record the organisation decision that explains a non-obvious index structure.
- **ACT-J-3 [J] — retirement rationale** — Retired activities document why they were retired rather than disappearing silently. (standard-activities.md)
  - _Evidence scope:_ Every retired activity note and its lifecycle history.
  - _Review prompt:_ Do retired activities document a clear retirement rationale?
  - _Outcomes:_ conforming; rationale required; status correction required
  - _Conforming guidance:_ Record why the activity was retired and the relevant replacement or cessation context, or correct a status that does not reflect retirement.
- **ACT-J-4 [J] — slash-command documentation** — Slash-command activities link to their skill documentation or trigger description. (standard-activities.md)
  - _Evidence scope:_ Every slash-command activity and its linked skill documentation or trigger guidance.
  - _Review prompt:_ Does every slash-command activity link to useful skill documentation or trigger guidance?
  - _Outcomes:_ conforming; documentation link required; trigger guidance required
  - _Conforming guidance:_ Link the activity to its authoritative skill documentation or add clear trigger guidance that explains how it is invoked.
- **ACT-J-5 [J] — scheduled-task narrative** — Scheduled-task activities document cadence and expected outcome. (standard-activities.md)
  - _Evidence scope:_ Every scheduled-task activity note, its cadence, and expected outcome.
  - _Review prompt:_ Does every scheduled-task note state its cadence and expected outcome?
  - _Outcomes:_ conforming; cadence required; outcome required
  - _Conforming guidance:_ State the scheduler cadence and the expected observable outcome so operators can distinguish normal execution from drift.

## LA — artifact structure

→ [standard](standard-live-artifacts.md)

Artifact pairing, index, freshness, and judgment prompts.

- **LA-S-0 [M] — safe artifact configuration** — The artifact table parses and any configured directory remains beneath the base without symlink traversal. (standard-live-artifacts.md)
  - _Remediation:_ diagnostic — Correct the artifact configuration before auditing or proposing changes.
- **LA-S-1 [M] — artifact index** — The collection opens on its `_index.md` folder page when artifact sources are present, which may safely gain omitted source names; a same-name `Live Artifacts.md` is its old form and warns. (standard-live-artifacts.md)
  - _Remediation:_ automatic
- **LA-S-2 [M] — published sources** — Every Markdown artifact has a same-stem HTML render. (standard-live-artifacts.md)
  - _Remediation:_ diagnostic — Render or correct the artifact source through the responsible owner.
- **LA-S-3 [M] — orphaned renders** — Every HTML render has a same-stem Markdown source. (standard-live-artifacts.md)
  - _Remediation:_ diagnostic — Restore or retire the orphaned render through the responsible owner.
- **LA-S-4 [M] — render freshness** — Each HTML render is no older than the configured threshold behind its Markdown source. (standard-live-artifacts.md)
  - _Remediation:_ diagnostic — Refresh the rendered artifact through the responsible owner.
- **LA-J-1 [J] — useful index descriptions** — The index accurately lists active artifacts with useful one-line descriptions. (standard-live-artifacts.md)
  - _Evidence scope:_ The live-artifact index and every active artifact.
  - _Review prompt:_ Does the index accurately list every active artifact with a useful one-line description?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Correct the index, record a named gap, or record an explicit justified exclusion.
- **LA-J-2 [J] — Markdown authority** — Markdown is the authoritative source and no content exists only in HTML. (standard-live-artifacts.md)
  - _Evidence scope:_ Every Markdown live artifact and its rendered representation.
  - _Review prompt:_ Is each Markdown artifact authoritative, with no essential content present only in its HTML render?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Restore Markdown authority, record a named gap, or record an explicit justified exclusion.
- **LA-J-3 [J] — archive rationale** — Archived artifacts retain when-and-why context rather than disappearing silently. (standard-live-artifacts.md)
  - _Evidence scope:_ Every archived live artifact and its retained rationale.
  - _Review prompt:_ Do archived artifacts retain a clear when-and-why rationale rather than disappearing silently?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Add the retained rationale, record a named gap, or record an explicit justified exclusion.
- **LA-J-4 [J] — stable artifact names** — Artifact names are descriptive and stable for published links. (standard-live-artifacts.md)
  - _Evidence scope:_ Every active and archived artifact filename and its published links.
  - _Review prompt:_ Are artifact names descriptive and stable enough to preserve published links?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Rename only with responsible-owner approval and preserve links; otherwise record a gap or explicit exclusion.

## LA-F — artifact frontmatter

→ [standard](standard-live-artifacts.md)

Required metadata on Markdown artifact sources.

- **LA-F-1 [M] — artifact status** — Each artifact source declares ki-status: active or ki-status: archived; an old-form field warns and is not read. (standard-live-artifacts.md)
  - _Remediation:_ diagnostic — Correct the artifact status from authoritative live-artifact evidence.
- **LA-F-2 [M] — render declaration** — Each frontmatter block includes html in its ki-renders declaration; CONFORM adds a missing one, never beside an old-form renders field. (standard-live-artifacts.md)
  - _Remediation:_ automatic
- **LA-F-3 [M] — artifact owner** — Each artifact source declares in ki-author the author who owns and maintains it. (standard-live-artifacts.md)
  - _Remediation:_ diagnostic — Correct the artifact owner through the responsible author.

## PRINCIPAL — principal governance

→ [standard](standard-principal.md)

A Capital's governance surfaces, managed working-area folders, Harbour area, and authored territorial relationships.

- **PRINCIPAL-1 [M] — principal governance surface exists** — A principal base carries the required governance, memory, and Enactment Process entry points, `admin/MEMORY.md`, `admin/governance/charter.md`, `admin/governance/known-lands.md`, `admin/governance/conventions/_index.md` and `admin/operations/processes/enactment-process.md`, each in its exact case as read from its folder listing, so `CHARTER.md` is neither form even on a case-insensitive file system. While names migrate to lowercase kebab-case an entry point’s old Title Case name, as `Charter.md`, `Known Lands.md` or `Enactment Process.md`, also counts, and one standing under both names fails as ambiguous; a required folder page standing as its old same-name note warns. (standard-principal.md)
  - _Remediation:_ diagnostic — Create or restore the missing principal governance entry point through the principal owner.
- **PRINCIPAL-3 [J] — territorial declarations agree** — Charter and Known Lands agree on the territory, its one Capital, canonical repository identities, and governed membership; registry location, repository selection, company binding, or a passing audit does not appoint a principal or grant exchange rights. (standard-principal.md#43-territorial-declaration)
  - _Evidence scope:_ The Charter, internal Known Lands inventory, and their cited authority declarations.
  - _Review prompt:_ Do the declarations identify one Capital and agree on jurisdiction and membership, with discrepancies retained for the territorial owner rather than resolved from runtime or working-set evidence?
  - _Outcomes:_ conforming; declaration reconciliation required; owner decision required
  - _Conforming guidance:_ Reconcile the authored declarations through the territorial owner; record unresolved differences without inferring authority from registry, repository selection, or company state.
- **PRINCIPAL-4 [J] — internal inventory and external signposting are distinct** — Known Lands separates governed internal membership from external signposting, uses canonical repository identities and authority references, and leaves local locations in the registry; receiver-owned public adoption needs no reciprocal public consumer list. (standard-principal.md#44-known-lands-relationships)
  - _Evidence scope:_ Known Lands entries and any declarations of external knowledge consumption or adoption.
  - _Review prompt:_ Are internal members and external destinations distinguishable, with external authority respected, local unavailability separate from membership, and adoption controlled by the receiver without publishing private consumer identities?
  - _Outcomes:_ conforming; relationship clarification required; owner decision required
  - _Conforming guidance:_ Clarify relationship sections or labels and authority references; keep local locations in the registry and adoption decisions with the receiver.
- **PRINCIPAL-5 [M] — only the managed working-area folders stand in +/ and -/** — While the base is its territory's Capital, its managed working-area folders are only `+/_harbour/` and `-/_digests/`, lowercase with the underscore that marks them, and every other underscore folder is retired. An underscore folder other than those two, such as `_acquired`, `_acquire`, `_context`, `_batches`, `_migration`, `_trades`, `_logs` or `_work`, in any case, directly in `+/` or `-/` warns, naming the folder and saying it is retired; so does the session-digest folder spelt `-/_DIGESTS/`, the old name of `-/_digests/`. A plain folder or file in `+/` or `-/` is left alone, its case being its only check (`ki-repo` FOLDER-1). Nothing in a retired folder is read, moved or written. (standard-principal.md#42-managed-working-area-folders)
  - _Remediation:_ diagnostic — Move what the retired folder holds to its owner, such as the Harbour area, `docs/ideas/` or the Cairn store, through the territory's leader, then remove the folder; the one-time migration renames `-/_DIGESTS/`.
- **PRINCIPAL-6 [M] — the Harbour area stands at +/_harbour/ and holds dated delivery folders** — While the base is its territory's Capital, its Harbour area, where deliveries to the territory land, is `+/_harbour/`, written with a leading underscore and in lower case like the other managed working-area folder; a `+/harbour/` folder, or a `+/_harbour/` spelt in any other case, stands at the old position and is warned on. A delivery folder directly in it is named `<YYYY-MM-DD>-<slug>` in lower case and holds no subfolder; a folder that is not, or that does, is warned on. The Harbour's inbox is its dated delivery folders, so an `inbox/` folder in it, in any case, is warned on. A flat idea note there is not warned on: it waits for the territory's leader to move it into `docs/ideas/`. (standard-principal.md#45-harbour-area)
  - _Remediation:_ diagnostic — Move the folder's deliveries into `+/_harbour/` and its ideas into `docs/ideas/` through the territory's leader, who keeps the area; rename a delivery folder to `<YYYY-MM-DD>-<slug>` in lower case and flatten its subfolders.
- **PRINCIPAL-7 [M] — ideas left in the Harbour name their Project in ki-project** — While the base is its territory's Capital, each idea note it still keeps in its Harbour area, `+/_harbour/`, until the territory's leader moves it into `docs/ideas/`, that names the Project or theme it would serve does so in `ki-project` or `ki-theme`, in the form a record uses; a note with a plain `project:` field and no `ki-project` warns. Only each note's front matter is read, and the note is never warned on for standing there; `ki-work-roadmap`'s ROAD-10 reads the same field in `docs/ideas/`. (standard-principal.md#45-harbour-area)
  - _Remediation:_ diagnostic — Rename the note's `project:` field to `ki-project:` through the territory's leader, who keeps the area.
