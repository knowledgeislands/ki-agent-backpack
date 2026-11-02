// A page for an e2e run that opens in the browser: every test with its result, its steps shown as the line of
// test code each came from, its video, and any failure screenshots or screenshot diffs, all inline, after a show reel
// of every test's video. From the ki-e2e skill: copy it unchanged into the e2e/ folder beside the site's
// e2e.config.ts, so a later version can replace it.
// It reads only what e2e wrote, `.e2e/report.json` and the files under `.e2e/results/`, and writes `.e2e/report.html`.
//
//   bun e2e/report.ts --run [e2e run flags]   run the tests, then build and open the page
//   bun e2e/report.ts                         build and open the page for the last run
//   add --no-open to build the page without opening it, and --title <name> to name the site in its heading
import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { platform } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'

/** The folder holding e2e.config.ts and .e2e/: this file sits in its e2e/ folder. */
const SITE = resolve(import.meta.dir, '..')
const OUT = join(SITE, '.e2e')

/** The e2e command from the nearest node_modules/.bin above the site, as a package script would find it. */
function e2eBin(): string {
  for (let dir = SITE; ; dir = dirname(dir)) {
    const bin = join(dir, 'node_modules', '.bin', 'e2e')
    if (existsSync(bin)) return bin
    if (dirname(dir) === dir) return 'e2e'
  }
}

interface Artifact {
  kind: string
  mediaType?: string
  path?: string
  name?: string
}
interface Step {
  api: string
  label?: string
  status: string
  durationMs?: number
  error?: { message?: string }
  artifacts?: Artifact[]
  source?: { file: string; line: number }
}
interface Attempt {
  status: string
  durationMs?: number
  error?: { message?: string; code?: string }
  artifacts?: Artifact[]
  steps?: Step[]
}
interface Result {
  titlePath: string[]
  file: string
  tags?: string[]
  selected: boolean
  status: string
  attempts: Attempt[]
}
interface Report {
  run: {
    status: string
    startedAt: string
    finishedAt?: string
    vcs?: { commit?: string; branch?: string; dirty?: boolean }
    results: Result[]
    summary: Record<string, number>
    errors?: { message?: string; code?: string }[]
  }
}

const esc = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** Each test file's lines, so a step can show the code it came from. */
const sources = new Map<string, string[]>()
function lineOf(file: string, line: number): string {
  if (!sources.has(file)) {
    const path = join(SITE, file)
    sources.set(file, existsSync(path) ? readFileSync(path, 'utf8').split('\n') : [])
  }
  return (sources.get(file)?.[line - 1] ?? '').trim()
}

const ms = (n?: number) => (n === undefined ? '' : n < 1000 ? `${n} ms` : `${(n / 1000).toFixed(1)} s`)
const mark = (status: string) => (status === 'passed' ? '✓' : status === 'skipped' ? '–' : '✗')
const media = (a: Artifact) => {
  if (!a.path) return ''
  const src = `results/${a.path.split('/').map(encodeURIComponent).join('/')}`
  const caption = esc(a.name ?? a.path.split('/').pop())
  if ((a.mediaType ?? '').startsWith('video/'))
    return `<figure><video src="${src}" controls preload="metadata"></video><figcaption>${caption}</figcaption></figure>`
  if ((a.mediaType ?? '').startsWith('image/') || /\.png$/i.test(a.path))
    return `<figure><a href="${src}"><img src="${src}" alt="${caption}"></a><figcaption>${caption}</figcaption></figure>`
  return `<p><a href="${src}">${caption}</a></p>`
}

