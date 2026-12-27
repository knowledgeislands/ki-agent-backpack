import { afterEach, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { tempDir } from '#temp-dir'
import { canonicalHooks } from './canonical-hooks.ts'

// HOOK-7: the placement check that ends every canonical pre-commit and makes up every canonical pre-push. It acts
// only where `.ki.toml` declares `visibility = "public"`, and reads other territories' private names only from the
// Cairn store that Cairn's own `config.toml` names, never from the repository.

const BACKPACK = resolve(import.meta.dir, '../../../../../..')
const directories: string[] = []

afterEach(() => {
  for (const directory of directories.splice(0)) rmSync(directory, { recursive: true, force: true })
})

const temporary = (prefix: string): string => {
  const directory = tempDir(prefix)
  directories.push(directory)
  return directory
}

const write = (root: string, path: string, content: string): void => {
  mkdirSync(dirname(join(root, path)), { recursive: true })
  writeFileSync(join(root, path), content)
}

const hooks = canonicalHooks('ki-repo-project', 'no-package')
if (!hooks) throw new Error('the general Project declares canonical hooks')

// The host directories the hooks run with, less any git-lfs they hold: a directory that has one is replaced by a folder of
// links to its other entries. Each directory counts once by its real path, so where /bin resolves to /usr/bin, as on a
// merged-/usr Linux, one link folder serves both. Git LFS is on PATH only where a case puts a stub in the fixture's own
// bin, so no case depends on whether the host, a runner image or a workstation, has git-lfs installed.
const withoutGitLfs = (directory: string): string => {
  if (!existsSync(join(directory, 'git-lfs'))) return directory
  const shadow = tempDir('ki-placement-host-')
  for (const name of readdirSync(directory))
    if (name !== 'git-lfs') symlinkSync(join(directory, name), join(shadow, name))
  return shadow
}
const hostDirectories = new Set([dirname(process.execPath), '/usr/bin', '/bin'].map((path) => realpathSync(path)))
const HOST_PATH = [...hostDirectories].map(withoutGitLfs).join(':')

const CAPITAL = 'https://github.com/example/example-principal'
const NAME = 'Zephyrcorp'

const fixture = (visibility: 'public' | 'private') => {
  const repository = temporary('ki-placement-repo-')
  const home = temporary('ki-placement-home-')
  const bin = join(home, 'bin')
  write(home, 'bin/rumdl', '#!/bin/sh\nexit 0\n')
  chmodSync(join(bin, 'rumdl'), 0o755)
  // The no-history check runs from the installed backpack, which is this one.
  mkdirSync(join(home, 'data/ki/backpacks/knowledgeislands'), { recursive: true })
  symlinkSync(BACKPACK, join(home, 'data/ki/backpacks/knowledgeislands/ki-agent-backpack'))
  for (const name of ['pre-commit', 'pre-push'] as const) write(home, `hooks/${name}`, hooks[name])
  const env = {
    PATH: `${bin}:${HOST_PATH}`,
    HOME: home,
    XDG_DATA_HOME: join(home, 'data'),
    XDG_CONFIG_HOME: join(home, 'config'),
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_CONFIG_NOSYSTEM: '1',
    GIT_AUTHOR_NAME: 'Placement Test',
    GIT_AUTHOR_EMAIL: 'placement@example.invalid',
    GIT_COMMITTER_NAME: 'Placement Test',
    GIT_COMMITTER_EMAIL: 'placement@example.invalid'
  }
  const git = (...args: string[]): string => {
    const result = spawnSync('git', args, { cwd: repository, env, encoding: 'utf8' })
    if (result.status !== 0) throw new Error(`git ${args.join(' ')}: ${result.stderr}`)
    return result.stdout.trim()
  }
  git('init', '-q', '-b', 'main')
  write(repository, '.ki.toml', `[skills.ki-repo]\ncapital = "${CAPITAL}"\nvisibility = "${visibility}"\n`)
  write(repository, 'README.md', '# Example\n')
  git('add', '.')
  git('commit', '-q', '-m', 'chore: start')
  const stage = (path: string, content = 'text\n'): void => {
    write(repository, path, content)
    git('add', path)
  }
  const preCommit = () =>
    spawnSync('/bin/sh', [join(home, 'hooks/pre-commit')], { cwd: repository, env, encoding: 'utf8' })
  const prePush = (localSha: string, remoteSha = '0'.repeat(40)) =>
    spawnSync('/bin/sh', [join(home, 'hooks/pre-push'), 'origin', 'git@example.invalid:example/example.git'], {
      cwd: repository,
      env,
      encoding: 'utf8',
      input: `refs/heads/main ${localSha} refs/heads/main ${remoteSha}\n`
    })
  // A Cairn store outside the repository, named by Cairn's own config.toml as the hook finds it.
  const cairn = (territories: Readonly<Record<string, { capital: string; names: string }>>): void => {
    const store = join(home, 'store')
    write(home, 'config/cairn/config.toml', `[rig]\nname = "test"\n\n[store]\npath = "~/store"\n`)
    for (const [code, territory] of Object.entries(territories)) {
      write(store, `roster/territories/${code}/_index.md`, `---\nki-capital: ${territory.capital}\n---\n`)
      write(store, `roster/territories/${code}/private-names.txt`, territory.names)
    }
  }
  return { repository, home, git, stage, preCommit, prePush, cairn }
}

test('a public repository refuses a staged report and an earlier work-package copy, naming each path', () => {
  const { stage, preCommit } = fixture('public')
  stage('docs/estate.report.md')
  stage('+/_WORK/ki.summit/_index.md')
  const result = preCommit()
  expect(result.status).toBe(1)
  expect(result.stderr).toContain('docs/estate.report.md: a report')
  expect(result.stderr).toContain('+/_WORK/ki.summit/_index.md: an earlier copy of a work package')
  expect(result.stderr).toContain('do not bypass with --no-verify')
})

test('a private repository commits the same material untouched', () => {
  const { stage, preCommit, cairn } = fixture('private')
  cairn({ hnr: { capital: 'example/other-principal', names: `${NAME}\n` } })
  stage('docs/estate.report.md', `${NAME} notes\n`)
  stage('+/_WORK/ki.summit/_index.md')
  const result = preCommit()
  expect(result.status).toBe(0)
  expect(result.stderr).toBe('')
})

test('a public repository passes ordinary staged work quietly', () => {
  const { stage, preCommit } = fixture('public')
  stage('docs/guide.md', 'An ordinary guide.\n')
  const result = preCommit()
  expect(result.status).toBe(0)
  expect(result.stderr).toBe('')
})

test('the name list is read only from the Cairn store, never from the repository', () => {
  const { stage, preCommit, cairn } = fixture('public')
  // A list inside the repository, in every form the store would use, is ignored.
  stage('private-names.txt', `${NAME}\n`)
  stage('roster/territories/hnr/private-names.txt', `${NAME}\n`)
  stage('docs/note.md', `A meeting with ${NAME} today.\n`)
  expect(preCommit().status).toBe(0)

  cairn({ hnr: { capital: 'example/other-principal', names: `# a comment\n\n  ${NAME.toLowerCase()}  \r\n` } })
  const result = preCommit()
  expect(result.status).toBe(1)
  expect(result.stderr).toContain("docs/note.md: a name from another territory's private list")
  expect(result.stderr).toContain("private-names.txt: a name from another territory's private list")
  // The refusal names the path, never the private name itself.
  expect(result.stderr.toLowerCase()).not.toContain(NAME.toLowerCase())
})

test("the repository's own territory list is not applied, and a name matches only as a whole word", () => {
  const { stage, preCommit, cairn } = fixture('public')
  cairn({
    own: { capital: 'example/example-principal', names: 'Ownname\n' },
    other: { capital: 'example/other-principal', names: `${NAME}\n` }
  })
  stage('docs/note.md', `Ownname and ${NAME}ish are both fine here.\n`)
  expect(preCommit().status).toBe(0)
  stage('docs/other.md', `Met ${NAME}.\n`)
  expect(preCommit().status).toBe(1)
})

test('a missing store roster warns without blocking the path checks', () => {
  const { stage, preCommit, cairn } = fixture('public')
  cairn({})
  stage('docs/guide.md')
  const quiet = preCommit()
  expect(quiet.status).toBe(0)
  expect(quiet.stderr).toContain('go unchecked')
})

test('pre-push refuses a report anywhere in the commits the remote lacks, even one removed later', () => {
  const { git, stage, prePush } = fixture('public')
  stage('docs/estate.report.md')
  git('commit', '-q', '--no-verify', '-m', 'docs: add report')
  git('rm', '-q', 'docs/estate.report.md')
  git('commit', '-q', '-m', 'docs: remove report')
  const result = prePush(git('rev-parse', 'HEAD'))
  expect(result.status).toBe(1)
  expect(result.stderr).toContain('pre-push:   docs/estate.report.md: a report')
})

test('pre-push checks only what the remote lacks, and nothing in a private repository', () => {
  const pushed = fixture('public')
  pushed.stage('docs/estate.report.md')
  pushed.git('commit', '-q', '--no-verify', '-m', 'docs: add report')
  const remote = pushed.git('rev-parse', 'HEAD')
  pushed.stage('docs/guide.md')
  pushed.git('commit', '-q', '-m', 'docs: add guide')
  expect(pushed.prePush(pushed.git('rev-parse', 'HEAD'), remote).status).toBe(0)
  expect(pushed.prePush('0'.repeat(40), remote).status).toBe(0)

  const hidden = fixture('private')
  hidden.stage('docs/estate.report.md')
  hidden.git('commit', '-q', '--no-verify', '-m', 'docs: add report')
  expect(hidden.prePush(hidden.git('rev-parse', 'HEAD')).status).toBe(0)
})

// Git LFS: a repository whose .gitattributes names filter=lfs keeps the upload Git LFS's own pre-push hook performs.
const fakeLfs = (home: string, exitCode = 0): string => {
  const log = join(home, 'lfs.log')
  write(home, 'bin/git-lfs', `#!/bin/sh\n{ printf 'args:%s\\n' "$*"; cat; } >"${log}"\nexit ${exitCode}\n`)
  chmodSync(join(home, 'bin/git-lfs'), 0o755)
  return log
}

test('pre-push hands the push to git lfs pre-push, with Git’s arguments and refs, where .gitattributes names filter=lfs', () => {
  const { home, git, stage, prePush } = fixture('private')
  stage('.gitattributes', '*.pdf filter=lfs diff=lfs merge=lfs -text\n')
  git('commit', '-q', '-m', 'chore: use lfs')
  const log = fakeLfs(home)
  const sha = git('rev-parse', 'HEAD')
  expect(prePush(sha).status).toBe(0)
  const seen = readFileSync(log, 'utf8')
  expect(seen).toContain('args:pre-push origin git@example.invalid:example/example.git')
  expect(seen).toContain(`refs/heads/main ${sha} refs/heads/main ${'0'.repeat(40)}`)
})

test('pre-push still runs the placement check after Git LFS, and stops on an LFS failure', () => {
  const pushed = fixture('public')
  pushed.stage('.gitattributes', '*.pdf filter=lfs diff=lfs merge=lfs -text\n')
  pushed.stage('docs/estate.report.md')
  pushed.git('commit', '-q', '--no-verify', '-m', 'docs: add report')
  const sha = pushed.git('rev-parse', 'HEAD')
  fakeLfs(pushed.home)
  const refused = pushed.prePush(sha)
  expect(refused.status).toBe(1)
  expect(refused.stderr).toContain('docs/estate.report.md: a report')

  fakeLfs(pushed.home, 7)
  expect(pushed.prePush(sha).status).toBe(7)
})

test('pre-push refuses with status 2 where LFS is used and git-lfs is missing, whatever the host has installed', () => {
  const { git, stage, prePush } = fixture('private')
  stage('.gitattributes', '*.pdf filter=lfs diff=lfs merge=lfs -text\n')
  git('commit', '-q', '-m', 'chore: use lfs')
  const result = prePush(git('rev-parse', 'HEAD'))
  expect(result.status).toBe(2)
  expect(result.stderr).toContain('uses Git LFS')
})

test('pre-push ignores Git LFS where .gitattributes does not name filter=lfs, whether or not git-lfs is present', () => {
  const { home, git, stage, prePush } = fixture('private')
  // A .gitattributes without filter=lfs: the hook reads for that attribute, not for the file.
  stage('.gitattributes', '*.sh text eol=lf\n')
  git('commit', '-q', '-m', 'chore: add attributes')
  const plain = git('rev-parse', 'HEAD')
  expect(prePush(plain).status).toBe(0)
  const log = fakeLfs(home, 7)
  expect(prePush(plain).status).toBe(0)
  expect(existsSync(log)).toBe(false)
})
