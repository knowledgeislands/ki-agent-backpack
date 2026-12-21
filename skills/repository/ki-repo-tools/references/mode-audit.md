---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode AUDIT — check a repository against the standard

_The audit sequence only; the container-not-contents split, the canonical shape and the capability rule are in [`SKILL.md`](../SKILL.md)._

The mechanical audit treats a missing or non-regular `docs/guides/developer/definition-of-done.md` or `releasing.md` as a FAIL. It verifies only their exact paths and safe file type; review their repository-defined contents against the shared checklists in the judgment pass.

1. **Identify the target.** Confirm the repo path (default: the cwd repo). Note the tool name (`<name>` from `tools-<name>`) and the primary bin file's language (its shebang).
2. **Run the mechanical checker.** `ki repo audit --repo <repo-path> --skill ki-repo-tools` covers the static container: `bin/` + exec bit (FAIL), `install.sh`, local release markers, `CHANGELOG.md`, CI workflow source, `tests/` or `src/tests/`, the capability conditionals (shell, `man/<tool>.1`, `package.json` → [`ki-engineering`](../../ki-engineering/SKILL.md)), and the qualified marker. It never executes the tool, installer, CI, or network validator. Capture the result verbatim; do not re-derive what it found.
3. **Run [`ki-repo`](../../../keystone/ki-repo/SKILL.md)'s audit too** for the standard files and GitHub settings. A TS/Bun tool (a `package.json` present) also runs `ki-engineering`'s audit.
4. **Do the judgment pass the script can't** — walk [rubric.md](rubric.md)'s **[J]** items:
   - **Developer guide alignment**: compare the local definition of done with [change readiness](standard-change-readiness.md) and the release guide with [release readiness](standard-release-readiness.md). Confirm they name shared owners and retain accurate local commands, destinations, risks and procedures without copying common policy. Check `AGENTS.md` for repeated guidance that belongs in a skill and duplicate local gate lists. A shared-checklist citation alone does not prove semantic alignment.
   - **`install.sh` robustness**: POSIX-ish, honours the target-dir and version env overrides, verifies the download, idempotent on re-run.
   - **Release candidate**: for a concrete release, work through [the release-readiness checklist](standard-release-readiness.md); otherwise, check the single version marker against the latest `vX.Y.Z` tag (`git tag`, `gh release list`). For 1.0+, also check the first dated changelog entry; for 0.x, review the consolidated baseline instead of comparing a version heading.
   - **Input and output contracts** ([4.9](standard-tool-repositories.md#49-input-and-output-contracts)): no schema/version metadata in newly written user configuration, only recognised legacy shapes read, explicit repair, a v1 identity per generated public contract before 1.0.
   - **CHANGELOG shape** ([4.5](standard-tool-repositories.md#45-versioning--releases)): one consolidated Pre-1.0 baseline during 0.x; dated semantic-version entries from 1.0 onward.
   - **Shared CLI surface** ([4.11](standard-tool-repositories.md#411-shared-cli-conventions)): `--help` succeeds and matches the shipped surface; statuses 0, 1 and 2; singular completion; owned syntax errors with usage before `--help`. Read the options against the [command-line conventions](standard-cli-conventions.md) and report a departure in flag letter, stream, exit status, colour or directory as advisory.
   - **Manual authoring** ([4.12](standard-tool-repositories.md#412-manual-authoring)): command groups match help, portable macros, a `\&` line after each `.SH` / `.SS`, and `mandoc -Tutf8 … | col -b` renders the intended spacing.
   - **Manual distribution**: where a physical manual exists, the release installer installs it and `--link` links it with the executable.
   - **Homebrew formula**: a companion `Formula/<name>.rb` exists in the tap as the second channel (audit the tap under [Homebrew tap](#homebrew-tap) below).
   - **One tool per repo**, or one tool family under the [standard's 4.1 exception](standard-tool-repositories.md#41-scope-container-not-contents); XDG for any config/state the tool writes.
5. **Report.** Group findings on the ladder: a missing or non-executable `bin/<tool>` is a **FAIL**; a missing `install.sh` / `CHANGELOG` / CI source / tests / capability gate is a **WARN**; runtime `--version`, release/tag, and executed CI checks are separate evidence for a human. Cite the rubric ID and the fix for each.

## Homebrew tap

_For a Homebrew tap, which runs only `TAP` and `CONFIG`; this sequence replaces the tool-repository steps above. Rules: the [Homebrew tap standard](standard-homebrew-tap.md)._

1. **Identify the target.** Confirm the tap path (default: the cwd repo): a `homebrew-<x>` repo with a `Formula/` directory.
2. **Run the mechanical checker.** `ki repo audit --skill ki-repo-tools --repo <tap-path>` checks static `Formula/` presence, per-formula class, fields, description style, versioned URL, the README table, and the `[skills.ki-repo-tools]` table.
3. **Also run `ki-repo`'s audit** (`ki repo audit --skill ki-repo --repo <tap-path>`: README, LICENSE, `.gitignore`, GitHub settings, security). The tap is clean only when both pass. It does **not** run `ki-engineering`, because a tap has no `package.json` toolchain.
4. **Keep package-manager evidence separate.** `TAP-7` is a judgment item and never runs Homebrew. `brew audit --strict`, `brew style`, and `brew test-bot` are not structural evidence: run them only in an explicitly authorised isolated diagnostic against the intended tap, and report unavailable evidence as unavailable, never as a structural PASS. Those commands resolve a formula **by name through the tapped clone** under `$(brew --repository)/Library/Taps/<owner>/homebrew-<x>/`, and `brew audit <path>` is disabled outright, so an unpushed or working-copy formula has no name to resolve. Either push the change first, or stage the single formula file into that clone, run the commands, and remove it afterwards — an untracked file left there collides with the tracked one on the next `brew update`. `brew style <path>` is the exception: it accepts a path and needs neither.
5. **Do the judgment pass the host cannot.** Walk the [rubric](rubric.md)'s **[J]** items:
   - **Meaningful test.** The `test do` exercises the installed binary doing its basic job on a small input in `testpath`, with an assertion on the result, not a placeholder. A test that only asserts on `--version` or `--help` output is weak: Homebrew's Cookbook calls it a bad test, though better than none, so report it unless the tool has no basic operation it can run offline.
   - **Honest install.** `def install` installs what the `tools-*` repo actually ships (`bin/<tool>`), and the `sha256` matches the tarball at `url`.
   - **Sourcing.** The `url` tag version matches `#{version}`; not a branch/HEAD.
   - **Table freshness.** Each README row's description + source link is correct, not a stale placeholder.
   - **CI backstop.** If local `brew` is unavailable, confirm a `brew test-bot` workflow runs the deep checks.
6. **Report.** Group on the ladder: no `Formula/` is a **FAIL**; a missing field, non-versioned URL, unlisted formula, unavailable/stale Homebrew validation, or `brew` finding is a **WARN**. Cite `Formula/<file>` and give the fix. Label each finding **spec** (Homebrew's, via `brew` or the Cookbook) or **shape** (this skill's tap convention) so a house preference is never presented as a Homebrew "MUST".
