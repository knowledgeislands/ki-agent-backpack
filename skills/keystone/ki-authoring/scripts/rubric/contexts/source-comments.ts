/**
 * The comments and test names of a source file, one entry per physical line, for the decision-code check
 * (standard-authoring.md 4.9). Languages: TypeScript and JavaScript, Python, Swift, shell, CSS (with SCSS and Less line
 * comments), HTML, and templates (Handlebars, Mustache, Nunjucks and Jinja, EJS and ERB, Liquid, Go and chezmoi templates,
 * Vue, Svelte and Astro). A template named for the file it renders, `run.sh.tmpl`, is also read as that language.
 * Test names: the title string of `test`, `it`, `describe` and their kin in TypeScript and JavaScript, Swift `@Test`
 * and `@Suite` titles, bats `@test` titles, and Python `def test_…` names. String literals that are not test titles,
 * and code, are not read: a fixture string is the test's data, not a note.
 */

export type SourceText = { line: number; text: string }
type Language = 'script' | 'swift' | 'python' | 'shell' | 'css' | 'scss' | 'html' | 'template'

const BY_EXTENSION: Readonly<Record<string, Language>> = {
  ts: 'script',
  tsx: 'script',
  mts: 'script',
  cts: 'script',
  js: 'script',
  jsx: 'script',
  mjs: 'script',
  cjs: 'script',
  swift: 'swift',
  py: 'python',
  pyi: 'python',
  sh: 'shell',
  bash: 'shell',
  zsh: 'shell',
  ksh: 'shell',
  fish: 'shell',
  bats: 'shell',
  css: 'css',
  scss: 'scss',
  less: 'scss',
  html: 'html',
  htm: 'html',
  xhtml: 'html',
  hbs: 'template',
  handlebars: 'template',
  mustache: 'template',
  njk: 'template',
  nunjucks: 'template',
  jinja: 'template',
  jinja2: 'template',
  j2: 'template',
  ejs: 'template',
  erb: 'template',
  liquid: 'template',
  tmpl: 'template',
  tpl: 'template',
  gotmpl: 'template',
  vue: 'template',
  svelte: 'template',
  astro: 'template'
}

/** An interpreter line that names a shell, or a script runtime, for a source file with no extension. */
const SHEBANG =
  /^#!\s*\S*?(?:\/env\s+(?:-\S+\s+)*)?\S*?\b(?:(?:ba|z|k|da)?sh|fish|bats|(?:node|bun|deno)|python\d?(?:\.\d+)?)\b/

/** The languages a file is read as, by its extension or, with none, by its interpreter line; empty when it is not source. */
export const sourceLanguages = (path: string, content = ''): readonly Language[] => {
  const name = path.split('/').pop() ?? ''
  if (/\.min\.(?:js|css)$/i.test(name)) return []
  const parts = name.split('.')
  if (parts.length === 1 || (parts.length === 2 && parts[0] === '')) {
    const runtime = SHEBANG.exec(content.split('\n', 1)[0] ?? '')?.[0]
    if (runtime === undefined) return []
    if (/python/.test(runtime)) return ['python']
    return [/node|bun|deno/.test(runtime) ? 'script' : 'shell']
  }
  const extension = (parts[parts.length - 1] ?? '').toLowerCase()
  const language = BY_EXTENSION[extension]
  if (language === undefined) return []
  if (language !== 'template' || parts.length < 3) return [language]
  const rendered = BY_EXTENSION[(parts[parts.length - 2] ?? '').toLowerCase()]
  return rendered === undefined || rendered === 'template' ? ['template'] : ['template', rendered]
}

/** A slice of the file to read, by character offsets. */
type Span = { start: number; end: number }

