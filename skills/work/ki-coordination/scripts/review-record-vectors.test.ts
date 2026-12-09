// Checks standard-review-record.vectors.json: fingerprints, replays (R1 onward and the bulk cases),
// bulk exclusion, reopen lifecycle and advice currentness. Each case states its expected verdict.

import { describe, expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

const path = new URL('../references/standard-review-record.vectors.json', import.meta.url)
const V: any = JSON.parse(readFileSync(path, 'utf8'))

const canon = (v: any): string =>
  Array.isArray(v)
    ? `[${v.map(canon).join(',')}]`
    : v && typeof v === 'object'
      ? `{${Object.keys(v)
          .sort()
          .map((k) => `${JSON.stringify(k)}:${canon(v[k])}`)
          .join(',')}}`
      : JSON.stringify(v)
const h = (s: string) => `sha256:${createHash('sha256').update(s, 'utf8').digest('hex')}`
const cp = (s: string) => Array.from(s)

const baseDeltas = (c: any) => {
  const m: Record<string, any> = Object.fromEntries(V.replays.deltas.map((d: any) => [d.object.id, d]))
  for (const d of c.deltas_override ?? []) m[d.object.id] = d
  return m
}
const countOf = (text: string, sub: string) => {
  let n = 0,
    i = text.indexOf(sub)
  while (i >= 0) {
    n++
    i = text.indexOf(sub, i + 1)
  }
  return n
}

/** Apply one delta to the text, or say why not. Mirrors 4.4 steps 2 and 3. */
function applyDelta(text: string, d: any, answer: any, chosenSet: string | null): { text: string } | { fail: string } {
  const o = d.object
  if (o.set && o.set !== chosenSet) return { fail: 'set-not-chosen' }
  if (answer.fp !== d.fp) return { fail: 'attribution' }
  const ctx: string = o.target.context
  if (countOf(text, ctx) !== 1 || h(canon({ kind: 'context', doc: o.doc, text: ctx })) !== d.bind.context_fp)
    return { fail: 'bind-mismatch' }
  const pos = text.indexOf(ctx)
  const c = cp(ctx),
    { start, end } = o.target.core
  let after: string | null
  if (o.item === 'change') {
    if (c.slice(start, end).join('') !== o.before) return { fail: 'before-mismatch' }
    after = o.after
  } else {
    const opt = o.options.find((x: any) => x.letter === answer.option)
    if (!opt || answer.option_fp !== h(canon(opt))) return { fail: 'option-mismatch' }
    after = opt.after
    if (after === null) return { text }
  }
  const newCtx = c.slice(0, start).join('') + after + c.slice(end).join('')
  return { text: text.slice(0, pos) + newCtx + text.slice(pos + ctx.length) }
}

function simulate(parent: string, items: any[], dm: Record<string, any>, chosen: string | null): string | null {
  const seen = new Set<string>()
  for (const it of items) {
    if (seen.has(it.key)) return `bulk-duplicate:${it.key}`
    seen.add(it.key)
  }
  let text = parent
  for (const it of items) {
    if (it.scope === 'accept-paragraph') continue
    const earlier = items.slice(0, items.indexOf(it))
    for (const dep of dm[it.key].object.depends_on) {
      if (!earlier.some((e) => e.key === dep.id && dm[e.key].fp === dep.fp)) return `bulk-failed:${it.key}`
    }
    const r = applyDelta(text, dm[it.key], it, chosen)
    if ('fail' in r) return `bulk-failed:${it.key}`
    text = r.text
  }
  return null
}

function replay(c: any): string {
  const dm = baseDeltas(c)
  const hasReplace = c.answers.some((a: any) => a.scope === 'choose-set' && a.replaces)
  const lines: any[] = []
  let bulk = false
  for (const a of c.answers) {
    if (a.scope === 'accept-rest') {
      bulk = true
      if (hasReplace) {
        const k = a.items.find((i: any) => c.receipts.some((r: any) => r.id === i.key))
        if (k) return `bulk-in-replacement:${k.key}`
        continue
      }
      const bad = simulate(c.parent_main, a.items, dm, c.chosen_set)
      if (bad) return c.receipts.length || c.committed_main !== c.parent_main ? 'receipts-for-ineffective-line' : bad
      for (const it of a.items) lines.push({ ...it, line: a.line })
    } else lines.push(a)
  }
  if (hasReplace) return 'UNSUPPORTED'
  const ops = lines.filter((l) => l.scope === 'accept' || l.scope === 'select')
  const byId = new Map(c.receipts.map((r: any) => [r.id, r]))
  const missing = ops.filter((o) => !byId.has(o.key))
  if (missing.length) return (bulk && c.receipts.length ? 'bulk-partial:' : 'unit-incomplete:') + missing[0].key
  for (const r of c.receipts) {
    const op = ops.find((o) => o.key === r.id)
    if (!op) return `attribution:${r.id}`
    if (r.accepted_by.line !== op.line) return `attribution:${r.id}`
  }
  const rs = [...c.receipts].sort((a, b) => a.applied.step - b.applied.step)
  if (!rs.every((r, i) => r.applied.step === i + 1)) return 'steps-not-contiguous'
  let text = c.parent_main
  rs.forEach(() => {})
  for (let i = 0; i < rs.length; i++) {
    const r = rs[i],
      op = ops.find((o) => o.key === r.id)
    if (i === 0 && r.applied.base !== h(text)) return `wrong-first-base:${r.id}`
    if (r.applied.base !== h(text)) return `chain-break:${r.id}`
    const res = applyDelta(text, dm[r.id], op, c.chosen_set)
    if ('fail' in res) return `${res.fail}:${r.id}`
    if (h(res.text) !== r.applied.result) return `result-mismatch:${r.id}`
    text = res.text
  }
  if (text !== c.committed_main) return 'committed-mismatch'
  return 'valid'
}

/** Set replacement replay (5.5): rebuild the plan, then replay reverts and applies in one step sequence. */
function replacementReplay(c: any): string {
  const dm = baseDeltas(c),
    rp = c.replacement
  const choose = c.answers.find((a: any) => a.scope === 'choose-set')
  // Two different answer bodies at one locator.
  const bodies = new Map<string, string>()
  for (const pa of rp.prior_answers ?? []) {
    const loc = `${pa.commit}:${pa.line}`,
      body = canon(pa)
    if (bodies.has(loc) && bodies.get(loc) !== body) return `answer-locator-conflict:${loc}`
    bodies.set(loc, body)
  }
  const priorAnswer = (id: string) => (rp.prior_answers ?? []).find((a: any) => a.key === id)
  const live = rp.prior.filter((p: any) => p.set === rp.from && p.accepted_by && !p.superseded).reverse()
  const planSteps = rp.plan.steps
  const rebuilt: any[] = []
  for (const p of live) {
    const a = priorAnswer(p.id)
    rebuilt.push({
      id: p.id,
      op: 'revert',
      fp: dm[p.id].fp,
      option: a?.option ?? null,
      option_fp: a?.option_fp ?? null
    })
  }
  for (const id of [...rp.proposed].sort()) {
    const shown = planSteps.find((x: any) => x.id === id && x.op === 'apply')
    if (dm[id].object.item === 'decision' && !shown?.option) return `plan-option-missing:${id}`
    rebuilt.push({ id, op: 'apply', fp: dm[id].fp, option: shown?.option ?? null, option_fp: shown?.option_fp ?? null })
  }
  const plan = { kind: 'set-plan', doc: rp.plan.doc, from: rp.from, to: rp.to, base: h(c.parent_main), steps: rebuilt }
  if (h(canon(plan)) !== choose.plan_fp) return 'plan-fp-mismatch'
  if (c.receipts.length !== rebuilt.length) return 'plan-incomplete'
  let text = c.parent_main
  for (let i = 0; i < rebuilt.length; i++) {
    const st = rebuilt[i],
      r = c.receipts[i]
    if (r.id !== st.id) return 'plan-incomplete'
    const rec = r.superseded ?? r.applied
    if (rec.step !== i + 1) return 'steps-not-contiguous'
    if (rec.base !== h(text)) return (i === 0 ? 'wrong-first-base:' : 'chain-break:') + st.id
    if (st.op === 'revert') {
      const o = dm[st.id].object,
        a = priorAnswer(st.id),
        ctx = cp(o.target.context),
        { start, end } = o.target.core
      const after: string | null =
        o.item === 'change' ? o.after : o.options.find((x: any) => x.letter === a.option).after
      const attested =
        after === null ? o.target.context : ctx.slice(0, start).join('') + after + ctx.slice(end).join('')
      const aStart = start,
        aEnd = after === null ? end : start + cp(after).length
      if (countOf(text, attested) !== 1) return `span-not-once:${st.id}`
      const orig = ctx.slice(start, end).join('')
      const ac = cp(attested),
        restored = ac.slice(0, aStart).join('') + orig + ac.slice(aEnd).join('')
      const pos = text.indexOf(attested)
      text = text.slice(0, pos) + restored + text.slice(pos + attested.length)
    } else {
      const res = applyDelta(text, dm[st.id], { fp: st.fp, option: st.option, option_fp: st.option_fp }, rp.to)
      if ('fail' in res) return `${res.fail}:${st.id}`
      text = res.text
    }
    if (h(text) !== rec.result) return `result-mismatch:${st.id}`
  }
  if (text !== c.committed_main) return 'committed-mismatch'
  for (const p of rp.prior) {
    const after = c.files_after.find((f: any) => f.id === p.id)
    if (canon(after.accepted_by) !== canon(p.accepted_by) || canon(after.applied) !== canon(p.applied))
      return `acceptance-overwritten:${p.id}`
    const rec = c.receipts.find((r: any) => r.id === p.id && r.superseded)
    if (canon(after.superseded) !== canon(rec ? rec.superseded : p.superseded)) return `supersede-overwritten:${p.id}`
  }
  return 'valid'
}

/** Bulk exclusion (4.7): computed from the whole answers file, never from line order. */
function exclusions(c: any): string {
  const dm: Record<string, any> = Object.fromEntries(V.replays.deltas.map((d: any) => [d.object.id, d.object]))
  for (const d of c.extra_deltas ?? []) dm[d.object.id] = d.object
  const text: string = c.parent_main
  const paras: { id: string; start: number; end: number }[] = []
  let off = 0
  text.split('\n\n').forEach((p, i) => {
    paras.push({ id: c.para_ids_all?.[i] ?? ['P005', 'P006'][i], start: off, end: off + p.length })
    off += p.length + 2
  })
  const rest = c.answers.find((a: any) => a.scope === 'accept-rest')
  const fpNow = (key: string): string | null => {
    const d =
      (c.extra_deltas ?? []).find((x: any) => x.object.id === key) ??
      V.replays.deltas.find((x: any) => x.object.id === key)
    if (d) return d.fp
    const i = paras.findIndex((q) => q.id === key)
    return i < 0
      ? null
      : h(canon({ kind: 'paragraph', doc: 'fx-2026-01', id: key, text: text.slice(paras[i].start, paras[i].end) }))
  }
  for (const u of [...rest.items, ...rest.excluded]) if (u.fp !== fpNow(u.key)) return `bulk-fp-mismatch:${u.key}`
  const others = c.answers.filter((a: any) => a !== rest)
  const span = (d: any) => {
    const s = text.indexOf(d.target.context)
    return [s, s + d.target.context.length] as const
  }
  const touched = (d: any) => {
    const [s, e] = span(d)
    return paras.filter((p) => p.start < e && s < p.end).map((p) => p.id)
  }
  const why = (key: string, isPara: boolean): string | null => {
    const own = others.filter((a: any) => a.key === key)
    if (
      own.some((a: any) =>
        ['change', 'comment', 'reopen', 'withdraw', 'accept', 'select', 'accept-paragraph'].includes(a.scope)
      )
    )
      return own.some((a: any) => a.scope === 'reopen')
        ? 'reopened'
        : own.some((a: any) => a.scope === 'comment')
          ? 'commented'
          : 'own-line'
    if (isPara) return null
    const d = dm[key],
      [s, e] = span(d)
    for (const pid of touched(d)) {
      for (const a of others.filter((x: any) => x.key === pid)) {
        if (a.scope === 'change' || a.scope === 'reopen' || (a.scope === 'comment' && !a.at))
          return a.scope === 'reopen' ? 'reopened' : 'commented'
        if (a.scope === 'comment' && a.at) {
          const p = paras.find((q) => q.id === pid) ?? paras[0],
            ptxt = text.slice(p.start, p.end)
          const o = p.start + ptxt.indexOf(a.at.context)
          const cs = o + cp(a.at.context.slice(0)).slice(0, a.at.core.start).join('').length,
            ce = o + cp(a.at.context).slice(0, a.at.core.end).join('').length
          if (cs < e && s < ce) return 'overlapping-comment'
        }
      }
    }
    return null
  }
  for (const it of rest.items) {
    const w = why(it.key, it.scope === 'accept-paragraph')
    if (w) return `bulk-excluded-item:${it.key}`
  }
  const listed = new Set([...rest.items, ...rest.excluded].map((x: any) => x.key))
  for (const id of c.deltas) if (!listed.has(id)) return `bulk-list-mismatch:${id}`
  for (const id of c.para_ids) if (!listed.has(id)) return `bulk-list-mismatch:${id}`
  return 'valid'
}

/** Reopen lifecycle (4.7, 4.8): reviewed and signed_off are cleared at reopen and never revive. */
function lifecycle(c: any): string[] {
  const out: string[] = []
  const st = {
    fp: 't1',
    reviewed: null as string | null,
    signed: null as string | null,
    reopened: false,
    deltaAccepted: false,
    deltaReopened: false,
    sectionReopened: false,
    reattest: false
  }
  const covered = () =>
    st.reviewed === st.fp ||
    (st.deltaAccepted && !st.deltaReopened && !st.reopened && !st.sectionReopened && !st.reattest)
  const anyReopen = () => st.reopened || st.deltaReopened || st.sectionReopened
  for (const e of c.events) {
    let got: any = null
    switch (e.do) {
      case 'accept-paragraph':
        st.reviewed = st.fp
        st.reattest = false
        break
      case 'accept-delta-covering':
        st.deltaAccepted = true
        break
      case 'reopen':
        if (e.on === 'paragraph') {
          st.reopened = true
          st.reattest = true
          st.reviewed = null
          st.signed = null
        }
        if (e.on === 'delta') {
          st.deltaReopened = true
          st.reviewed = null
          st.signed = null
        }
        if (e.on === 'section') {
          st.sectionReopened = true
          st.reattest = true
          st.reviewed = null
          st.signed = null
        }
        break
      case 'reassess':
        st.reopened = st.deltaReopened = st.sectionReopened = false
        if (e.text === 'changed') st.fp = 't2'
        break
      case 'sign-off':
        if (anyReopen()) got = 'invalid:reopened'
        else if (!covered()) got = 'invalid:unreviewed-paragraph'
        else {
          got = 'valid'
          st.signed = st.fp
        }
        break
      case 'final':
        got = anyReopen() ? 'refused:reopened' : !covered() ? 'refused:unreviewed-paragraph' : 'valid'
        break
      case 'state': {
        const now: any = { signed_off: st.signed, paragraph_reviewed: st.reviewed, reattest: st.reattest }
        for (const k of Object.keys(e.expect)) if (now[k] !== e.expect[k]) out.push(`state ${k}=${now[k]}`)
        continue
      }
    }
    if (e.expect !== undefined && e.do !== 'state' && got !== e.expect)
      out.push(`${e.do}: got ${got}, expected ${e.expect}`)
  }
  return out
}

const rank: Record<string, number> = { weak: 1, sound: 2, strong: 3 }
const forward = (m: any) => rank[m.to] > rank[m.from] || (m.from === 'strong' && m.to === 'strong')

function adviceVerdict(c: any): string {
  const a = c.advice
  if (a.fp !== c.delta_fp) return 'delta-stale'
  const pfp = h(canon({ kind: 'paragraph', doc: c.doc, id: c.paragraph.id, text: c.paragraph.text }))
  let from: string
  if (a.passage && a.paragraph) return 'unanchored'
  if (a.passage) {
    if (!c.passage) return 'unanchored'
    const pf = h(
      canon({
        kind: 'passage',
        doc: c.doc,
        para: c.paragraph.id,
        para_fp: pfp,
        context: c.passage.context,
        core: c.passage.core
      })
    )
    if (a.passage.fp !== pf) return 'passage-mismatch'
    from = c.passage.strength
  } else if (a.paragraph) {
    if (a.paragraph.fp !== pfp) return 'paragraph-mismatch'
    from = c.paragraph_strength
  } else return 'unanchored'
  const entries = c.delta_kind === 'decision' ? a.options : [a]
  if (c.delta_kind === 'decision') {
    const letters = entries.map((x: any) => x.letter)
    for (const l of c.options) if (!letters.includes(l)) return `options-missing:${l}`
    if (letters.some((l: string, i: number) => !c.options.includes(l) || letters.indexOf(l) !== i))
      return 'options-extra'
  }
  for (const en of entries) {
    if (en.move.from !== from) return 'move-from-mismatch'
    if (!forward(en.move)) return 'move-not-forward'
    const names = en.readings.map((r: any) => r.perspective)
    for (const p of c.declared) if (!names.includes(p)) return `readings-missing:${p}`
    if (names.length !== c.declared.length || names.some((n: string, i: number) => n !== c.declared[i]))
      return 'readings-extra'
  }
  return 'current'
}

/** Placement (5.5): placed at the receipt, then carried only while the span still occurs once. */
function placements(c: any): string[] {
  let placed = true
  return c.states.map((st: any, i: number) => {
    placed = (i === 0 || placed) && c.span !== '' && countOf(st.main, c.span) === 1
    return placed ? 'placed' : 'unplaced'
  })
}

describe('fingerprints', () => {
  for (const o of V.objects)
    test(o.id, () => {
      expect(canon(o.object)).toBe(o.canonical)
      expect(h(o.canonical)).toBe(o.fingerprint)
    })
  for (const f of V.files) test(f.id, () => expect(h(f.text)).toBe(f.sha256))
})
describe('replays R1 onward and bulk cases', () => {
  for (const c of V.replays.cases) {
    test(`${c.id} ${c.expected}`, () =>
      expect(c.replacement !== undefined ? replacementReplay(c) : replay(c)).toBe(c.expected))
  }
})
describe('bulk exclusion', () => {
  for (const c of V.exclusions) test(c.id, () => expect(exclusions(c)).toBe(c.expected))
})
describe('reopen lifecycle', () => {
  for (const c of V.lifecycle) test(c.id, () => expect(lifecycle(c)).toEqual([]))
})
describe('advice currentness', () => {
  for (const c of V.advice)
    test(c.id, () => {
      expect(adviceVerdict(c)).toBe(c.expected)
      if (c.answer_still_applies) expect(c.answer_fp).toBe(c.delta_fp)
    })
})
describe('placement', () => {
  for (const c of V.replays.placements) test(c.id, () => expect(placements(c)).toEqual(c.expected))
})