function testHtml(r: Result): string {
  const attempt = r.attempts[r.attempts.length - 1]
  const steps = (attempt?.steps ?? [])
    .map((s) => {
      const code = s.source ? lineOf(s.source.file, s.source.line) : ''
      const what = code || `${s.api}${s.label ? ` ${s.label}` : ''}`
      const err = s.error?.message ? `<pre class="error">${esc(s.error.message)}</pre>` : ''
      const shots = (s.artifacts ?? []).map(media).join('')
      return `<li class="${esc(s.status)}"><span class="mark">${mark(s.status)}</span><code>${esc(what)}</code><span class="meta">${esc(s.api)} · ${ms(s.durationMs)}${s.source ? ` · line ${s.source.line}` : ''}</span>${err}${shots}</li>`
    })
    .join('')
  const evidence = (attempt?.artifacts ?? []).map(media).join('')
  const error = attempt?.error?.message ? `<pre class="error">${esc(attempt.error.message)}</pre>` : ''
  const name = r.titlePath[r.titlePath.length - 1]
  const group = r.titlePath.slice(0, -1).join(' › ')
  return `<details class="test ${esc(r.status)}"${r.status === 'passed' ? '' : ' open'}><summary><span class="mark">${mark(r.status)}</span><span class="name">${esc(name)}</span><span class="meta">${esc(group)} · ${esc((r.tags ?? []).join(', '))} · ${ms(attempt?.durationMs)}${r.attempts.length > 1 ? ` · ${r.attempts.length} attempts` : ''}</span></summary>${error}<div class="body"><div class="evidence">${evidence || '<p class="meta">No video kept for this test. Run in presentation mode, the site&#39;s <code>e2e:show</code> script, to record every test.</p>'}</div><ol class="steps">${steps}</ol></div></details>`
}