/** The call that a string literal titles as a test in TypeScript and JavaScript: `test(`, `it.skip(`, `test.each(rows)(`. */
const SCRIPT_TEST_CALL =
  /(?:^|[^\w.$])(?:test|it|describe|suite|context|specify|bench)(?:\.(?:only|skip|todo|each|concurrent|failing|serial|sequential|skipIf|runIf|if)(?:\([^()]*\))?)*\s*\(\s*$/
const SWIFT_TEST_CALL = /@(?:Test|Suite)\s*\(\s*$/
const BATS_TEST = /(?:^|\n)\s*@test\s+$/

/** What a `/` that is not a comment opens after: a regular expression, rather than a division. */
const REGEX_AFTER =
  /(?:^|[(,=:[!&|?{};+\-*%<>~^]|\b(?:return|typeof|case|do|else|in|of|void|yield|await|delete|throw|new))\s*$/

/**
 * Comments and test titles in a C-family file: `//` and `/* *\/` comments, quoted strings, and, for scripts, template
 * literals with their `${…}` expressions and regular-expression literals, so that neither hides or fakes a comment.
 */
const cFamily = (source: string, language: 'script' | 'swift' | 'css' | 'scss'): Span[] => {
  const spans: Span[] = []
  const script = language === 'script'
  const testCall = script ? SCRIPT_TEST_CALL : language === 'swift' ? SWIFT_TEST_CALL : undefined
  let code = ''
  const note = (text: string): void => {
    code = (code + text).slice(-200)
  }
  const quoted = (from: number, quote: string): number => {
    let index = from + 1
    while (index < source.length && source[index] !== quote) {
      if (source[index] === '\\') index += 1
      else if (source[index] === '\n' && quote !== '`') break
      index += 1
    }
    return index
  }
  const template = (from: number): number => {
    let index = from + 1
    let start = index
    let first = true
    const title = testCall?.test(code) === true
    while (index < source.length) {
      const char = source[index]
      if (char === '\\') {
        index += 2
        continue
      }
      if (char === '`') {
        if (first && title) spans.push({ start, end: index })
        return index + 1
      }
      if (char === '$' && source[index + 1] === '{') {
        if (first && title) spans.push({ start, end: index })
        first = false
        index = scan(index + 2, true)
        start = index
        continue
      }
      index += 1
    }
    return index
  }
  const scan = (from: number, untilBrace: boolean): number => {
    let index = from
    let depth = 0
    while (index < source.length) {
      const char = source[index] ?? ''
      const next = source[index + 1]
      if (untilBrace && char === '{') depth += 1
      if (untilBrace && char === '}') {
        if (depth === 0) return index + 1
        depth -= 1
      }
      const lineComment =
        char === '/' &&
        next === '/' &&
        language !== 'css' &&
        (language !== 'scss' || index === 0 || /\s/.test(source[index - 1] ?? ''))
      if (lineComment) {
        const end = source.indexOf('\n', index)
        spans.push({ start: index + 2, end: end < 0 ? source.length : end })
        index = end < 0 ? source.length : end
        continue
      }
      if (char === '/' && next === '*') {
        const end = source.indexOf('*/', index + 2)
        spans.push({ start: index + 2, end: end < 0 ? source.length : end })
        index = end < 0 ? source.length : end + 2
        note(' ')
        continue
      }
      if (language === 'swift' && source.startsWith('"""', index)) {
        const end = source.indexOf('"""', index + 3)
        index = end < 0 ? source.length : end + 3
        note('""')
        continue
      }
      if (char === '"' || char === "'") {
        const end = quoted(index, char)
        if (testCall?.test(code)) spans.push({ start: index + 1, end })
        index = end + 1
        note('""')
        continue
      }
      if (script && char === '`') {
        index = template(index)
        note('""')
        continue
      }
      if (script && char === '/' && REGEX_AFTER.test(code)) {
        let inClass = false
        index += 1
        while (index < source.length && source[index] !== '\n') {
          const inner = source[index]
          if (inner === '\\') index += 1
          else if (inner === '[') inClass = true
          else if (inner === ']') inClass = false
          else if (inner === '/' && !inClass) break
          index += 1
        }
        index += 1
        note('/x/')
        continue
      }
      note(char)
      index += 1
    }
    return index
  }
  scan(0, false)
  return spans
}

/** Comments, docstrings and `def test_…` names in Python. */
const python = (source: string): { spans: Span[]; names: SourceText[] } => {
  const spans: Span[] = []
  let index = 0
  while (index < source.length) {
    const char = source[index] ?? ''
    if (char === '#') {
      const end = source.indexOf('\n', index)
      spans.push({ start: index + 1, end: end < 0 ? source.length : end })
      index = end < 0 ? source.length : end
      continue
    }
    if (char === '"' || char === "'") {
      const triple = source.startsWith(char.repeat(3), index)
      const close = triple ? char.repeat(3) : char
      let end = index + close.length
      while (end < source.length && !source.startsWith(close, end)) {
        if (source[end] === '\\') end += 1
        else if (source[end] === '\n' && !triple) break
        end += 1
      }
      // A triple-quoted string that opens a statement is a docstring, read like a comment.
      const opening = source.slice(source.lastIndexOf('\n', index - 1) + 1, index)
      if (triple && /^\s*[rRuU]?$/.test(opening)) spans.push({ start: index + 3, end })
      index = end + close.length
      continue
    }
    index += 1
  }
  const names: SourceText[] = []
  for (const [number, line] of source.split('\n').entries()) {
    const name = /^\s*(?:async\s+)?def\s+(test_\w+)/.exec(line)?.[1]
    if (name) names.push({ line: number + 1, text: name.replace(/_/g, ' ') })
  }
  return { spans, names }
}

/** Comments and bats `@test` titles in shell: a `#` that opens a word outside quotes, with here-document bodies skipped. */
const shell = (source: string): Span[] => {
  const spans: Span[] = []
  let index = 0
  let heredocs: string[] = []
  let code = ''
  while (index < source.length) {
    const char = source[index] ?? ''
    if (char === '\n' && heredocs.length > 0) {
      for (const delimiter of heredocs) {
        const close = new RegExp(String.raw`^\t*${delimiter.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'm')
        const rest = source.slice(index + 1)
        const found = close.exec(rest)
        index = found ? index + 1 + found.index + found[0].length : source.length
      }
      heredocs = []
      continue
    }
    const previous = index === 0 ? '\n' : (source[index - 1] ?? '')
    if (char === '#' && /[\s;&|(]/.test(previous)) {
      const end = source.indexOf('\n', index)
      spans.push({ start: index + 1, end: end < 0 ? source.length : end })
      index = end < 0 ? source.length : end
      continue
    }
    if (char === "'" || char === '"') {
      let end = index + 1
      while (end < source.length && source[end] !== char) end += char === '"' && source[end] === '\\' ? 2 : 1
      if (char === '"' && BATS_TEST.test(code)) spans.push({ start: index + 1, end })
      index = end + 1
      code = `${code}""`.slice(-200)
      continue
    }
    if (char === '\\') {
      index += 2
      continue
    }
    const heredoc = char === '<' ? /^<<-?\s*(['"]?)([A-Za-z_][\w-]*)\1/.exec(source.slice(index)) : null
    if (heredoc && source[index + 2] !== '<') {
      heredocs.push(heredoc[2] ?? '')
      index += heredoc[0].length
      continue
    }
    code = (code + char).slice(-200)
    index += 1
  }
  return spans
}

/** Spans between an opener and its closer, wherever they appear. */
const delimited = (source: string, pairs: readonly (readonly [RegExp, string])[]): Span[] =>
  pairs.flatMap(([opener, closer]) =>
    [...source.matchAll(opener)].map((match) => {
      const start = (match.index ?? 0) + match[0].length
      const end = source.indexOf(closer, start)
      return { start, end: end < 0 ? source.length : end }
    })
  )

const HTML_COMMENTS = [[/<!--/g, '-->']] as const
const TEMPLATE_COMMENTS = [
  [/<!--/g, '-->'],
  [/\{\{-?\s*!--/g, '--}}'],
  [/\{\{-?\s*!(?!--)/g, '}}'],
  [/\{#/g, '#}'],
  [/<%-?#/g, '%>'],
  [/\{\{-?\s*\/\*/g, '*/'],
  [/\{%-?\s*comment\s*-?%\}/g, '{%']
] as const

/** Each physical line of each span, with its 1-based line number. */
const linesOf = (source: string, spans: readonly Span[]): SourceText[] => {
  const starts = [0]
  for (let index = 0; index < source.length; index += 1) if (source[index] === '\n') starts.push(index + 1)
  const lineAt = (offset: number): number => {
    let low = 0
    let high = starts.length - 1
    while (low < high) {
      const middle = Math.ceil((low + high) / 2)
      if ((starts[middle] ?? 0) <= offset) low = middle
      else high = middle - 1
    }
    return low + 1
  }
  return spans.flatMap(({ start, end }) => {
    const first = lineAt(start)
    return source
      .slice(start, end)
      .split('\n')
      .map((text, offset) => ({ line: first + offset, text }))
      .filter(({ text }) => text.trim() !== '')
  })
}

/** The comments and test names of a source file, one entry per line; empty for a file that is not source. */
export const sourceTexts = (path: string, content: string): readonly SourceText[] => {
  const seen = new Set<string>()
  return sourceLanguages(path, content)
    .flatMap((language): SourceText[] => {
      switch (language) {
        case 'python': {
          const { spans, names } = python(content)
          return [...linesOf(content, spans), ...names]
        }
        case 'shell':
          return linesOf(content, shell(content))
        case 'html':
          return linesOf(content, delimited(content, HTML_COMMENTS))
        case 'template':
          return linesOf(content, delimited(content, TEMPLATE_COMMENTS))
        default:
          return linesOf(content, cFamily(content, language))
      }
    })
    .filter(({ line, text }) => {
      const key = `${line}\0${text}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .sort((left, right) => left.line - right.line)
}
