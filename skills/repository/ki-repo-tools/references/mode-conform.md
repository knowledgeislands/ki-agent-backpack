---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode CONFORM — bring an existing tool repository up to standard

Missing developer delivery guides remain report-only: author repository-specific procedures at `docs/guides/developer/definition-of-done.md` and `docs/guides/developer/releasing.md`. CONFORM does not invent or standardise their contents.

_On-demand procedure for `ki-repo-tools` CONFORM. The hosted catalogue owns its bounded executable-bit and configuration-marker actions; this procedure coordinates the judgment repairs and sibling skills that remain outside that transaction._

1. Run **AUDIT** first, so changes begin from a known gap list.
2. Run `ki repo conform --repo <repo-path> --skill ki-repo-tools`. The host may set executable bits on verified physical `bin/*` files and `install.sh`, and append `[skills.ki-repo-tools]` to an existing physical, parseable `.ki.toml`. Repeated item requests coalesce into bounded commands and one configuration draft.
3. Fix report-only gaps by adapting the `tools-mgit` reference rather than inventing:
   - Missing `install.sh` → adapt the `REPO`, `<TOOL>_INSTALL_DIR` / `<TOOL>_VERSION` overrides, and download → verify → install flow.
   - Missing `--version` → add one version marker literal and the `--version`/`-V` case.
   - User-authored configuration → write the one current unversioned shape, accept only recognised legacy structures, and offer an explicit previewed repair. Keep private persisted-state migration markers intact unless a tested migration changes them; identify each generated public contract as v1 before 1.0.
   - Missing `CHANGELOG.md` → before 1.0, seed one consolidated Pre-1.0 command and behaviour baseline; from 1.0 onward, seed dated semantic-version release entries.
   - A physical manual → add a `mandoc -T lint man/<tool>.1` CI gate and ensure both release and `--link` installation publish it alongside the executable.
   - Missing shared CLI behaviour → make `--help` succeed; use statuses 0 (success), 1 (operational error), and 2 (invalid owned syntax); expose one documented `completion <shell>` action at a stable path; and return a namespaced error plus usage for invalid owned syntax, including when `--help` is also present.
   - Missing or unsafe completion integration → emit Bash source that registers the executable with `complete`, and Zsh source as an autoloadable `_<tool>` artifact that registers through `compdef` without calling itself. Test the emitted definitions and Zsh registration under `compinit`; leave persistence and shell startup to the user's configuration layer.
   - A physical manual with an unclear layout → use the portable roff macro set, insert `\&` after each `.SH` / `.SS`, then inspect `mandoc -Tutf8 man/<tool>.1 | col -b` after lint passes.
   - Missing CI / shellcheck / Bats → adapt `.github/workflows/ci.yml` and the matching test suite.

4. For a TS/Bun tool, run [`ki-engineering`](../../ki-engineering/SKILL.md) CONFORM for its toolchain and ensure its qualified declaration is present.
5. Re-run the `ki-repo-tools` and [`ki-repo`](../../../keystone/ki-repo/SKILL.md) audits until clean; a shell tool should also be shellcheck-clean and Bats-green locally.

## Homebrew tap

_For a Homebrew tap. The host publishes no tap repair; formula, README, checksum, marker and repository work remain explicit._

**Precondition:** Run [Mode AUDIT](mode-audit.md) first so every change starts from a known gap list.

1. **Repair formula and README gaps deliberately.** Copy from the healthiest existing formula rather than inventing: add missing formula fields, shorten or de-article a `desc`, repoint a `url` at a tagged-release tarball, recompute its `sha256` explicitly (`curl -sL <url> | shasum -a 256`), and add the formula's row to the README `## Formulae` table. Where the README lacks the advisory [Standard Readme](https://github.com/RichardLitt/standard-readme) shape the standard describes — Install, Usage, Contributing, License around that table — propose it as an explicit README edit, never as an automatic repair.
2. **Fix the declaration by hand.** After `ki-repo` has established a regular `.ki.toml`, set `primary_shape = "ki-repo-homebrew-tap"` under `[skills.ki-repo]` and add a keyless `[skills.ki-repo-tools]` table, removing any `[skills.ki-repo-homebrew-tap]` table left from before the fold (`ki-repo` `STRUCT-2`). The host proposes no tap write; missing, malformed, symlinked, or otherwise unsafe configuration remains report-only.
3. **Conform the repository layer separately.** Run `ki repo conform --skill ki-repo --repo <tap-path>` for repo-level files and settings.
4. **Keep Homebrew validation external.** Hosted AUDIT never runs `brew style` or `brew audit --strict`. Obtain package-manager results only through an explicitly authorized isolated diagnostic; do not treat stale, unavailable, or different-source output as evidence for this checkout.
5. **Verify.** Re-run AUDIT until its mechanical findings are clean. Do not hand off while `brew` reports issues.
