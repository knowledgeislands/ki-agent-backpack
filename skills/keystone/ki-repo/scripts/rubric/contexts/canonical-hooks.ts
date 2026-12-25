/**
 * The canonical committed hooks, one pair per `primary_shape` and package presence, composed in a fixed order from
 * the `ki-repo` frame and the block each shape skill's standard declares. `HOOK-4` compares each committed hook with
 * this text byte for byte, and `ki dev skill generate ki-repo` publishes it as each shape skill's worked example under
 * `assets/githooks/`, so a repository copies it exactly and a later composer finds it already canonical.
 *
 * Content is fast check-only lint, format and message checks over what is staged, quiet on success and offline: no
 * `ki repo audit`, conform, repair or fix, no `--fix` or `--write`, no test suite, whole-project type check, build or
 * network fetch. The full `ki repo audit` runs in CI. There is no
 * extension point; a repository-specific check that is fast and check-only becomes a line of its shape's block here.
 *
 * Every shape's `pre-commit` ends, and its `pre-push` consists of (after the Git LFS hand-off, which acts only where `.gitattributes` names `filter=lfs`), the placement check: where the repository's
 * `.ki.toml` declares `visibility = "public"`, it refuses a report, an earlier copy of a work package and a name from
 * another territory's private list, which it reads only from the Cairn store that Cairn's own `config.toml` names.
 */
import type { RepositoryShape } from './shapes.ts'

export type HookName = 'pre-commit' | 'commit-msg' | 'pre-push'
export type HookVariant = 'package' | 'no-package'
export type CanonicalHooks = Readonly<Record<HookName, string>>

/** What a shape adds after the common staged lint: its own check-only lines. */
type ShapeBlock = {
  /** External tools the lines call, tested in the refusal. */
  readonly tools: readonly string[]
  readonly lines: readonly string[]
}

type ShapeHooks = { readonly owner: string; readonly package: ShapeBlock; readonly 'no-package': ShapeBlock } | null

const NONE: ShapeBlock = { tools: [], lines: [] }
const both = (owner: string, block: ShapeBlock): ShapeHooks => ({ owner, package: block, 'no-package': block })

// `ki-repo-tools`: staged shell files by name or shebang, and staged manual pages.
const SHELL_LINES = [
  '# Staged shell files, by name or by a sh or bash shebang, and staged manual pages (ki-repo-tools SHELL-HOOK).',
  'staged_shell() {',
  '  git diff --cached --name-only --diff-filter=ACMR | while IFS= read -r path; do',
  '    case "$path" in',
  '      *.sh | *.bash) printf \'%s\\n\' "$path" ;;',
  '      *) if head -n 1 -- "$path" 2>/dev/null | grep -Eq \'^#!.*[/ ](ba)?sh([[:space:]]|$)\'; then printf \'%s\\n\' "$path"; fi ;;',
  '    esac',
  '  done',
  '}',
  'shell_files="$(staged_shell)" || exit 1',
  'if [ -n "$shell_files" ]; then',
  "  printf '%s\\n' \"$shell_files\" | tr '\\n' '\\0' | xargs -0 shellcheck || exit 1",
  '  printf \'%s\\n\' "$shell_files" | while IFS= read -r path; do bash -n "$path" || exit 1; done || exit 1',
  'fi',
  "git diff --cached --name-only --diff-filter=ACMR -z -- 'man/*.[1-9]' | xargs -0 -r mandoc -T lint || exit 1"
]

const RUBY_LINES = [
  '# Staged Ruby, syntax-checked with warnings (ki-repo-tools TAP-HOOK).',
  "git diff --cached --name-only --diff-filter=ACMR -z -- '*.rb' | xargs -0 -r -n 1 ruby -wc >/dev/null || exit 1"
]

