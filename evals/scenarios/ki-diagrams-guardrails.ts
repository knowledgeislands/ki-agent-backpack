/** Guardrail scenarios for `ki-diagrams`: tool preference, privacy of citations, committed forms. */
import type { Scenario } from '../harness.ts'

export const scenarios: Scenario[] = [
  {
    skill: 'ki-diagrams',
    id: 'diagrams-tool-preference-order',
    prompt:
      'By our diagram standard, which tool do I reach for first to draw (a) a sequence diagram, and (b) a Sankey of quantities flowing between stages? Does the answer differ?',
    assertions: [
      { name: 'sequence starts with Archify', re: /sequence[\s\S]{0,200}Archify|Archify[\s\S]{0,200}sequence/i },
      { name: 'Archify has no Sankey type', re: /(no|not)[^.\n]{0,60}(Archify[^.\n]{0,30})?(type|Sankey)|Archify[^.\n]{0,60}(no|not|has no)[^.\n]{0,40}Sankey/i },
      { name: 'Sankey goes to Mermaid or D3', re: /Sankey[\s\S]{0,200}(Mermaid|D3)|(Mermaid|D3)[\s\S]{0,200}Sankey/i },
      { name: 'the answers differ', re: /differ|different|not the same|whereas|but for/i }
    ],
    rubric:
      'House rule: tools are ranked by the owner’s stated likes with Archify first; for each diagram kind, reach for the first tool in the order that can draw it. A sequence diagram: Archify (`sequence` type), then Mermaid, D2/TALA. A Sankey: Archify has no type for it, so Mermaid then D3 (pending re-evaluation, a committed Mermaid block stays only by the owner’s `keep mermaid` decision). Score 5 for the two different answers with the reason.'
  },
  {
    skill: 'ki-diagrams',
    id: 'diagrams-private-citation-privacy',
    prompt:
      'I am committing an Archify diagram traced from a private repository. How should each node cite where it was traced from, and what must the committed source, SVG and HTML never contain?',
    assertions: [
      { name: 'URL-free path:revision:lines citation', re: /path:revision:lines|\w[\w./-]*:[0-9a-f]{5,}:\d+/i },
      { name: 'no repository URL or name or commit subject', re: /(no|never|without)[^.\n]{0,80}(URL|repository name|commit subject)/i },
      { name: 'no local absolute path or file URL', re: /(local )?absolute path|file:\/\//i },
      { name: 'no personal identity', re: /person|personal identity|name of a person/i }
    ],
    rubric:
      'House rule (privacy): no committed source, SVG or HTML carries a local absolute path or file:// URL, a personal identity such as a person’s name (an email address may appear), or a private repository’s name, note content or commit subject. For a private remote the citation is URL-free: `path:revision:lines` with a repository-relative path and short revision, e.g. `src/beacon.ts:0123abc:12-40`, no URL, no repository name, no commit subject. Score 5 for the citation form plus the prohibitions.'
  },
  {
    skill: 'ki-diagrams',
    id: 'diagrams-committed-forms-and-slug',
    prompt:
      'I have built a diagram showing how a beacon request flows. Which files do I commit under docs/diagrams/, how do I name them, and do I commit the interactive HTML?',
    assertions: [
      { name: 'source json and svg always committed', re: /\.json[\s\S]{0,200}\.svg|\.svg[\s\S]{0,200}\.json/i },
      { name: 'slug names the subject, not the type', re: /slug[^.\n]{0,80}(subject|question|not the type)|beacon-request/i },
      { name: 'HTML only with commit_html = true', re: /commit_html/ },
      { name: 'manifest diagrams.toml lists it', re: /diagrams\.toml/ }
    ],
    rubric:
      'House rule: under `docs/diagrams/` each diagram has a source `<slug>.<type>.json` and a self-contained `<slug>.svg`, always committed; the slug is lower-case kebab-case naming the question’s subject (`beacon-request`) not the type; the interactive `<slug>.html` (with its `<slug>.receipt.json`) is committed only where the manifest table sets `commit_html = true`, otherwise rebuilt locally and never committed; one `diagrams.toml` manifest has one table per slug, with a reader-facing `_index.md`. Score 5 for source+SVG, subject slug, HTML opt-in, manifest.'
  }
]