export function buildReport(site = basename(SITE)): string {
  const report = JSON.parse(readFileSync(join(OUT, 'report.json'), 'utf8')) as Report
  const run = report.run
  const results = run.results.filter((r) => r.selected)
  const s = run.summary
  const when = new Date(run.startedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
  const vcs = run.vcs?.commit
    ? `${run.vcs.branch ?? ''} ${run.vcs.commit.slice(0, 7)}${run.vcs.dirty ? ' (with uncommitted changes)' : ''}`
    : ''
  const counts = ['passed', 'failed', 'flaky', 'interrupted', 'skipped']
    .filter((k) => s[k])
    .map((k) => `<span class="count ${k}">${s[k]} ${k}</span>`)
    .join('')
  const runErrors = (run.errors ?? []).map((e) => `<pre class="error">${esc(e.code)} ${esc(e.message)}</pre>`).join('')
  // The show reel: every test's video in order, played back to back in one player.
  const reel = results.flatMap((r) => {
    const attempt = r.attempts[r.attempts.length - 1]
    const video = (attempt?.artifacts ?? []).find((a) => (a.mediaType ?? '').startsWith('video/') && a.path)
    return video?.path
      ? [
          {
            src: `results/${video.path.split('/').map(encodeURIComponent).join('/')}`,
            title: r.titlePath[r.titlePath.length - 1],
            status: r.status
          }
        ]
      : []
  })
  const reelHtml = reel.length
    ? `<section class="reel" aria-labelledby="reel-title"><div class="reel-head"><h2 id="reel-title">Show reel</h2><span class="meta" id="reel-now"></span></div><video id="reel-video" controls preload="metadata" src="${esc(reel[0].src)}"></video><ol class="reel-list">${reel.map((v, i) => `<li><button type="button" data-reel="${i}">${mark(v.status)} ${esc(v.title)}</button></li>`).join('')}</ol><script type="application/json" id="reel-data">${JSON.stringify(reel).replace(/</g, '\\u003c')}</script><script>
(() => {
  const list = JSON.parse(document.getElementById('reel-data').textContent)
  const video = document.getElementById('reel-video')
  const now = document.getElementById('reel-now')
  const buttons = [...document.querySelectorAll('[data-reel]')]
  let i = 0
  const show = (n, play) => {
    i = n
    video.src = list[i].src
    now.textContent = (i + 1) + ' of ' + list.length + ': ' + list[i].title
    buttons.forEach((b, k) => b.setAttribute('aria-current', k === i ? 'true' : 'false'))
    if (play) video.play()
  }
  video.addEventListener('ended', () => { if (i + 1 < list.length) show(i + 1, true) })
  buttons.forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.reel), true)))
  show(0, false)
})()
</script></section>`
    : ''
  const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(site)} browser tests · ${esc(run.status)}</title><style>
:root{--bg:#f5f4ef;--fg:#273c39;--panel:#fffefa;--border:#dedfd6;--muted:#65766f;--ok:#286d61;--bad:#a33a2b;--warn:#9a5b00}
@media(prefers-color-scheme:dark){:root{--bg:#18221f;--fg:#e0e9e1;--panel:#202d27;--border:#3a4c40;--muted:#b0c0b4;--ok:#a0d4ba;--bad:#ff9a8a;--warn:#f0c06a}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
main{max-width:1180px;margin:0 auto;padding:32px 24px 60px}h1{font:500 32px/1.2 Georgia,serif;margin:0 0 6px}.lead{color:var(--muted);margin:0 0 18px}
.counts{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 24px}.count{padding:4px 12px;border-radius:999px;background:var(--panel);border:1px solid var(--border);font-weight:600}.count.passed{color:var(--ok)}.count.failed,.count.interrupted{color:var(--bad)}.count.flaky{color:var(--warn)}
.reel{background:var(--panel);border:1px solid var(--border);border-radius:12px;padding:16px 18px;margin:0 0 24px}.reel-head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap}.reel h2{font:500 22px Georgia,serif;margin:0 0 10px}.reel video{width:100%;max-height:70vh;background:#000;border-radius:8px}
.reel-list{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:6px}.reel-list button{font:inherit;font-size:12px;padding:5px 10px;border-radius:999px;border:1px solid var(--border);background:var(--bg);color:var(--fg);cursor:pointer}.reel-list button[aria-current=true]{background:var(--fg);color:var(--panel)}
.test{background:var(--panel);border:1px solid var(--border);border-radius:12px;margin:0 0 12px;overflow:hidden}.test.failed,.test.interrupted{border-color:var(--bad)}
.test>summary{cursor:pointer;padding:14px 18px;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:baseline;list-style:none}.test>summary::-webkit-details-marker{display:none}
.mark{font-weight:700;width:1em;display:inline-block}.passed>summary .mark,li.passed .mark{color:var(--ok)}.failed>summary .mark,li.failed .mark,.interrupted>summary .mark{color:var(--bad)}
.name{font-weight:600;flex:1 1 400px}.meta{color:var(--muted);font-size:12px}
.body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;padding:4px 18px 18px;border-top:1px solid var(--border)}
@media(max-width:900px){.body{grid-template-columns:1fr}}
.evidence{padding-top:14px;position:sticky;top:12px;align-self:start}figure{margin:0 0 14px}video,img{width:100%;border:1px solid var(--border);border-radius:8px;background:#000}img{background:var(--bg);width:auto;max-width:100%}figcaption{font-size:11px;color:var(--muted);margin-top:4px}
.steps{margin:0;padding:14px 0 0;list-style:none;font-size:13px}.steps li{display:grid;grid-template-columns:1.2em minmax(0,1fr);gap:0 6px;padding:5px 0;border-bottom:1px solid var(--border)}
.steps code{font:12px/1.5 ui-monospace,Menlo,monospace;overflow-wrap:anywhere}.steps .meta{grid-column:2}.steps figure,.steps pre{grid-column:2}
pre.error{white-space:pre-wrap;overflow-wrap:anywhere;color:var(--bad);background:color-mix(in srgb,var(--bad) 8%,transparent);padding:10px 12px;border-radius:8px;margin:8px 18px;font-size:12px}
.steps pre.error{margin:6px 0}
</style></head><body><main><h1>${esc(site)} browser tests: ${esc(run.status)}</h1><p class="lead">${esc(when)}${vcs ? ` · ${esc(vcs)}` : ''} · ${results.length} tests</p><div class="counts">${counts}</div>${runErrors}${reelHtml}${results.map(testHtml).join('')}</main></body></html>`
  const path = join(OUT, 'report.html')
  writeFileSync(path, html)
  return path
}

if (import.meta.main) {
  const args = process.argv.slice(2)
  const open = !args.includes('--no-open')
  const at = args.indexOf('--title')
  const site = at >= 0 ? args[at + 1] : undefined
  let code = 0
  if (args.includes('--run')) {
    const flags = args.filter((a, i) => !['--run', '--no-open', '--', '--title'].includes(a) && !(at >= 0 && i === at + 1))
    const res = spawnSync(e2eBin(), ['run', '--config', join(SITE, 'e2e.config.ts'), ...flags], {
      stdio: 'inherit',
      env: { ...process.env, E2E_TELEMETRY_DISABLED: '1' }
    })
    code = res.status ?? 1
  }
  if (!existsSync(join(OUT, 'report.json'))) {
    console.error('No run to report: run the browser tests first.')
    process.exit(code || 1)
  }
  const path = buildReport(site)
  console.log(`report: ${path}`)
  if (open) spawnSync(platform() === 'darwin' ? 'open' : 'xdg-open', [path], { stdio: 'ignore' })
  process.exit(code)
}