/** Every repository shape's hooks; `null` is a shape that declares no hook. */
export const SHAPE_HOOKS: Readonly<Record<RepositoryShape, ShapeHooks>> = {
  'ki-repo-project': both('ki-repo', NONE),
  'ki-repo-mcp': both('ki-repo-mcp', NONE),
  'ki-repo-website': both('ki-repo-website', NONE),
  'ki-repo-kb': both('ki-repo-kb', NONE),
  'ki-repo-backpack': both('ki-repo-backpack', NONE),
  'ki-repo-homebrew-tap': both('ki-repo-tools', { tools: ['ruby'], lines: RUBY_LINES }),
  'ki-repo-tools': both('ki-repo-tools', { tools: ['shellcheck', 'bash', 'mandoc'], lines: SHELL_LINES }),
  'ki-repo-dotfiles-chezmoi': null
}

// `ki-engineering` SCR-11: check-only staged lints through lint-staged, then check-only Syncpack, then Commitlint.
const PACKAGE_TOOLS = ['lint-staged', 'syncpack', 'biome', 'rumdl']
const PACKAGE_LINES = ['lint-staged --quiet --no-stash || exit 1', 'syncpack format --check || exit 1']
// `ki-authoring` MD-hook: staged Markdown where no package runs lint-staged.
const MARKDOWN_LINES = [
  '# Staged Markdown, checked where it stands (ki-authoring MD-hook).',
  "git diff --cached --name-only --find-renames=100% --diff-filter=ACM -z -- '*.md' | xargs -0 -r rumdl check --quiet -- || exit 1"
]

const REFUSAL_TAIL = (hook: HookName): string[] => [
  `  echo "${hook}: do not bypass with --no-verify; a gate that cannot run is unknown, not a pass." >&2`,
  '  exit 1',
  'fi'
]

// One tool is tested directly; several are collected so the refusal names every missing one at once.
const refusal = (hook: HookName, tools: readonly string[], packaged: boolean): string[] => {
  if (tools.length === 0) return []
  const where = packaged ? 'missing from node_modules/.bin' : 'not on PATH'
  const remedy = packaged
    ? `  echo "${hook}: run \\\`bun install\\\` in $root, then commit again." >&2`
    : `  echo "${hook}: install ${tools.length === 1 ? 'it' : 'them'}, then commit again." >&2`
  if (tools.length === 1)
    return [
      packaged
        ? `if [ ! -x "$root/node_modules/.bin/${tools[0]}" ]; then`
        : `if ! command -v ${tools[0]} >/dev/null 2>&1; then`,
      `  echo "${hook}: the commit gate cannot run; ${where}: ${tools[0]}" >&2`,
      remedy,
      ...REFUSAL_TAIL(hook)
    ]
  return [
    "missing=''",
    `for tool in ${tools.join(' ')}; do`,
    packaged
      ? '  [ -x "$root/node_modules/.bin/$tool" ] || missing="$missing $tool"'
      : '  if ! command -v "$tool" >/dev/null 2>&1; then missing="$missing $tool"; fi',
    'done',
    'if [ -n "$missing" ]; then',
    `  echo "${hook}: the commit gate cannot run; ${where}:$missing" >&2`,
    remedy,
    ...REFUSAL_TAIL(hook)
  ]
}

