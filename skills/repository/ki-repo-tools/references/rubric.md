---
ki-document-type: rubric@2026-11-17T00:55:00Z
---

<!-- GENERATED FILE: produced by `ki dev skill rubric`. Do not hand-edit; edit scripts/rubric/items/, then rerun `ki dev skill rubric <skill> --write`. -->

# Generated rubric — command-line tool repository structure and its Homebrew tap

> **Generated publication.** The TypeScript rubric items under `scripts/rubric/items/` are canonical. Edit those definitions, then rerun `ki dev skill rubric ki-repo-tools --write`.

Line-by-line criteria for auditing ki-repo-tools. Classifications are derived from item aspects: **[M]** mechanical, **[J]** judgment, **[M + J]** hybrid, and **[M-heuristic + J]** hybrid with heuristic mechanical evidence. Sources are cited as declared by each canonical item.

## Contents

- [RUBRIC — Generated rubric publication](#rubric--generated-rubric-publication)
- [TOOL — tool repository](#tool--tool-repository)
- [SHELL — shell capabilities](#shell--shell-capabilities)
- [LANG — language capabilities](#lang--language-capabilities)
- [COMP — completion capabilities](#comp--completion-capabilities)
- [MAN — manual capabilities](#man--manual-capabilities)
- [CONFIG — configuration](#config--configuration)
- [SHARED — Shared delivery projection](#shared--shared-delivery-projection)
- [ASSEMBLE — assembled artefacts](#assemble--assembled-artefacts)
- [TAP — tap structure](#tap--tap-structure)

## RUBRIC — Generated rubric publication

→ [standard](../../../keystone/ki-skills/references/standard-rubric-authoring.md)

The tracked readable rubric is the exact publication of the structured catalogue.

- **RUBRIC-1 [M] — structured catalogue publication is exact** — A structured catalogue tracks `references/rubric.md` as its exact generated publication. The host supplies only validated publication evidence: a missing or differing file is a FAIL; during CONFORM this item requests the host-owned derived write without choosing its path or bytes. (../../../keystone/ki-skills/references/standard-rubric-authoring.md#414-generated-rubric-publication)
  - _Remediation:_ automatic

## TOOL — tool repository

→ [standard](standard-tool-repositories.md)

Layout, executable, distribution, versioning, and judgment criteria.

- **TOOL-BIN [M] — Tool executable** — `bin/`, or in a tool family each `packages/<tool>/bin/`, exists and holds at least one physical file. (standard-tool-repositories.md)
  - _Remediation:_ diagnostic — Correct the evidenced tool-repository issue through the responsible maintainer; hosted conform does not infer tool, release, or documentation semantics.
- **TOOL-EXEC [M] — Executable bit** — Every physical `bin/<file>`, or a tool family's `packages/<tool>/bin/<file>`, carries the executable bit. (standard-tool-repositories.md)
  - _Remediation:_ automatic
- **TOOL-SCOPE [J] — One command** — The repository contains genuinely one tool rather than distinct commands, or one tool family behind a front command under the standard's 4.1 exception. (standard-tool-repositories.md)
  - _Evidence scope:_ The target command-line tool repository and the evidence named by this criterion.
  - _Review prompt:_ The repository contains genuinely one tool rather than distinct commands, or one tool family behind a front command under the standard's 4.1 exception.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tool repository through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TOOL-XDG [J] — XDG storage** — The tool follows the XDG Base Directory specification for config, state, and cache. (standard-tool-repositories.md)
  - _Evidence scope:_ The target command-line tool repository and the evidence named by this criterion.
  - _Review prompt:_ The tool follows the XDG Base Directory specification for config, state, and cache.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tool repository through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TOOL-SCHEMA [J] — Input and output contracts** — New user-authored configuration omits schema metadata; only recognised legacy shapes are read or explicitly repaired. Generated public contracts each identify v1 before 1.0, while private persisted-state migrations retain their needed markers. (standard-tool-repositories.md)
  - _Evidence scope:_ The target command-line tool repository and the evidence named by this criterion.
  - _Review prompt:_ New user-authored configuration omits schema metadata; only recognised legacy shapes are read or explicitly repaired. Generated public contracts each identify v1 before 1.0, while private persisted-state migrations retain their needed markers.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tool repository through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TOOL-INSTALL [M] — Installer executable** — `install.sh` is a physical executable file. (standard-tool-repositories.md)
  - _Remediation:_ automatic
- **TOOL-INSTALL-QUALITY [J] — Installer quality** — The installer is POSIX-ish, honours overrides, verifies downloads, and is idempotent. (standard-tool-repositories.md)
  - _Evidence scope:_ The target command-line tool repository and the evidence named by this criterion.
  - _Review prompt:_ The installer is POSIX-ish, honours overrides, verifies downloads, and is idempotent.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tool repository through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TOOL-VERSION [J] — Version flag** — The tool's `--version` runs and prints its version, checked by an isolated opt-in run; this static audit never executes the tool. (standard-tool-repositories.md)
  - _Evidence scope:_ The target command-line tool repository and the evidence named by this criterion.
  - _Review prompt:_ The tool's `--version` runs and prints its version, checked by an isolated opt-in run; this static audit never executes the tool.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tool repository through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TOOL-VERSION-SOURCE [M-heuristic + J] — Version source** — The version marker has one source of truth aligned with the latest tag; from 1.0 onward, the first dated changelog entry agrees too. (standard-tool-repositories.md)
  - _Remediation:_ diagnostic — Release the marked version as its vX.Y.Z tag, or bring package.json back to the latest released tag, through the responsible maintainer; fetch tags first when the local clone may be stale.
  - _Evidence scope:_ The tool version marker, its copies and the release tags.
  - _Review prompt:_ Is the version marker the single source the tool prints, with no second copy that can drift from it?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tool repository through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TOOL-RELEASE-MARKERS [M] — Release marker alignment** — From package version 1.0.0 onward, package.json and the first dated CHANGELOG.md release marker agree. (standard-tool-repositories.md)
  - _Remediation:_ diagnostic — Correct the evidenced tool-repository issue through the responsible maintainer; hosted conform does not infer tool, release, or documentation semantics.
- **TOOL-CHANGELOG [M] — Changelog presence** — `CHANGELOG.md` is a physical regular file. (standard-tool-repositories.md)
  - _Remediation:_ diagnostic — Correct the evidenced tool-repository issue through the responsible maintainer; hosted conform does not infer tool, release, or documentation semantics.
- **TOOL-DEVELOPER-GUIDES [M] — Developer delivery guides** — `docs/guides/developer/definition-of-done.md` and `docs/guides/developer/releasing.md` are physical regular files; their content remains repository-defined. (standard-tool-repositories.md)
  - _Remediation:_ diagnostic — Correct the evidenced tool-repository issue through the responsible maintainer; hosted conform does not infer tool, release, or documentation semantics.
- **TOOL-GUIDE-ALIGNMENT [J] — Developer guide alignment** — The local definition of done and release guide name the shared readiness checklists and retain executable tool-specific commands, destinations, risks and handoffs. AGENTS.md and guides route common policy to its skill owner rather than duplicate it, and other local documents link to one canonical verification command list. (standard-tool-repositories.md)
  - _Evidence scope:_ The target command-line tool repository and the evidence named by this criterion.
  - _Review prompt:_ The local definition of done and release guide name the shared readiness checklists and retain executable tool-specific commands, destinations, risks and handoffs. AGENTS.md and guides route common policy to its skill owner rather than duplicate it, and other local documents link to one canonical verification command list.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tool repository through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TOOL-CHANGELOG-FORMAT [M + J] — Changelog format** — Before 1.0, the changelog has one consolidated Pre-1.0 command and behaviour baseline, not per-release 0.x entries; from 1.0 onward, it has dated release entries. (standard-tool-repositories.md)
  - _Remediation:_ diagnostic — Before 1.0, fold the 0.x release sections into one ## Pre-1.0 baseline; from 1.0 onward, date the top release entry. The maintainer authors the consolidated text.
  - _Evidence scope:_ The tool CHANGELOG.md against its current command surface.
  - _Review prompt:_ Is the pre-1.0 baseline a consolidated account of the current surface, with no pending work labelled Unreleased or as an in-progress 1.0 release, and do 1.0+ entries group changes in Keep a Changelog style?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tool repository through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TOOL-CLI [J] — Shared CLI conventions** — Root help [command], completion <shell>, share-safe diag, and read-only doctor keep their distinct roles. Diagnostics share factual execution context with proven or unknown installation provenance; doctor reports checked scope, verdict and pass/warn/fail/skipped counts without implying package freshness. Tables adapt to terminals while preserving values and plain redirected output. Owned repair is preview-first with an explicit write path; init and bootstrap appear only where meaningful. Help, completion, manual, README, guides, changelog, errors, and exit status agree, with isolated native tests covering diagnostic redaction, provenance, health counts, table layout and repeatable command relationships. (standard-tool-repositories.md)
  - _Evidence scope:_ The target command-line tool repository and the evidence named by this criterion.
  - _Review prompt:_ Root help [command], completion <shell>, share-safe diag, and read-only doctor keep their distinct roles. Diagnostics share factual execution context with proven or unknown installation provenance; doctor reports checked scope, verdict and pass/warn/fail/skipped counts without implying package freshness. Tables adapt to terminals while preserving values and plain redirected output. Owned repair is preview-first with an explicit write path; init and bootstrap appear only where meaningful. Help, completion, manual, README, guides, changelog, errors, and exit status agree, with isolated native tests covering diagnostic redaction, provenance, health counts, table layout and repeatable command relationships.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tool repository through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TOOL-CI [M] — CI workflow** — At least one physical workflow YAML file is present. (standard-tool-repositories.md)
  - _Remediation:_ diagnostic — Correct the evidenced tool-repository issue through the responsible maintainer; hosted conform does not infer tool, release, or documentation semantics.
- **TOOL-TAP [J] — Companion formula** — A companion Homebrew formula exists in the governed tap. (standard-tool-repositories.md)
  - _Evidence scope:_ The target command-line tool repository and the evidence named by this criterion.
  - _Review prompt:_ A companion Homebrew formula exists in the governed tap.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tool repository through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TOOL-TESTS [M] — Test directory** — A physical `tests/` or `src/tests/` directory is present. (standard-tool-repositories.md)
  - _Remediation:_ diagnostic — Correct the evidenced tool-repository issue through the responsible maintainer; hosted conform does not infer tool, release, or documentation semantics.
- **TOOL-ENGINEERING [M + J] — Engineering declaration** — A package.json-bearing repository declares ki-engineering. (standard-tool-repositories.md)
  - _Remediation:_ guarded — Declare [skills.ki-engineering] in .ki.toml through the repository owner’s configuration decision, or remove a package.json that is not a TS/Bun toolchain, then rerun the audit.
  - _Evidence scope:_ The physical .ki.toml and the root package.json.
  - _Review prompt:_ Where the declaration is missing, is the package.json a TS/Bun toolchain the owner means ki-engineering to govern, or incidental metadata to remove?
  - _Outcomes:_ conforming; configuration revision; exclusion
  - _Conforming guidance:_ Add the declaration only through the repository owner’s configuration decision; do not infer activation from package.json alone.
- **TOOL-LANGUAGE [J] — Other-language toolchain** — A non-shell, non-JavaScript tool wires its own lint and test toolchain into CI. (standard-tool-repositories.md)
  - _Evidence scope:_ The target command-line tool repository and the evidence named by this criterion.
  - _Review prompt:_ A non-shell, non-JavaScript tool wires its own lint and test toolchain into CI.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tool repository through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TOOL-RELEASE-CHECK [J] — Release alignment** — Version markers, tags, and releases agree; a pre-1.0 changelog baseline reflects the current surface, and a 1.0+ dated entry names the release. (standard-tool-repositories.md)
  - _Evidence scope:_ The target command-line tool repository and the evidence named by this criterion.
  - _Review prompt:_ Version markers, tags, and releases agree; a pre-1.0 changelog baseline reflects the current surface, and a 1.0+ dated entry names the release.
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tool repository through its responsible maintainer, record a named gap, or record an explicit justified exclusion.

## SHELL — shell capabilities

→ [standard](standard-tool-repositories.md)

Shell-specific CI and test requirements.

- **SHELL-LINT [M] — Shell lint CI** — Shell entrypoints have a physical CI workflow that references shellcheck. (standard-tool-repositories.md)
  - _Remediation:_ diagnostic — Add or correct the shellcheck CI evidence through the repository’s maintained workflow.
- **SHELL-TEST [M] — Shell test CI** — Shell entrypoints have a physical Bats suite referenced by CI. (standard-tool-repositories.md)
  - _Remediation:_ diagnostic — Add or correct the Bats suite and CI evidence through the repository’s maintained test workflow.
- **SHELL-FATAL [M] — Fatal Bats assertions** — Every `[[ ]]` or `!` assertion in a shell entrypoint repository’s `tests/*.bats` suite ends `|| false`, because under macOS Bash 3.2 such an assertion failing in the middle of a test does not fail it. (standard-tool-repositories.md)
  - _Remediation:_ diagnostic — Append `|| false` to each reported assertion, then run the suite and correct any latent failure it exposes.
- **SHELL-HOOK [M] — Shell commit gate** — Where a shell entrypoint repository commits `.githooks/pre-commit`, the hook runs `shellcheck` and `bash -n` over the staged shell files and `mandoc -T lint` over the staged manual pages, all check-only, and runs no `bats` suite, `ki repo audit`, conform, repair, `--fix` or `--write`, which belong to the manual gate and CI. `ki-repo` HOOK-1 owns whether the hook exists and HOOK-4 its canonical text. (standard-tool-repositories.md)
  - _Remediation:_ diagnostic — Copy the canonical pre-commit from the matching `assets/githooks/` package variant, then rerun the audit.

## LANG — language capabilities

→ [standard](standard-tool-repositories.md)

Language toolchain deferral.

- **LANG-DEFER [M] — package.json is a regular file; its toolchain defers** — A `package.json`, where present, is a physical regular file; lint and test for it defer to ki-engineering, so this item reports its presence and decides only its safety. (standard-tool-repositories.md)
  - _Remediation:_ diagnostic — Route package toolchain concerns to ki-engineering; this tool rubric does not infer language-specific lint or test changes.

## COMP — completion capabilities

→ [standard](standard-tool-repositories.md)

Portable Bash and Zsh completion output, integration, and ownership.

- **COMP-SURFACE [J] — Completion command surface** — The CLI exposes exactly one documented root completion <shell> action; it accepts bash and zsh, prints only the selected definition to standard output, and rejects unsupported shells as owned invalid syntax. (standard-tool-repositories.md)
  - _Evidence scope:_ The CLI completion command, its supported shells, output, and invalid-input behaviour.
  - _Review prompt:_ The CLI exposes exactly one documented root completion <shell> action; it accepts bash and zsh, prints only the selected definition to standard output, and rejects unsupported shells as owned invalid syntax.
  - _Outcomes:_ conforming; surface revision required; compatibility decision required
  - _Conforming guidance:_ Revise the documented completion surface and its validation tests, or record the owning compatibility decision before changing command behaviour.
- **COMP-INTEGRATION [J] — Completion integration** — The Bash definition registers the executable with complete; the Zsh definition is an autoloadable _<tool> artifact with #compdef and compdef registration that does not invoke itself while loading. Tests cover both emitted forms and Zsh registration under compinit. (standard-tool-repositories.md)
  - _Evidence scope:_ The emitted Bash and Zsh completion definitions and their integration tests.
  - _Review prompt:_ The Bash definition registers the executable with complete; the Zsh definition is an autoloadable _<tool> artifact with #compdef and compdef registration that does not invoke itself while loading. Tests cover both emitted forms and Zsh registration under compinit.
  - _Outcomes:_ conforming; definition revision required; test evidence required
  - _Conforming guidance:_ Correct the emitted definition and add or update the shell integration evidence without changing user persistence ownership.
- **COMP-OWNERSHIP [J] — Completion persistence ownership** — The tool does not edit shell startup files or personal completion directories. A shell configuration, package manager, or configuration manager persists the generated artifact and arranges fpath before compinit for Zsh. (standard-tool-repositories.md)
  - _Evidence scope:_ The tool installer and the shell, package-manager, or configuration-manager persistence boundary.
  - _Review prompt:_ The tool does not edit shell startup files or personal completion directories. A shell configuration, package manager, or configuration manager persists the generated artifact and arranges fpath before compinit for Zsh.
  - _Outcomes:_ conforming; ownership correction required; integration decision required
  - _Conforming guidance:_ Keep persistent shell configuration outside the tool installer and route any integration change to its owning shell or configuration layer.

## MAN — manual capabilities

→ [standard](standard-tool-repositories.md)

Man-page linting requirements.

- **MAN-LINT [M] — Manual lint CI** — A physical man/<tool>.1 page has CI that runs mandoc -T lint, directly or through the native task runner. (standard-tool-repositories.md)
  - _Remediation:_ diagnostic — Add or correct the mandoc CI gate through the repository’s maintained release workflow.
- **MAN-INSTALL [J] — Manual distribution** — A shipped physical man page is installed by the release installer and linked with the executable by its --link mode. (standard-tool-repositories.md)
  - _Evidence scope:_ The shipped manual page, release installer, and executable link mode.
  - _Review prompt:_ A shipped physical man page is installed by the release installer and linked with the executable by its --link mode.
  - _Outcomes:_ conforming; installer revision required; distribution decision required
  - _Conforming guidance:_ Align the installer and link behaviour with the shipped manual, or record the release-distribution decision that changes the supported path.
- **MAN-SURFACE [J] — Manual command surface** — A physical manual stays aligned with CLI help and uses the tool’s command-group vocabulary in its SYNOPSIS. (standard-tool-repositories.md)
  - _Evidence scope:_ The physical manual, CLI help, and documented command-group vocabulary.
  - _Review prompt:_ A physical manual stays aligned with CLI help and uses the tool’s command-group vocabulary in its SYNOPSIS.
  - _Outcomes:_ conforming; manual revision required; CLI vocabulary decision required
  - _Conforming guidance:_ Revise the manual or CLI help so the SYNOPSIS and command vocabulary agree, or record the governing vocabulary decision.
- **MAN-GUIDANCE [J] — Manual installation and completion guidance** — A physical manual documents the supported release and local-development installation paths, including manual installation or linking, and identifies the canonical completion action without assigning shell-startup mutation to the tool installer. (standard-tool-repositories.md)
  - _Evidence scope:_ The physical manual’s installation and completion guidance.
  - _Review prompt:_ A physical manual documents the supported release and local-development installation paths, including manual installation or linking, and identifies the canonical completion action without assigning shell-startup mutation to the tool installer.
  - _Outcomes:_ conforming; guidance revision required; ownership decision required
  - _Conforming guidance:_ Update the manual’s supported installation and completion guidance while retaining the shell-startup ownership boundary.
- **MAN-STYLE [M + J] — Manual source and layout** — A physical manual uses portable roff macros, documents each configuration format canonically in FILES, uses a literal \& after each .SH / .SS, uses .PP only before prose, and receives a rendered-spacing inspection after mandoc lint. (standard-tool-repositories.md)
  - _Remediation:_ automatic
  - _Evidence scope:_ The physical manual source, its roff macros, FILES section, and rendered spacing inspection.
  - _Review prompt:_ A physical manual uses portable roff macros, documents each configuration format canonically in FILES, uses a literal \& after each .SH / .SS, uses .PP only before prose, and receives a rendered-spacing inspection after mandoc lint.
  - _Outcomes:_ conforming; manual layout revision required; rendered inspection required
  - _Conforming guidance:_ Correct the roff source and FILES documentation, then inspect rendered spacing in addition to passing mandoc lint.

## CONFIG — configuration

→ [standard](standard-tool-repositories.md)

Applicability marker and validate-down keys.

- **CONFIG-1 [M] — Opt-in marker and delivery profile** — A qualified `ki-repo-tools` marker is present and any delivery-profile keys are validated down. (standard-tool-repositories.md)
  - _Remediation:_ automatic

## SHARED — Shared delivery projection

→ [standard](standard-tool-shared-code.md#43-managed-delivery-profile-contract)

Optional digested installer and release-packaging profiles.

- **SHARED-1 [M] — Declared tool delivery projection** — An optional declared delivery profile renders exact installer and packaging files from digested skill-owned templates while preserving repository-owned release seams. (standard-tool-shared-code.md#43-managed-delivery-profile-contract)
  - _Remediation:_ automatic

## ASSEMBLE — assembled artefacts

→ [standard](standard-tool-repositories.md)

Committed artefacts assembled from repository sources.

- **ASSEMBLE-1 [M] — Assembled artefact matches its sources** — Each artefact declared under `[[skills.ki-repo-tools.assembled]]` passes its git-tracked executable check, contained in the repository after resolving symlinks and run without a shell under a 60-second timeout in a disposable checkout of the Git index. The declaration, checker, artefact and sources are read from that same index, so unstaged edits cannot conceal a staged mismatch. Findings cover the declaration, checker, artefact and each source for the focused staged audit. Not applicable where nothing is declared. (standard-tool-repositories.md)
  - _Remediation:_ diagnostic — Reassemble the artefact with the repository’s own command, stage it with its sources, then rerun the audit.

## TAP — tap structure

→ [standard](standard-homebrew-tap.md)

A Homebrew tap’s formula layout, commit gate, static source evidence, and judgment review of its correctness.

- **TAP-1 [M] — formula directory** — `Formula/` exists and contains at least one Ruby formula. (standard-homebrew-tap.md)
  - _Remediation:_ diagnostic — Correct the tap formula or release evidence through the responsible maintainer; hosted conform does not infer release or package semantics.
- **TAP-2 [M] — formula class** — Each formula has a `class <Camel> < Formula` declaration. (standard-homebrew-tap.md)
  - _Remediation:_ diagnostic — Correct the tap formula or release evidence through the responsible maintainer; hosted conform does not infer release or package semantics.
- **TAP-3 [M] — formula fields** — Each formula has the required metadata, install method, and test block. (standard-homebrew-tap.md)
  - _Remediation:_ diagnostic — Correct the tap formula or release evidence through the responsible maintainer; hosted conform does not infer release or package semantics.
- **TAP-4 [M] — formula description style** — Formula descriptions are no more than 80 characters and do not start with an article. (standard-homebrew-tap.md)
  - _Remediation:_ diagnostic — Correct the tap formula or release evidence through the responsible maintainer; hosted conform does not infer release or package semantics.
- **TAP-5 [M] — versioned source URLs** — Formula URLs use a tagged-release tarball rather than a branch or HEAD. (standard-homebrew-tap.md)
  - _Remediation:_ diagnostic — Correct the tap formula or release evidence through the responsible maintainer; hosted conform does not infer release or package semantics.
- **TAP-6 [M] — formula discoverability** — README.md lists every formula by name. (standard-homebrew-tap.md)
  - _Remediation:_ diagnostic — Correct the tap formula or release evidence through the responsible maintainer; hosted conform does not infer release or package semantics.
- **TAP-7 [J] — Homebrew audit** — Each formula passes Homebrew's style and strict audit, an isolated opt-in diagnostic; this static audit never executes Homebrew. (standard-homebrew-tap.md)
  - _Evidence scope:_ The Homebrew tap, its formulae, release evidence, and CI configuration.
  - _Review prompt:_ Does each formula pass Homebrew's style and strict audit, checked by an isolated opt-in `brew style` and `brew audit --strict` run outside this static audit?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tap through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TAP-HOOK [M] — check-only tap commit gate** — Where a committed `.githooks/pre-commit` exists, it runs `ruby -wc` over the staged Ruby files and otherwise only fast check-only staged lints: no `ki repo audit`, `ki repo conform`, `ki repo repair`, `--fix` or `--write`. The full `ki repo audit` runs in CI. `ki-repo` HOOK-1 owns whether the hook exists and HOOK-4 its canonical text. (standard-homebrew-tap.md)
  - _Remediation:_ diagnostic — Copy the canonical pre-commit from `assets/githooks/ki-repo-homebrew-tap/`, then rerun the audit.
- **TAP-J1 [J] — tap naming** — The repository name follows Homebrew tap naming conventions. (standard-homebrew-tap.md)
  - _Evidence scope:_ The Homebrew tap, its formulae, release evidence, and CI configuration.
  - _Review prompt:_ Does the repository name follow the `homebrew-<name>` convention without an unsafe rename?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tap through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TAP-J2 [J] — meaningful formula test** — Each `test do` block exercises an installed binary rather than a placeholder. (standard-homebrew-tap.md)
  - _Evidence scope:_ The Homebrew tap, its formulae, release evidence, and CI configuration.
  - _Review prompt:_ Does each formula test run the installed binary on its basic job with a meaningful assertion, not only `--version` or `--help`?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tap through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TAP-J3 [J] — install correctness** — Each install block installs the artefact the tool actually ships. (standard-homebrew-tap.md)
  - _Evidence scope:_ The Homebrew tap, its formulae, release evidence, and CI configuration.
  - _Review prompt:_ Does each `def install` block install the artefact the tool actually ships?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tap through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TAP-J4 [J] — source integrity** — Checksums and release tags correspond to the declared source archive. (standard-homebrew-tap.md)
  - _Evidence scope:_ The Homebrew tap, its formulae, release evidence, and CI configuration.
  - _Review prompt:_ Do each source URL, version, and checksum correspond to the intended release archive?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tap through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TAP-J5 [J] — fresh README entries** — README formula rows have accurate descriptions and source links. (standard-homebrew-tap.md)
  - _Evidence scope:_ The Homebrew tap, its formulae, release evidence, and CI configuration.
  - _Review prompt:_ Are README formula rows complete, current, and accurate?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tap through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
- **TAP-J6 [J] — CI Homebrew coverage** — Tap CI runs `brew test-bot` when local Homebrew is unavailable. (standard-homebrew-tap.md)
  - _Evidence scope:_ The Homebrew tap, its formulae, release evidence, and CI configuration.
  - _Review prompt:_ When local Homebrew is unavailable, does CI run the appropriate Homebrew test-bot checks?
  - _Outcomes:_ conforming; gap; exclusion
  - _Conforming guidance:_ Revise the tap through its responsible maintainer, record a named gap, or record an explicit justified exclusion.
