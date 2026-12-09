---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T00:28:38Z
ki-status: in force
---

# Tool release readiness

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Release on demand](#41-release-on-demand)
  - [4.2 Release notice](#42-release-notice)
  - [4.3 Establish the candidate](#43-establish-the-candidate)
  - [4.4 Align the public surface](#44-align-the-public-surface)
  - [4.5 Validate the candidate](#45-validate-the-candidate)
  - [4.6 Publish through both channels](#46-publish-through-both-channels)
  - [4.7 Record the outcome](#47-record-the-outcome)
  - [4.8 Ownership boundaries](#48-ownership-boundaries)

## 1. Introduction

Use this checklist before publishing a release of a repository governed by `ki-repo-tools`. It turns the standard's existing requirements into a reviewable release candidate; it does not select work, publish a release, or take ownership of a companion Homebrew formula.

The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

When a Knowledge Islands tooling project releases, and how a release of a repository governed by `ki-repo-tools` is made ready, published and recorded.

### 2.1 In scope

- Release timing for every tooling project that publishes releases.
- The release notice after an authorised release.
- Establishing, aligning, validating, publishing and recording a release candidate.
- Who owns which part of a release.

[Back to contents](#contents)

### 2.2 Out of scope

- Selecting work, publishing a release on its own authority, and any consumer's adoption.
- The companion Homebrew formula: this skill's [Homebrew tap standard](standard-homebrew-tap.md).
- The repository's exact gates and mechanical steps: its `docs/guides/developer/releasing.md`.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Release on demand** | The one release-timing policy: hold releases by default and release only when a capability is needed elsewhere, something significant ships, or significant changes have accumulated. **Standard:** this one, [4.1](#41-release-on-demand) |
| **Release notice** | What the releasing territory owner or coordinator sends affected owning work after an authorised release. **Standard:** this one, [4.2](#42-release-notice) |
| **Release candidate** | The `vX.Y.Z` version under review before it is tagged and published. **Standard:** this one, [4.3](#43-establish-the-candidate) |

[Back to contents](#contents)

## 4. Rules

Release timing and the notice, then the checklist's five steps in order, then ownership.

### 4.1 Release on demand

This is the one release-timing policy for every Knowledge Islands tooling project that publishes releases: the `tools-*` command-line tools, the `mcp-*` servers under `ki-repo-mcp` source distribution, and any other repository that cuts versioned releases. Each repository's releasing guide points here and keeps only its mechanical steps. How a release then reaches the tap, the website, each repository's `ki` pin and the owner's machines is the owner's own process and lies outside this policy.

- **Hold releases by default.** Do not release after each change or each delivered work record. Release only when at least one of these holds:
  1. something else needs the new capability, such as CI enforcement in another repository, or another person or machine that installs the released tool;
  2. there is something significant to ship; or
  3. significant changes have accumulated since the last release.
- **Consolidate.** Releases due only because changes have accumulated wait for a set point in the day and ship together, rather than one release per change.
- **Delivered work closes without a release.** A work record's delivery, review and acceptance never wait for a release, and an agent never releases as part of delivery. The one point where the two meet is the pre-tag check of the records a release ships, in [Establish the candidate](#43-establish-the-candidate); acceptance and release stay independent everywhere else. A release is a separate, explicitly authorised action. A follow-up release is no exception: follow-up releases stop and ask first, so an agent asks before each one even when an earlier release of the same work was authorised.
- **The owner rebuilds locally.** The owner uses new capability before a release by rebuilding the tool from `main` through the repository's documented local rebuild, not by cutting a release.
- **Pins move only where needed.** A repository's CI `KI_VERSION` pin, held in `.github/ki-version` under `ki-engineering`, moves only when that repository needs the new version. A repository without the `ki-engineering` pin receiver moves its pin by a reviewed change when it needs the new version, and an older pin is not a failure. Adopting the receiver is that repository's opt-in to track every release: under XDR-KI-HARNESS-001 it auto-merges a pin-only bump behind required checks, in a `knowledgeislands` repository whose `main` ruleset the App cannot bypass; a private repository on the free plan keeps reviewed pin bumps.
- **Fewer releases cost less downstream.** Consolidated releases keep the tap, website and pin proposals that each release triggers infrequent; the release automation removes the per-release handling cost, not the reason to hold.

[Back to contents](#contents)

### 4.2 Release notice

After an authorised release, the releasing territory owner or coordinator sends affected owning work a release notice along the tree, or to the territory's apex where no clear work owner exists. Name the released version, relevant change, compatibility, adoption steps, any record it ships under review ([4.3](#43-establish-the-candidate)) and any reply needed. Follow the existing sender and cross-territory authority boundaries; the receiver owns adoption and any genuinely deferred record. This is a notice obligation, not release authority, consumer selection, rollout execution or foreign-record creation. Follow `ki-coordination`'s [Work between packages](../../../work/ki-coordination/references/standard-messages.md#messages-between-work).

[Back to contents](#contents)

### 4.3 Establish the candidate

- Complete [the change-readiness checklist](standard-change-readiness.md), then read the repository's `docs/guides/developer/definition-of-done.md` and `docs/guides/developer/releasing.md` for its exact gates and publication procedure. The local guides name this shared policy and retain executable local steps rather than duplicate common obligations.
- Confirm the intended `vX.Y.Z` version against the latest released tag and Semantic Versioning. Record breaking changes, migrations, or an explicit statement that none apply.
- Check the other enrolled `tools-*` projects' released versions and roadmap horizons as an advisory consistency snapshot. A peer's backlog or version does not block this candidate; note only a concrete shared-contract or distribution mismatch that affects it.
- Review the product changes since the last release. Exclude unrelated working-tree changes and resolve any release-blocking failures before changing the version marker.
- **Records in the range.** Before the tag, list the roadmap records the release range ships: those delivered by commits between the last release tag and the candidate. Each one not yet accepted is either accepted first, under `ki-work` accept, or named in the release notice ([4.2](#42-release-notice)) as shipping under review.
- For a public distribution channel, verify that the publishing repository and intended artifacts are publicly reachable. Check visibility before a first release; describe a channel as available only after its actual release, installer, manual and enrolled package-manager path have been verified.
- **One version source.** Keep one version source of truth in the executable or package metadata, so that the tool, its tag and its changelog cannot disagree. A published immutable release cannot be altered, so a mismatch has to be caught before publication ([4.6](#46-publish-through-both-channels) says what a mistake then costs).
  - Verify that the candidate's `--version` output will match its tag.
  - From 1.0 onward, the first dated changelog entry must also match; before 1.0, review the consolidated baseline instead of expecting a version heading.
  - Any automated release workflow MUST reject a version/tag mismatch before building, signing, creating a draft, or publishing; a post-publication installation check is not an adequate backstop for an immutable release.
- **Immutable releases.** Require GitHub release immutability to be enabled for the publishing repository before creating a release, because downstream receivers may accept only immutable releases.
  - Check the live repository setting (for example, `gh api repos/OWNER/REPO/immutable-releases --jq .enabled` must return `true`) and verify the newly published release is immutable.
  - The setting is not retroactive: do not treat an older mutable release as eligible for an immutable-only receiver.
  - A failing or unavailable check blocks the release, rather than silently weakening a downstream receiver.

[Back to contents](#contents)

### 4.4 Align the public surface

- For a 0.x candidate, update the single Pre-1.0 baseline with the current command surface and notable behaviours and changes; do not add a per-release changelog section. For a 1.0+ candidate, add a dated entry using `Added`, `Changed`, `Fixed`, and `Removed` as applicable. The pre-1.0 baseline is not a substitute for that concrete 1.0+ entry.
- Compare the candidate executable's active `--help` and `--version`, the README command overview, user guides, completion guidance and generated Bash/Zsh definitions, the applicable changelog baseline or dated entry, and any physical manual. Keep shipped commands, options, defaults, installation paths, and compatibility behaviour aligned across these surfaces.
- Confirm the common root `help [command]`, `completion <shell>`, `diag`, and `doctor` routes in the candidate artifact; verify default diagnostics are safe to share, doctor is read-only, and any owned `repair` is preview-first with an explicit write path. Record legitimate absences of `init`, `bootstrap`, or `repair` instead of adding ceremony for parity.
- Where a release changes configuration or persisted state, document the current input shape, recognised legacy repair, internal-state migration, or rejection path in the canonical user reference.
- **Version fields in user-authored configuration.** Do not emit a schema/version field into newly written files while the input contract has one current shape.
  - Read a legacy versioned file only when its actual structure is recognised.
  - Offer an explicit, previewable repair that removes obsolete version metadata, and never rewrite on a read or silently prompt in a non-interactive run.
- **Generated output contracts.** For each generated output contract, use its own `v1` identity while pre-1.0, not an estate-wide version or `latest`, `pre-release`, or `0`; consumers should tolerate additive fields.
- A change in persisted state still requires a deliberate migration and tests.
- For a physical manual, update its date when appropriate, run `mandoc -T lint`, and inspect `mandoc -Tutf8 man/<tool>.1 | col -b` after a content or layout change.

[Back to contents](#contents)

### 4.5 Validate the candidate

When a shared delivery profile is declared, confirm `ki-repo-tools` reports every managed installer and packaging file exact before running repository-specific release gates. Profile conformance never substitutes for executing the installer against the candidate release.

- Run `ki repo audit --repo .` and resolve its applicable mechanical findings. Complete the judgment review for version alignment, CLI surface, manual distribution, and the companion formula.
- Run every native quality gate declared by the tool. A shell entrypoint runs ShellCheck and Bats; a package.json-bearing tool also follows `ki-engineering` for its build, lint, type, and test gates.
- Exercise changed command paths and error handling proportionately to risk. Confirm `--help` and `--version` from the candidate rather than an installed copy. For a completion change, generate Bash and Zsh definitions from the packaged executable, check that they reflect the current grammar, and verify their shell registration.
- Run the repository-native command inventory or equivalent focused parity tests for active help, completion, manual, and README routes. Treat a missing deterministic check as review work to improve rather than accepting a passing generic file-presence audit as semantic conformance.
- Verify the release installer and `--link` mode against disposable destinations. Examples must set both executable and manual destination overrides and invoke that exact installed executable and manual; an empty working directory alone does not redirect installation. When a physical manual exists, confirm that both installation paths publish or link it alongside the executable.

[Back to contents](#contents)

### 4.6 Publish through both channels

- Commit only the reviewed release artifacts, then create the matching `vX.Y.Z` tag and GitHub release. Do not tag an unverified or dirty candidate.
- Never move or recreate a published release tag or repair published assets in place. Correct the repository, verify a new candidate and publish a new version; a failed receiver handoff is retried through its owning distribution path.
- Carry the published tag to the tap for the formula's release URL, checksum, and tap-specific validation under the [Homebrew tap standard](standard-homebrew-tap.md). The formula change is the tap repository's own commit.
- **Tap automation.** Publication of an authorised, verified immutable release is standing authority for the enrolled tap to propose its matching formula update through its GitHub App; it need not ask the publisher again for the exact same downstream update. The tap, as the formula's owner, independently checks the version, URL, checksum and formula quality.
  - It may automatically merge only an exact, routine update when branch rules require passing formula checks and the App cannot bypass them.
  - A first-time formula, failed check, unexpected diff, or ambiguous release remains human-reviewed.
  - This policy does not authorise a local agent to push a receiving repository outside that automation.
- **Website dispatch.** After the validated formula reaches the tap's default branch, the tap owns dispatching its verified tool-release event to explicitly enrolled consumers.
  - An existing website entry may automatically accept an exact version-only update only when branch rules require its passing checks and the App cannot bypass them.
  - First-time entries, maturity changes, unexpected diffs, and consumers not enrolled in automation remain explicit receiver-owned handoffs.
  - The tool repository holds the shared release-App credentials only to mint a token scoped to the tap for its own release dispatch, and does not duplicate consumer-side validation.
  - Check the actual PR and merge outcome; a sent event is not a completed handoff.
- Verify a fresh release installation and the package-manager path where practical. Confirm that the released executable reports the tagged version and its manual resolves when one is shipped.

[Back to contents](#contents)

### 4.7 Record the outcome

- Retain the release commit, tag, GitHub release, and formula update as the durable per-release record, including during 0.x development. Keep a concise review packet with the candidate version, validation performed, and any deliberately deferred post-release follow-up.
- If a check cannot run, record the blocker and do not describe the release as fully verified. Route work outside this skill's boundary to its owner rather than adding a compatibility path here.

[Back to contents](#contents)

### 4.8 Ownership boundaries

- `ki-repo-tools` owns this checklist and the generic tool-repository release contract.
- `ki-engineering` owns the TypeScript/Bun toolchain checks when the repository has a `package.json`.
- The [Homebrew tap standard](standard-homebrew-tap.md) owns the companion formula and its publication checks.
- `ki-repo` owns repository configuration and GitHub settings; `ki-git` owns commit and tag hygiene.

[Back to contents](#contents)