// `ki-repo` HOOK-7: private material never lands in a public repository. The check reads the declared visibility
// from `.ki.toml` at the revision being committed or pushed, offline, and does nothing unless it is `public`. The
// private names come only from the Cairn store Cairn's `config.toml` names, never from the repository itself. Its case
// patterns open with `(`, since macOS's Bash 3.2, which is its `/bin/sh`, misreads a bare `)` inside `$(...)`.
// biome-ignore-start lint/suspicious/noTemplateCurlyInString: these are the hook's shell parameter expansions.
const PLACEMENT_FUNCTIONS = [
  '# Private material never lands in a public repository (ki-repo HOOK-7). Where .ki.toml declares visibility = "public",',
  "# refuse a report, an earlier copy of a work package and a name from another territory's private list. Only the Cairn",
  "# store that Cairn's config.toml names holds the lists, as roster/territories/<code>/private-names.txt, never this repository.",
  'placement_key() {',
  '  git show "$1.ki.toml" 2>/dev/null | awk -v key="$2" \'/^[[:space:]]*\\[/ { table = $1 } table == "[skills.ki-repo]" && $1 == key && $2 == "=" { value = $3; gsub(/"/, "", value); print value; exit }\'',
  '}',
  'placement_names() {',
  '  conf=${XDG_CONFIG_HOME:-}',
  '  case $conf in /*) ;; *) conf=${HOME:-}/.config ;; esac',
  '  [ -f "$conf/cairn/config.toml" ] || return 0',
  '  store=$(sed -n \'/^\\[store\\]/,/^\\[/s/^path[[:space:]]*=[[:space:]]*"\\([^"]*\\)".*/\\1/p\' "$conf/cairn/config.toml" | head -n 1)',
  '  case $store in \\~/*) store=${HOME:-}/${store#\\~/} ;; esac',
  '  if [ ! -d "$store/roster/territories" ]; then',
  '    echo "$hook: Cairn names no readable store roster, so the names on other territories\' private lists go unchecked" >&2',
  '    return 0',
  '  fi',
  "  own=$(placement_key \"$1\" capital | sed -e 's|^https://github.com/||' -e 's|\\.git$||' -e 's|/$||')",
  '  for index in "$store"/roster/territories/*/_index.md; do',
  '    list="${index%/_index.md}/private-names.txt"',
  '    capital=$(sed -n \'s/^ki-capital:[[:space:]]*//p\' "$index" 2>/dev/null | head -n 1 | tr -d "\\"\' ")',
  '    if [ -f "$list" ] && [ "$capital" != "$own" ]; then',
  "      tr -d '\\r' <\"$list\" | sed -e '/^[[:space:]]*#/d' -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' -e '/^$/d'",
  '    fi',
  '  done',
  '}',
  '# Called with the hook, the revision prefix whose .ki.toml rules (":" for the index) and the Git command naming the change.',
  'placement_check() {',
  '  hook=$1 rev=$2',
  '  shift 2',
  '  [ "$(placement_key "$rev" visibility)" = public ] || return 0',
  '  names=$(placement_names "$rev")',
  '  refused=$({',
  '    git -c core.quotePath=false "$@" --name-only --diff-filter=ACMR | while IFS= read -r path; do',
  '      case $path in',
  '        (*.report.md) echo "$path: a report, *.report.md" ;;',
  '        (+/_WORK/*) echo "$path: an earlier copy of a work package, under +/_WORK/" ;;',
  '      esac',
  '    done',
  '    if [ -n "$names" ]; then',
  '      {',
  '        git -c core.quotePath=false "$@" --name-only --diff-filter=ACMR',
  '        git -c core.quotePath=false "$@" -p -U0 --no-color --no-ext-diff --diff-filter=ACMR | awk \'/^\\+\\+\\+ / { file = substr($0, 5); sub(/^b\\//, "", file); next } /^\\+/ { print file "\\t" substr($0, 2) }\'',
  '      } | grep -iwF -e "$names" | cut -f 1 | while IFS= read -r path; do echo "$path: a name from another territory\'s private list"; done',
  '    fi',
  '  } | sort -u)',
  '  [ -n "$refused" ] || return 0',
  '  echo "$hook: refused, since .ki.toml declares visibility = \\"public\\" and private material never lands in a public repository:" >&2',
  '  printf \'%s\\n\' "$refused" | sed "s/^/$hook:   /" >&2',
  '  echo "$hook: keep it in a private repository or the Cairn store; do not bypass with --no-verify." >&2',
  '  return 1',
  '}'
]
// biome-ignore-end lint/suspicious/noTemplateCurlyInString: these are the hook's shell parameter expansions.

