---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — Knowledge Islands repositories

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-repo --write`.

Line-by-line criteria for auditing ki-repo. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)
- [FILES — Repository files](#files--repository-files)
- [GH — Core GitHub settings](#gh--core-github-settings)
- [PKG — Package metadata](#pkg--package-metadata)
- [MERGE — Merge policy](#merge--merge-policy)
- [TOGGLE — Repository features](#toggle--repository-features)
- [VIS — Visibility](#vis--visibility)
- [TOPICS — Topics](#topics--topics)
- [BP — Branch protection](#bp--branch-protection)
- [DEP — Dependency security](#dep--dependency-security)
- [SEC — Secret protection](#sec--secret-protection)
- [ACT — Actions policy](#act--actions-policy)
- [CHECKS — Check overrides and own table keys](#checks--check-overrides-and-own-table-keys)
- [COV — Governance coverage](#cov--governance-coverage)
- [TERR — Territory](#terr--territory)
- [STRUCT — Repository structure](#struct--repository-structure)
- [ACCESS — Repository access](#access--repository-access)
- [KIND — Repository kind](#kind--repository-kind)
- [MATURITY — Island maturity](#maturity--island-maturity)
- [RUNTIMES — Runtime support](#runtimes--runtime-support)
- [DESCFIT — Description fitness](#descfit--description-fitness)
- [DOC — Documentation topology](#doc--documentation-topology)
- [OVR — Override rationale](#ovr--override-rationale)
- [SYNC — Standard synchronisation](#sync--standard-synchronisation)
- [WORK — Working areas](#work--working-areas)
- [FOLDER — Folder and file names](#folder--folder-and-file-names)
- [HOOK — Commit gate](#hook--commit-gate)
- [HOUSE — Housekeeping](#house--housekeeping)

## RUBRIC — Generated rubric publication

→ [standard](../../ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic

## FILES — Repository files

→ [standard](standard-repository.md)

Required repository files and document quality, using a local checkout when available or GitHub default-branch evidence for remote-only runs.

- **FILES-1 [M] — Required repository files** — README, license, gitignore, editor configuration, Claude orientation, and the exact ki-repo config marker are present in the selected evidence source. (standard-repository.md)
  - _Remediation:_ automatic
- **FILES-2 [M] — Declared repository identity** — The ki-repo table declares its canonical GitHub repository, title, and description; its title matches the README H1, and a roadmap repository declares repo_code there. (standard-repository.md)
  - _Remediation:_ diagnostic — Correct the declared repository identity, README H1, or roadmap code, then rerun the audit.
- **FILES-3 [M] — Authoring baseline** — A governed repository declares ki-authoring explicitly. (standard-repository.md)
  - _Remediation:_ automatic
- **FILES-4 [M] — Runtime skill ignore contract** — Generated skill links are ignored for each declared runtime, while a repository-local .agents/skills/ki-self source remains committed. (standard-repository.md)
  - _Remediation:_ automatic
- **FILES-5 [M] — Configuration conformance header** — The root .ki.toml opens with the exact lightweight declaration that identifies it as Knowledge Islands repository configuration and explains that its presence declares conformance. (standard-configuration.md)
  - _Remediation:_ automatic
- **FILES-6 [M] — Compositional ignore contract** — Root .gitignore contains dependency-stable, marker-bounded blocks owned by declared skills and a terminal unmanaged section. (standard-repository.md)
  - _Remediation:_ automatic
- **FILES-7 [M] — Unmanaged ignore inventory** — Repository-specific ignore rules remain visible below the terminal unmanaged header for later fleet reconciliation. (standard-repository.md)
  - _Remediation:_ diagnostic — Review recurring unmanaged rules across the fleet and assign only genuinely portable rules to a skill.
- **FILES-8 [M] — Legacy .ki output absent** — The retired .ki output tree is absent; audit exposes any return and conform removes only proven untracked audits/conform output. (standard-repository.md)
  - _Remediation:_ automatic
- **FILES-9 [M] — Configuration presentation structure** — Substantial .ki.toml files use exact ordered neighbourhood banners, open with the foundation block, and keep each explicit skill owner with its child tables. (standard-configuration.md)
  - _Remediation:_ diagnostic — Reorder source without changing parsed TOML: retain the exact header first, add only needed recognised banners, and keep each owner block contiguous.
- **FILES-10 [M] — Configuration layout** — Every .ki.toml places exactly one blank line before each table heading and banner, writes arrays one element per line with a trailing comma, and reserves ordinary skill subtables for data maps, allowing arrays of tables for schema-defined record arrays. Fails in Knowledge Islands territory repositories and warns elsewhere. (standard-configuration.md)
  - _Remediation:_ diagnostic — Reformat the source without changing parsed TOML: one blank line before each heading and banner, and multiline arrays. Moving fixed fields out of a non-map subtable changes parsed TOML, so the reader in the owning skill must accept the new shape first.
- **FILES-J1 [J] — Repository document content** — README and license content is accurate and current. (standard-repository.md)
  - _Evidence scope:_ The repository README and license.
  - _Review prompt:_ Read the README and license and assess whether they accurately describe and license this repository.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Correct the document, record a named gap, or record an explicit repository-level exclusion.

## GH — Core GitHub settings

→ [standard](standard-repository.md)

Default branch, licensing, and repository description.

- **GH-1 [M] — Default branch** — The default branch is main. (standard-repository.md)
  - _Remediation:_ diagnostic — Correct the GitHub setting or aligned local declaration, then rerun the audit.
- **GH-2 [M] — Declared license alignment** — The declared license agrees with GitHub and package.json. (standard-repository.md)
  - _Remediation:_ diagnostic — Correct the GitHub setting or aligned local declaration, then rerun the audit.
- **GH-3 [M] — Description presence and synchronisation** — The declared ki-repo description is non-empty and matches GitHub and package.json when those surfaces exist. (standard-repository.md)
  - _Remediation:_ diagnostic — Correct the GitHub setting or aligned local declaration, then rerun the audit.
- **GH-J1 [J] — Settings applied within the owner's limits** — Live GitHub settings and conform's tracked-file fixes are applied without per-change confirmation only by the territory's bot, on an owner-owned repository in its territory and within the standard's four limits; any other session confirms first. (standard-repository.md)
  - _Evidence scope:_ How the settings-apply path (the reference plan and the conform step that follows it) was run, and the repository's ownership and territory.
  - _Review prompt:_ Judge whether the settings and tracked-file fixes were applied only by the territory's bot, on a repository the owner owns in that territory, with no change to visibility and no archive, delete or transfer, with the territory lead consulted first on an organisation repository other people use, and with any genuine choice the standard does not settle (such as which licence) left to the owner. Any other session must have shown the diff and had it confirmed.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revert or re-run the application within the limits, ask the owner about an unsettled choice, record a named gap, or record an explicit repository-level exclusion.

## PKG — Package metadata

→ [standard](standard-repository.md)

Package identity and repository metadata.

- **PKG-1 [M] — Package identity metadata** — package.json carries coherent identity and repository metadata when present. (standard-repository.md)
  - _Remediation:_ diagnostic — Correct package identity metadata or record an explicit override, then rerun the audit.

## MERGE — Merge policy

→ [standard](standard-repository.md)

GitHub merge and branch-cleanup behaviour.

- **MERGE-1 [M] — Merge policy** — The repository permits squash merges only and deletes merged head branches. (standard-repository.md)
  - _Remediation:_ diagnostic — Configure squash-only merging and merged-branch deletion, then rerun the audit.

## TOGGLE — Repository features

→ [standard](standard-repository.md)

Issues, Wiki, and Projects settings.

- **TOGGLE-1 [M] — Repository feature toggles** — Issues are enabled exactly when ki-work-github-issues is declared; Wiki and Projects are disabled unless explicitly overridden. (standard-repository.md)
  - _Remediation:_ diagnostic — Align Issues with the selected work adapter and the other repository feature settings with their overrides, then rerun the audit.

## VIS — Visibility

→ [standard](standard-repository.md)

Declared and live repository visibility.

- **VIS-1 [M] — Declared visibility** — Live GitHub visibility matches the valid visibility declared in .ki.toml. (standard-repository.md)
  - _Remediation:_ diagnostic — Align the declared and live repository visibility, then rerun the audit.

## TOPICS — Topics

→ [standard](standard-repository.md)

Public repository discovery-topic conventions.

- **TOPICS-1 [M] — Public repository topics** — A public repository carries a non-empty topic set, and where `package.json` declares "keywords" the topics agree with them modulo GitHub normalisation, unless explicitly overridden. (standard-repository.md)
  - _Remediation:_ diagnostic — Set the repository's discovery topics — syncing `package.json` "keywords" where present — or record an explicit override, then rerun the audit.
- **TOPICS-2 [J] — Topic fit** — The topic set accurately describes the repository, and each common estate topic that applies is present. (standard-repository.md)
  - _Evidence scope:_ The public topic set (and any `package.json` "keywords") against the repository purpose and the common estate topics.
  - _Review prompt:_ Judge whether the topics describe what this repository actually is, and whether any common estate topic applies but is missing.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Adjust the topics and keywords, record a named gap, or record why a common topic does not apply.

## BP — Branch protection

→ [standard](standard-repository.md)

Optional main-branch protection.

- **BP-1 [M] — Branch protection** — Main has the configured branch-protection posture, including required PR, build check, and linear history when enabled. (standard-repository.md)
  - _Remediation:_ diagnostic — Configure the required branch-protection posture or record an explicit override, then rerun the audit.

## DEP — Dependency security

→ [standard](standard-repository.md)

Dependabot security updates without auto-merge, and branch freshness.

- **DEP-1 [M] — Dependabot and branch freshness** — Dependabot alerts and security updates are enabled, no workflow auto-merges dependency pull requests, and pull-request branches may be updated. (standard-repository.md)
  - _Remediation:_ diagnostic — Enable the required Dependabot and branch-update settings, remove any Dependabot auto-merge workflow and version-update configuration, then rerun the audit.

## SEC — Secret protection

→ [standard](standard-repository.md)

Secret scanning and push protection.

- **SEC-1 [M] — Secret scanning protection** — Public repositories enable secret scanning and push protection unless explicitly overridden. (standard-repository.md)
  - _Remediation:_ diagnostic — Enable secret scanning and push protection or record an explicit override, then rerun the audit.

## ACT — Actions policy

→ [standard](standard-repository.md)

GitHub Actions permissions.

- **ACT-1 [M] — Actions policy** — GitHub Actions allowed_actions is all; tighter deliberate policies are reported as warnings. (standard-repository.md)
  - _Remediation:_ diagnostic — Set the intended GitHub Actions policy or record an explicit override, then rerun the audit.

## CHECKS — Check overrides and own table keys

→ [standard](standard-configuration.md)

Per-repository override schema and the closed key set of the owned table.

- **CHECKS-1 [M] — Override keys** — Every ki-repo checks override names a supported overridable concern. (standard-configuration.md)
  - _Remediation:_ diagnostic — Remove the unsupported override or select a supported concern, then rerun the audit.
- **CHECKS-2 [M] — Own table keys** — Every key in the `[skills.ki-repo]` table is one a standard documents for that table, ki-repo’s own or ki-work-roadmap’s for `repo_code`; an unknown key, a typo or a stale option, warns rather than reading as absent or being ignored. (standard-configuration.md#45-validate-your-own-table, standard-configuration.md#47-overridable-vs-fixed, standard-repository.md)
  - _Remediation:_ diagnostic — Correct the misspelt key or remove the undocumented one; a need no documented key meets goes to the standard as a REFRESH candidate. Then rerun the audit.

## COV — Governance coverage

→ [standard](standard-configuration.md)

Detected and declared governance coverage.

- **COV-1 [M] — Governance coverage cascade** — Detected governance applicability and declared opt-in tables agree, subject to explicit coverage overrides. (standard-configuration.md)
  - _Remediation:_ diagnostic — Align the declared coverage table with detected applicability or record an explicit override, then rerun the audit.

## TERR — Territory

→ [standard](standard-configuration.md)

Capital declaration, Capital-owned territory membership, and registry-backed agreement.

- **TERR-1 [M] — Capital declared** — [skills.ki-repo].capital names the territory Capital as a full canonical HTTPS GitHub URL; a Capital names itself. (standard-configuration.md)
  - _Remediation:_ automatic
- **TERR-2 [M] — Territory declaration shape** — Only a Capital declares territory_name, territory_members and optional territory_prefix in [skills.ki-repo]: a non-empty name, sorted unique canonical members including itself, and a lower-case slug prefix when present. The retired [skills.ki-repo.territory] table fails. (standard-configuration.md)
  - _Remediation:_ diagnostic — In a Capital, declare territory_name and sorted, unique canonical territory_members including itself in [skills.ki-repo], with an optional lower-case slug territory_prefix; elsewhere remove these keys. Move a retired [skills.ki-repo.territory] table to those keys, then remove it.
- **TERR-3 [M] — Capital and membership agree** — Through the local registry, the declared Capital is a unique registered Capital listing this repository, and a Capital is named back by each registered member. (standard-configuration.md)
  - _Remediation:_ diagnostic — Correct capital or the Capital territory members so both sides agree; register the Capital checkout locally to verify a WARN.

## STRUCT — Repository structure

→ [standard](standard-repository.md)

Primary repository structure, with composable specialisations.

- **STRUCT-1 [M] — Single primary repository structure** — A Project declares no Knowledge Base structure: Project and Knowledge Base are mutually exclusive primaries. (standard-repository.md)
  - _Remediation:_ diagnostic — Align the repository structure declaration with the applicable standard or record an explicit exemption, then rerun the audit.
- **STRUCT-2 [M] — No retired shape table** — `primary_shape` alone selects the structure: no retired `[skills.ki-repo-project]`, `[skills.ki-repo-homebrew-tap]` or `[skills.ki-repo-specifications]` table remains, nor a `[skills.ki-repo-kb-activities]`, `-live-artifacts`, `-principal` or `-streams` table folded into `[skills.ki-repo-kb]`, nor a `[skills.ki-trades]` table, since no repository keeps a trades area. (standard-repository.md)
  - _Remediation:_ diagnostic — Align the repository structure declaration with the applicable standard or record an explicit exemption, then rerun the audit.
- **STRUCT-3 [M] — Single website implementation** — A website declares at most one mutually exclusive content or app implementation. (standard-repository.md)
  - _Remediation:_ diagnostic — Align the repository structure declaration with the applicable standard or record an explicit exemption, then rerun the audit.
- **STRUCT-4 [M] — Website implementation presence** — A declared website core selects a content or app implementation, or declares `stack = "static"` for a plain static site. (standard-repository.md)
  - _Remediation:_ diagnostic — Align the repository structure declaration with the applicable standard or record an explicit exemption, then rerun the audit.

## ACCESS — Repository access

→ [standard](standard-repository.md)

GitHub reachability and archive state.

- **ACCESS-1 [M] — GitHub access and archive state** — GitHub reachability is reported without manufacturing drift when offline, and archived repositories are skipped. (standard-repository.md)
  - _Remediation:_ diagnostic — Restore GitHub access or record the repository archive state, then rerun the audit.

## KIND — Repository kind

→ [standard](standard-repository.md)

The repository kind, primary shape, named store roles, and the kind of a principal repository.

- **KIND-1 [M] — Repository kind, primary shape, and store roles** — ki-repo requires explicit Project or Knowledge Base kind and a compatible declared primary shape, and validates named store roles: a Knowledge Base declares notes, with shared, sources and legacy optional, and a Project may declare sources alone. (standard-repository.md)
  - _Remediation:_ diagnostic — Resolve Project or Knowledge Base, compatible store roles, and an unambiguous declared primary shape, then rerun the audit.
- **KIND-2 [M] — Kind and structure compatibility** — A KB kind declares KB structure. A non-KB does not declare KB structure. (standard-repository.md)
  - _Remediation:_ diagnostic — Align the repository kind with its declared structure and planning model, then rerun the audit.
- **KIND-3 [M] — A principal repository is a Knowledge Base** — A repository whose capital names itself, or whose name ends -principal, declares repo_type = "kb" with primary_shape = "ki-repo-kb". (standard-repository.md)
  - _Remediation:_ diagnostic — Change the repository to a Knowledge Base under the Project to Knowledge Base migration: decide the tracker, migrate the records, change the configuration at once, and check the new structure before the old declaration goes.

## MATURITY — Island maturity

→ [standard](standard-repository.md)

The island's declared maturity on the fixed scale.

- **MATURITY-1 [M] — Declared island maturity** — .ki.toml declares the island's `maturity` in [skills.ki-repo] as one level of the scale, `founding`, `growing`, `settled` or `thriving`; an absent key warns and a value outside the scale fails. (standard-repository.md#410-island-maturity)
  - _Remediation:_ diagnostic — Declare `maturity` in [skills.ki-repo] as the one level of the scale that describes the island now; the owner chooses it, so no default is proposed. Then rerun the audit.

## RUNTIMES — Runtime support

→ [standard](standard-repository.md)

Declared agent-runtime support and orientation.

- **RUNTIMES-1 [M] — Supported runtime declaration** — ki-repo declares a non-empty, duplicate-free list containing only supported runtimes. (standard-repository.md)
  - _Remediation:_ diagnostic — Declare the supported runtimes as a non-empty duplicate-free supported set, then rerun the audit.
- **RUNTIMES-2 [M] — Runtime environment coverage** — Every repository declares portable tokenomics and the real housekeeping and tokenomics capabilities required by its supported runtimes. (standard-repository.md)
  - _Remediation:_ automatic
- **RUNTIMES-3 [M] — Repository-local ki-self projection** — An optional repository-local ki-self has one canonical .agents source and a relative Claude projection exactly when Claude Code is supported. (standard-repository.md)
  - _Remediation:_ diagnostic — Restore the canonical ki-self source and applicable runtime projection, then rerun the audit.
- **RUNTIMES-4 [M] — Root runtime orientation** — A multi-runtime repository exposes shared root orientation through a physical AGENTS.md and a thin Claude import. (standard-repository.md)
  - _Remediation:_ diagnostic — Move shared root orientation into AGENTS.md, import it from CLAUDE.md with a bare @AGENTS.md line, and rerun the audit.
- **RUNTIMES-5 [M] — Claude orientation location** — Repository-local Claude orientation is not stored at .claude/CLAUDE.md at any depth. (standard-repository.md)
  - _Remediation:_ diagnostic — Move shared guidance into root AGENTS.md and Claude-specific guidance into root CLAUDE.md.
- **RUNTIMES-6 [M] — Vendored skill copies** — A skill declared with mode "vendored" keeps a physical .agents/skills source naming it and, when Claude Code is supported, a relative Claude link to it; mode is "current" or "vendored", and a recorded commit is a full hash. (standard-configuration.md#434-vendored-skills)
  - _Remediation:_ diagnostic — Restore the committed copy and its Claude link, or correct the declared mode or commit, then rerun the audit.
- **RUNTIMES-7 [M] — Every runtime declared** — The repository declares every recognised runtime, or records a narrower list as the evidenced exception all-runtimes = false. (standard-configuration.md#431-declaring-backpacks-and-skills)
  - _Remediation:_ diagnostic — Add the missing runtimes with their folders, ignores and environment tables, or record the evidenced exception as all-runtimes = false in [skills.ki-repo.checks] with a comment saying why.
- **RUNTIMES-8 [M] — Repository skill links resolve** — Every `ki-` link in .agents/skills and .claude/skills resolves, ki-self and a vendored copy aside; a link to a skill the backpack has retired, renamed or moved warns, and another tool's link is left to its owner. (standard-repository.md)
  - _Remediation:_ diagnostic — Run `ki repo repair` in the repository to re-point a moved skill link and remove a retired one, then rerun the audit.
- **RUNTIMES-J1 [J] — Runtime orientation split** — Multi-runtime repositories use a shared AGENTS.md orientation with a thin Claude import unless a justified exception applies. (standard-repository.md)
  - _Evidence scope:_ The shared AGENTS.md and runtime-specific orientation files for every declared runtime.
  - _Review prompt:_ Review whether orientation is shared cleanly across the declared runtimes without duplicated or Claude-only instructions.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Consolidate shared guidance, record a named gap, or record an explicit repository-level exception.

## DESCFIT — Description fitness

→ [standard](standard-repository.md)

Human assessment of repository purpose.

- **DESCFIT-1 [J] — Description fit** — The repository description accurately and concisely describes its purpose. (standard-repository.md)
  - _Evidence scope:_ The repository description and its current public purpose.
  - _Review prompt:_ Read the repository and judge whether its one-sentence description fits its actual purpose.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Update the description, record a named gap, or record an explicit repository-level exclusion.

## DOC — Documentation topology

→ [standard](standard-documentation-topology.md)

Repository-level ownership of durable documentation concerns.

- **DOC-1 [J] — Documentation concern ownership** — In a non-Knowledge-Base repository, durable documentation is routed to Decision Records, Specifications, Guides, or the Roadmap; specialist skills retain the content contract for their concern. (standard-documentation-topology.md)
  - _Evidence scope:_ Repository documentation topology and the durable material routed to each concern.
  - _Review prompt:_ Does each durable documentation concern have the right owner, with decisions explaining choices, Specifications defining behaviour, Guides helping people operate or contribute, and roadmap records tracking planned change?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Route the material to its owning concern, record a named gap where the required contract is absent, or record an explicit repository-level exclusion.
- **DOC-2 [M] — docs/ opens on its folder page** — `docs/` opens on `_index.md` in a project repository and a Knowledge Base alike, like every folder below it; a `docs/README.md` page is in an old position and warns, as does a `docs/` with no page. (standard-repository.md)
  - _Remediation:_ diagnostic — Add docs/_index.md where docs/ has no page; the one-time migration renames docs/README.md to docs/_index.md.

## OVR — Override rationale

→ [standard](standard-configuration.md)

Human assessment of exceptions.

- **OVR-J1 [J] — Override rationale** — Every checks override represents a warranted repository-specific decision. (standard-configuration.md)
  - _Evidence scope:_ Every configured ki-repo checks override and its repository context.
  - _Review prompt:_ Review each configured override and confirm that it records a real exception rather than hiding drift.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Remove or justify the override, record a named gap, or record an explicit repository-level exclusion.

## SYNC — Standard synchronisation

→ [standard](standard-repository.md)

Alignment across the knowledge chain.

- **SYNC-1 [J] — Standard synchronisation** — The standard, structured rubric, and executable behaviour remain aligned. (standard-repository.md)
  - _Evidence scope:_ The repository standard, structured rubric, generated publication, and checker behaviour.
  - _Review prompt:_ Compare the standard, generated rubric, and checker behaviour for semantic drift.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Align the affected source, record a named gap, or record an explicit repository-level exclusion.

## WORK — Working areas

→ [standard](standard-repository.md)

Required generic inbound and outbound working-area scaffold and direction, with no trades area.

- **WORK-1 [M] — Working-area scaffold** — Every KI repository has the canonical generic inbound and outbound working areas and README orientation. (standard-repository.md)
  - _Remediation:_ automatic
- **WORK-2 [M] — No trades area** — No repository keeps a trades area: a `_TRADES/` or `trades/` folder directly in `+/` or `-/` warns, its material parked in the estate Harbour. (standard-repository.md)
  - _Remediation:_ diagnostic — Leave the folder to the one-time migration, which parks its material with the trades idea in ki-cairn-harbour, at knowledge/maturation/ideas/knowledge-islands/ki-agent-backpack/trades.md.
- **WORK-3 [M] — Inbound is current** — No top-level entry in `+/` is older than 14 days unless the repository keeps it; `README.md` and `+/_harbour/` are never counted, and a keep naming nothing is reported. (standard-repository.md)
  - _Remediation:_ diagnostic — Finish the entry, move it to its canonical home, or list it as `"+/name"` under `keep` in `[skills.ki-repo.working-areas]` with a reason in a comment; clear a keep that names nothing.
- **WORK-4 [M] — Outbound is awaiting delivery** — No top-level entry in `-/` is older than 7 days unless the repository keeps it: finished work goes straight to the source store, so `-/` is near empty; `README.md` and `-/_digests/` are never counted. (standard-repository.md)
  - _Remediation:_ diagnostic — Deliver the entry to the source store `-/` folder and clear it here, or list it as `"-/name"` under `keep` in `[skills.ki-repo.working-areas]` with a reason in a comment.
- **WORK-5 [M] — No nested working copies** — Nothing in `+/` or `-/` is, or holds at any depth, a Git checkout (`.git`) or a package root (`package.json` or `.ki.toml`); `node_modules` is not entered and the walk is bounded in depth and entries. (standard-repository.md)
  - _Remediation:_ diagnostic — Move the working copy out to its own place under the estate root; working areas hold files only.
- **WORK-J1 [J] — working-area direction and lifecycle** — The required +/ and -/ working areas distinguish temporary inbound from outbound material without becoming a shadow canonical store. (standard-repository.md)
  - _Evidence scope:_ The repository +/ and -/ working areas and their README orientation.
  - _Review prompt:_ Review that +/ and -/ remain temporary directional material rather than a shadow canonical store or archive.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Move material to its canonical store, record a named gap, or record an explicit repository-level exclusion.
- **WORK-J2 [J] — Delivered items are cleared** — Every `-/` entry is still undelivered; an entry already delivered to the source store is removed from `-/`. (standard-repository.md)
  - _Evidence scope:_ The entries in `-/` and the source store `-/` folder they were meant for.
  - _Review prompt:_ Review that each entry in `-/` has not yet been delivered, and that delivered ones, with at most a symlink in the downloads folder, have been removed.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Remove the delivered entry, deliver the waiting one, or record a named gap or a keep.

## FOLDER — Folder and file names

→ [standard](standard-repository.md)

The case of tracked folder names and the form of tracked file names, read from a local Git checkout.

- **FOLDER-1 [M] — Lowercase folder names** — Every tracked folder name is lowercase, with no uppercase letter and no space, such as `engineering-practice/` and not `Engineering Practice/`, beneath the knowledge zones `admin/`, `journal/`, `pillars/` and `resources/` and their old names `Admin/`, `Calendar/`, `Pillars/` and `Resources/` as everywhere else, and a Title Case folder fails. Not read: everything inside a graph folder, any folder carrying `_graph.md`, the repository root included, whose graph leaves the working areas `+/` and `-/` and `docs/` plain; a folder whose name opens with a record identifier, capitalised segments joined by hyphens and ending in a number, as `PERSONAL-DOTFILES-UE-107`; the record folders `docs/roadmap/items/`, `docs/decisions/`, `admin/governance/decisions/` and `docs/housekeeping/` and everything in them; anything under an `intake/` or `received/` folder, where the harbour keeps what arrived under its own names; a bounded chat-export folder, a folder below the repository root holding a `_chat.txt` or a `WhatsApp Chat*.txt`, or a folder named `WhatsApp` (in any case) holding a file named as a WhatsApp attachment, as `IMG-20200101-WA0001.jpg`, and holding no repository-owned unit such as a README, `package.json`, `.ki.toml`, graph or index, together with a subfolder that holds only the content the export itself carries; a subfolder holding an authored file is read, and a chat file at the repository root marks no folder and hides nothing; hidden folders, a Homebrew tap’s root `Formula/` and `Casks/`, and a chezmoi source tree, whose names an outside tool fixes; and every repository of the tn territory (a folder named `tn-*` or inside a `tn` territory folder) while tn is parked, and, inside any repository, a folder named exactly `tn` with everything at and below it, a `tn-*` folder directly beneath it included (a `tn-*` folder elsewhere, `tnx` and `TN` are read), since no setting declares parking; that hold lifts when True North is unparked, in one pass (standard 4.1.5). Held scope is held, not evaluated: it is never read, and the audit reports it as held, not evaluated beside its result, so a pass covers only the names outside the hold. Code source trees are skipped, their case being a code convention: everything under the root `apps/`, `packages/` and `src/`, and under each workspace the root `package.json` declares. A folder in the working areas `+/` and `-/` warns rather than fails, since material keeps the name it arrived under. (standard-repository.md)
  - _Remediation:_ diagnostic — Name new folders in lowercase kebab-case. Migrate existing folders by the note-name migration route in standard-repository.md 4.1.4: `git mv` each folder (a case-only rename through a temporary name) and rewrite every link and wiki-link into it in the same commit. Conform never renames.
- **FOLDER-2 [M] — Lowercase kebab-case file names** — Every tracked file name is lowercase kebab-case, such as `change-format.change.md`: lowercase letters and digits joined by single hyphens, then any extensions, a leading underscore as in `_index.md` and an ISO 8601 basic timestamp such as `20261130T2019Z` read as they are. Not read: names a tool or a standard fixes, such as `README.md`, `AGENTS.md`, `CLAUDE.md`, `SKILL.md`, `CHANGELOG.md`, `ROADMAP.md`, `MEMORY.md`, the agent entry files `BOTS.md`, `SOUL.md`, `STORE.md`, `VOICE.md` and `CAPTURE.md` that bots, Orca and pasted capture prompts read by exact path, `LICENSE` and the build files tools find by name; Python modules, `.py` files, which are imported by name and so follow Python’s snake case, whatever their case; hidden files; code source trees, as for FOLDER-1; everything inside a graph folder and a chezmoi source tree; the working areas `+/` and `-/`, whose names are as received or as delivered, except the session-digest folder `-/_digests/`, in any spelling, whose digests the system names, as `20261216T121500Z-review-pack.md`, its old-form digests warning like any other name; and the record folders `docs/roadmap/items/`, `docs/decisions/`, `admin/governance/decisions/` and `docs/housekeeping/`, whose names are the records’ identifiers. A Title Case or otherwise non-kebab note, a `.md` file, fails; another file type, such as a page or a data file, warns. Also not read: a name that opens with a record identifier, capitalised segments joined by hyphens and ending in a number, as `PERSONAL-DOTFILES-UE-107-note.md`; files under an `intake/` or `received/` folder, where the harbour keeps what arrived under its own names; the files the export itself carries inside a bounded chat-export folder, as FOLDER-1 reads it: the chat text, files named as WhatsApp names an attachment and files the chat text references, which keep the names the export gave them, and a chat file such as `_chat.txt` or `WhatsApp Chat with ....txt` wherever it sits; a note or other authored file beside or below them is read, and a chat file at the repository root exempts no other file; and every repository of the tn territory (a folder named `tn-*` or inside a `tn` territory folder) while tn is parked, and, inside any repository, a folder named exactly `tn` with everything at and below it, a `tn-*` folder directly beneath it included (a `tn-*` folder elsewhere, `tnx` and `TN` are read), since no setting declares parking; that hold lifts when True North is unparked, in one pass (standard 4.1.5). Held scope is held, not evaluated, and the audit says so beside its result. Conform renames nothing, since a rename breaks the links that point at the old name. (standard-repository.md)
  - _Remediation:_ diagnostic — Name new files in lowercase kebab-case. Migrate existing names by the note-name migration route in standard-repository.md 4.1.4: batch by batch, `git mv` each file (a case-only rename through a temporary name) and rewrite every link and wiki-link to it in the same commit, update the territory’s other repositories, keep on its old name a note whose link cannot be updated, and confirm with LINK-1 that no link broke. Conform never renames.

## HOOK — Commit gate

→ [standard](standard-repository.md)

Existence, binding and canonical text of the committed hooks, composed from the shape skills’ blocks, and the placement gate that keeps private material out of a public repository.

- **HOOK-1 [M] — Committed commit gate** — A tracked, executable `.githooks/pre-commit` exists, unless the repository's primary shape declares no hook. (standard-repository.md)
  - _Remediation:_ diagnostic — Copy the shape's canonical `pre-commit` from its `assets/githooks/`, mark it executable, commit it, then bind it with `git config core.hooksPath .githooks`.
- **HOOK-2 [M] — Commit gate bound** — The effective `core.hooksPath` of the audited working tree resolves to `.githooks`, so the committed gate runs on every commit; Husky’s `.husky/_` is named as the common wrong value. (standard-repository.md)
  - _Remediation:_ diagnostic — Run `git config core.hooksPath .githooks` in the clone, then rerun the audit.
- **HOOK-3 [M] — Committed commit-message gate** — A tracked, executable `.githooks/commit-msg` exists wherever a commit gate is: Commitlint where a package exists, `ki git check-message` where none does. (standard-repository.md)
  - _Remediation:_ diagnostic — Copy the shape's canonical `commit-msg` from its `assets/githooks/`, mark it executable and commit it, then rerun the audit.
- **HOOK-4 [M] — Hook is the canonical text** — Each committed hook is, byte for byte, the canonical hook `ki-repo` composes for the primary shape and package presence: the frame, with its empty-index exit and missing-tool refusal, then the shape skills’ blocks in a fixed order, with no extension point. The `pre-push` carries one guarded Git LFS hand-off (`git lfs pre-push "$@"` where `.gitattributes` names `filter=lfs`), so a repository that keeps files in LFS and one that does not share one text. Without a resolvable shape only the frame is judged. (standard-repository.md)
  - _Remediation:_ diagnostic — Copy the hook named in the finding from the shape skill’s `assets/githooks/<package|no-package>/` byte-exact; a fast check-only repository-specific check becomes a line of the shape’s block in the composer, anything else belongs to CI.
- **HOOK-5 [M] — Husky retired** — No tracked `.husky/` path, `husky` dependency, Husky call in `prepare` or hook delegating to `.husky/` remains; locally, no untracked `.husky/_` install is left behind. (standard-repository.md)
  - _Remediation:_ diagnostic — Move the hook content into `.githooks/`, set `prepare` to `git config core.hooksPath .githooks`, remove `husky` and `.husky/`, rebind the clone and remove `.husky/_`.
- **HOOK-6 [M] — Check-only general Project gate** — Where the general Project, `ki-repo-project`, is the primary shape and a committed pre-commit exists, it runs only fast check-only staged lints: no `ki repo audit`, `ki repo conform`, `ki repo repair`, `--fix` or `--write`. The full `ki repo audit` runs in CI. (standard-repository.md#45-commit-gate)
  - _Remediation:_ diagnostic — Copy the canonical Project pre-commit for this package variant, then rerun the audit.
- **HOOK-7 [M] — Committed placement gate** — A tracked, executable `.githooks/pre-push` exists wherever a commit gate is. With the placement check that ends the pre-commit, it refuses private material in a repository whose `.ki.toml` declares `visibility = "public"`: a `*.report.md`, anything under `+/_WORK/` and a name from another territory's private list, read only from the Cairn store. Required in a private repository too, Capitals included, where it lets every push through: it guards a repository that turns public from its first public push, keeps one canonical hook set per shape, and `ki repo conform` writes it. (standard-repository.md#49-visibility)
  - _Remediation:_ diagnostic — Run `ki repo conform`, which writes the shape's canonical `pre-push` executable beside the canonical `pre-commit` that carries the same check, or copy it from the shape's `assets/githooks/`; commit it, then rerun the audit.
- **HOOK-J1 [J] — Stated gate matches the hook** — The gate root orientation tells a writer to run matches what the committed pre-commit hook runs. (standard-repository.md)
  - _Evidence scope:_ Root orientation (`AGENTS.md`, `README.md`) and `.githooks/pre-commit`.
  - _Review prompt:_ Compare the checks root orientation says run before a commit with the commands the committed hook runs, including any hook it delegates to.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Align the orientation or the hook, or record why a stated check cannot run at commit time.

## HOUSE — Housekeeping

→ [standard](standard-repository.md)

Declared repository housekeeping and its jobs-register rows agree, run and have an owner.

- **HOUSE-1 [M] — Housekeeping and register rows agree** — Each job listed under `jobs` in `[skills.ki-repo.housekeeping]` has one row, by id, in the chezmoi jobs register (AUTOMATION-HOME a) whose `repository` names this repository as `<territory>/<name>` in its registered path, and every row naming this repository is declared. It warns and never fails: a repository with no declared job and no row naming it is not applicable, and a register that cannot be read here (`KI_JOBS_REGISTER`, else `~/.config/rig/jobs.json`, `schema` 1) is reported as information, so the check is not made. A checkout outside the repositories root has no register identity, so only the declared ids are looked up. (standard-repository.md#416-repository-housekeeping)
  - _Remediation:_ diagnostic — Add the job to the jobs register in the same commit that declares it, naming its owner, home and `repository`; correct a row that names another repository; declare a row that names this one; or remove the job from `[skills.ki-repo.housekeeping]` if the repository no longer runs it.
- **HOUSE-2 [M] — Housekeeping runs and has an owner** — Each of the repository's housekeeping jobs (declared, or a row naming it) has a register row that is enabled and names an owner, and its last run, read with `scheduled/status --last-run <id>` (`KI_JOBS_STATUS`, else `~/bin/scheduled/status`), exists, did not fail (`failed`, `error`, `cancelled`, `timed_out`) and is not stale: older than twice the longest gap of the row's Rig `cadence`, where it has one. It warns and never fails. A last run that cannot be read here (no status command, an Orca or Beacon runner with no record, Orca not answering) is information, and the item is not applicable or informational under the same conditions as `HOUSE-1`. (standard-repository.md#416-repository-housekeeping)
  - _Remediation:_ diagnostic — Enable the row, or retire the job and remove it from `[skills.ki-repo.housekeeping]`; name the repository's owning bot as the row's owner; and have the owner look at a job that has never run, failed its last run or gone stale.
- **HOUSE-J1 [J] — Housekeeping belongs to the repository** — A repository's recurring housekeeping (layout and lint checks, syncs, drift, index rebuilds) is declared in its tracked configuration and run by the machine housekeeper or CI, with failures going to its owning bot; only a job that wakes a bot is an Orca automation on that bot's seat. (standard-repository.md#416-repository-housekeeping)
  - _Evidence scope:_ The repository's declared housekeeping, the register rows that name it and any Orca automation that checks the repository. Whether a job runs, and ran well last time, is `HOUSE-2`'s, not this judgment's.
  - _Review prompt:_ Does each recurring check of this repository sit in its own declared housekeeping, run by a housekeeper or CI, rather than in a bot-level automation, and do its failures reach the owning bot?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Declare the job under `[skills.ki-repo.housekeeping]` and move it to the housekeeper or CI; where Orca stays the runner, keep the cheap precheck so a bot wakes only on failure; or record a named gap or exclusion.