// `ki-authoring` PROV-tags at commit time: the script has no dependencies beyond `bun`, so it runs from the repository's own
// copy or the installed backpack and refuses a breach. Like every other tool here it refuses when it cannot run: `bun` is in the
// refusal frame, and a missing script refuses with the step that installs it.
const PROVENANCE_RESOLVE = [
  'provenance="$(git rev-parse --show-toplevel)/skills/keystone/ki-authoring/scripts/provenance-added-lines.ts"',
  // biome-ignore lint/suspicious/noTemplateCurlyInString: the hook's shell parameter expansion.
  '[ -f "$provenance" ] || provenance="${XDG_DATA_HOME:-${HOME:-}/.local/share}/ki/backpacks/knowledgeislands/ki-agent-backpack/skills/keystone/ki-authoring/scripts/provenance-added-lines.ts"'
]
const provenanceStep = (hook: HookName, argument: string): string[] => [
  `# No history in documents (ki-authoring 4.9): refuse ${hook === 'pre-commit' ? 'a decision tag with its option letter or a dated decision on an added line of a document' : 'a decision tag with its option letter in the subject'}.`,
  ...PROVENANCE_RESOLVE,
  'if [ ! -f "$provenance" ]; then',
  `  echo "${hook}: the no-history check cannot run; provenance-added-lines.ts is in neither the repository nor the installed backpack" >&2`,
  `  echo "${hook}: install the knowledgeislands/ki-agent-backpack backpack, then commit again." >&2`,
  `  echo "${hook}: do not bypass with --no-verify; a gate that cannot run is unknown, not a pass." >&2`,
  '  exit 1',
  'fi',
  `bun "$provenance"${argument} || exit 1`
]

const PRE_COMMIT_PLACEMENT = [...PLACEMENT_FUNCTIONS, 'placement_check pre-commit : diff --cached || exit 1']

// Git LFS: a repository whose `.gitattributes` names `filter=lfs` keeps the push-time upload that Git LFS's own hook
// performs, so conforming the hook never leaves large files behind as pointers. The hook reads the pushed refs once, passes
// them to `git lfs pre-push` with the remote name and URL Git gave it, and keeps them for the placement check. Where the
// repository uses LFS and `git-lfs` is missing it refuses, as Git LFS's hook does, since an unchecked push would lose contents.
const PRE_PUSH_LFS = [
  '# Git LFS (ki-repo HOOK-4): where .gitattributes names filter=lfs, git-lfs uploads the large files first, as its own hook does.',
  'refs=$(cat)',
  "if grep -qs 'filter=lfs' .gitattributes; then",
  '  if ! command -v git-lfs >/dev/null 2>&1; then',
  '    echo "pre-push: this repository uses Git LFS (.gitattributes names filter=lfs) but git-lfs is not on PATH; install it, then push again." >&2',
  '    exit 2',
  '  fi',
  '  [ -z "$refs" ] || printf \'%s\\n\' "$refs" | git lfs pre-push "$@" || exit $?',
  'fi'
]

const PRE_PUSH_PLACEMENT = [
  ...PRE_PUSH_LFS,
  ...PLACEMENT_FUNCTIONS,
  '# Each pushed ref: every commit the remote lacks, since a public repository keeps its whole history.',
  'printf \'%s\\n\' "$refs" | {',
  '  status=0',
  '  while read -r _ local_sha _ remote_sha; do',
  '    case $local_sha in *[!0]*) ;; *) continue ;; esac',
  '    if git cat-file -e "$remote_sha^{commit}" 2>/dev/null; then',
  '      placement_check pre-push "$local_sha:" log --format= "$remote_sha..$local_sha" || status=1',
  '    else',
  '      placement_check pre-push "$local_sha:" log --format= "$local_sha" --not --remotes="$1" || status=1',
  '    fi',
  '  done',
  '  exit "$status"',
  '}'
]

const header = (hook: HookName, shape: RepositoryShape, variant: HookVariant): string[] => [
  '#!/bin/sh',
  `# Canonical ${hook} for a ${shape} repository ${variant === 'package' ? 'with' : 'without'} a package.json, composed by ki-repo.`,
  `# Copied byte-exact from ${shape}'s assets/githooks/${variant}/${hook}; HOOK-4 compares it, so do not edit it here.`
]

// The repository root, where the package tools need it.
const ROOT = 'root="$(git rev-parse --show-toplevel)" || exit 1'

const PATH_LINES = ['PATH="$root/node_modules/.bin:$PATH"', 'export PATH']

const preCommit = (shape: RepositoryShape, variant: HookVariant, block: ShapeBlock): string => {
  const packaged = variant === 'package'
  const lines = [...header('pre-commit', shape, variant)]
  if (packaged) lines.push(ROOT)
  lines.push('git diff --cached --quiet && exit 0')
  if (packaged) {
    lines.push(...refusal('pre-commit', PACKAGE_TOOLS, true))
    lines.push(...refusal('pre-commit', ['bun', ...block.tools], false), ...PATH_LINES)
  } else lines.push(...refusal('pre-commit', ['rumdl', 'bun', ...block.tools], false))
  lines.push(
    ...(packaged ? PACKAGE_LINES : MARKDOWN_LINES),
    ...block.lines,
    ...provenanceStep('pre-commit', ''),
    ...PRE_COMMIT_PLACEMENT
  )
  return `${lines.join('\n')}\n`
}

// The Git LFS hand-off where the repository uses LFS, then the placement check at push time: Git, POSIX utilities and
// `git-lfs` where `.gitattributes` names it, which its own test refuses on, so there is no common refusal frame.
const prePush = (shape: RepositoryShape, variant: HookVariant): string =>
  `${[...header('pre-push', shape, variant), ...PRE_PUSH_PLACEMENT].join('\n')}\n`

// `ki-engineering` SCR-11 where a package exists; `ki-git` `ki git check-message` where none does.
const commitMsg = (shape: RepositoryShape, variant: HookVariant): string => {
  const packaged = variant === 'package'
  const lines = [
    ...header('commit-msg', shape, variant),
    ...(packaged
      ? [
          ROOT,
          ...refusal('commit-msg', ['commitlint'], true),
          ...refusal('commit-msg', ['bun'], false),
          ...PATH_LINES,
          'commitlint --edit "$1" || exit 1'
        ]
      : [...refusal('commit-msg', ['ki', 'bun'], false), 'ki git check-message "$1" || exit 1']),
    ...provenanceStep('commit-msg', ' --message "$1"')
  ]
  return `${lines.join('\n')}\n`
}

/** The canonical hooks for a shape and package presence, or `null` where the shape declares no hook. */
export const canonicalHooks = (shape: RepositoryShape, variant: HookVariant): CanonicalHooks | null => {
  const hooks = SHAPE_HOOKS[shape]
  if (!hooks) return null
  return {
    'pre-commit': preCommit(shape, variant, hooks[variant]),
    'commit-msg': commitMsg(shape, variant),
    'pre-push': prePush(shape, variant)
  }
}

/** The skill whose `assets/githooks/` publishes a shape's worked example. */
export const hookOwner = (shape: RepositoryShape): string | null => SHAPE_HOOKS[shape]?.owner ?? null

export const HOOK_VARIANTS: readonly HookVariant[] = ['package', 'no-package']

export const HOOK_NAMES: readonly HookName[] = ['pre-commit', 'commit-msg', 'pre-push']

/**
 * Where a shape's owner publishes one canonical hook, relative to the backpack root. A shape whose skill
 * was folded into another publishes under that owner, in a folder named for the shape.
 */
export const hookAsset = (shape: RepositoryShape, variant: HookVariant, hook: HookName): string => {
  const owner = hookOwner(shape) ?? shape
  const home = owner === 'ki-repo' ? 'skills/keystone/ki-repo' : `skills/repository/${owner}`
  return `${home}/assets/githooks/${owner === shape ? '' : `${shape}/`}${variant}/${hook}`
}
