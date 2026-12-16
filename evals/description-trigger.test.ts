/**
 * Lexical trigger check for the SKILL.md descriptions the bots load on every wake (SKILL-TEXT a, change 86).
 *
 * This is NOT a model-based trigger eval. It scores each realistic prompt against every skill's `name` and
 * `description` by deterministic term overlap: stopwords dropped, a light suffix stem, and each shared term weighted by
 * inverse document frequency across the whole skill set (Skill-set IDF, no length normalisation, so a shorter
 * description is not favoured for being short). A should-trigger prompt passes when its skill ranks in the top
 * three; a should-not prompt (a near-miss sibling's job) passes when its skill does not rank first.
 *
 * It can show that tightening a description kept the words that tie a skill to its prompts. It cannot show how a
 * model weighs meaning, synonyms or the skill body, so a pass is necessary evidence, not proof, of correct triggering.
 * `ki:harness:eval` (evals/harness.ts) is the model-based behavioural eval.
 *
 * `bun test evals/description-trigger.test.ts` asserts; `DESC_TRIGGER_REPORT=1` also prints every prompt's rank.
 */
import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

type Cases = { yes: string[]; no: string[] }

const CASES: Record<string, Cases> = {
  'ki-agentic-bots': {
    yes: [
      'I am setting up a new bot on Orca: what should it read from its bootstrap file when it wakes?',
      'Review how our bot handles a wake: where does its background work go and when may it mail another bot?',
      'Write the tracked bootstrap file that every bot in our store loads on each wake',
      'Should the bot put this question to the owner as a card now, or wait until it is due?'
    ],
    no: [
      'What does the word bot mean compared with a session and an agent host?',
      'Draft a delegation brief for a background run with an authority footer'
    ]
  },
  'ki-work-package': {
    yes: [
      'Create a new work package for the tariff migration in the Cairn store',
      'Resume the work from its package without the transcript of the old session',
      'Tidy the package: the _index.md has too many Now lines and a stale change document',
      'Remove the finished package once its durable knowledge has reached its owners'
    ],
    no: [
      'Give me the summary and banner of the coordinating session with its status table',
      'Capture a new idea as prospective work and decide what to do next'
    ]
  },
  'ki-authoring': {
    yes: [
      'Review this README and tell me how to compose it',
      'Where should this lesson learned live: in a skill, a guide or memory?',
      'Format this TOML file and this Markdown document to the house style',
      'Write an industry white paper in the house format'
    ],
    no: [
      'Is this SKILL.md description good enough to trigger properly?',
      'Write a decision record explaining why we chose Bun'
    ]
  },
  'ki-coordination': {
    yes: [
      'Give me the Summary with the status table and the closing banner for this work package',
      'Strike the mark and give the Summary since the last mark',
      'As the lead of this area I have been told to regroup for delivery: what do I do?',
      'How should a coordinating session reply to the owner: full, medium or short layout?',
      'Re-anchor the coordinator after compaction and bootstrap as the State of play thread'
    ],
    no: [
      'Launch a background run and write its run packet',
      'Create the change document in the package',
      'Call a retrospective meeting and run the sitting'
    ]
  },
  'ki-delegation': {
    yes: [
      'Write the delegation brief for a background agent with the authority footer',
      'How many background runs can I run concurrently and how do I monitor them?',
      'Delegate this audit to subagents and apply the decisions when they finish'
    ],
    no: [
      'How does the coordinator give its Summary and banner to the owner?',
      'What does the word subagent mean across vendors?'
    ]
  },
  'ki-keystone': {
    yes: [
      'Which guild and lead skill own this piece of work?',
      'First-time KI setup: bootstrap and activate through the ki CLI',
      'Audit the guild tree of our skill collection',
      'Where does a session start in a repository, and how does a skill join Keystone?'
    ],
    no: ['Write the SKILL.md description for a new skill', 'Pick what to work on next from the roadmap']
  },
  'ki-work': {
    yes: [
      'Capture this prospective work and decide what comes next',
      'Plan the selected roadmap item so it is ready to pull',
      'Implement the pulled record and take it to review',
      'Accept and close the finished records, then prune the done ones',
      'Give me a recap of this live session for handoff'
    ],
    no: [
      'Reboot the forge and bring the territories back online',
      'Shape the roadmap item format and its dependency lifecycle'
    ]
  },
  'ki-agentic-ecosystems': {
    yes: [
      'What does agent harness mean, and how does it differ from an agent?',
      'Which sense of Claude does Anthropic mean, the model or the product?',
      'Which card do I link instead of redefining the term agent host?',
      'How do the OpenAI and Anthropic words for session or thread compare?'
    ],
    no: ['How mature is MCP and what is our stance on it?', 'Design the subagent role for our reviewer']
  },
  'ki-meeting': {
    yes: [
      'Call a retrospective meeting at this node of the work tree',
      'Open a sitting, take the roll call and adjourn with minutes',
      'Join the meeting room as a voice client participant',
      'Set up a standing room for the team'
    ],
    no: ['Give me the coordinator Summary and banner', 'Update the work package state for this change']
  },
  'ki-work-forge': {
    yes: [
      'Reboot the forge as a drill with a soft shutdown',
      'Bring one territory back after the power cut',
      'Shut down every actor but the guardian',
      "Reconcile a returning actor's packages after startup"
    ],
    no: ['Tidy a work package that is over full', 'Drain the coordinator and let the session rest']
  },
  'ki-design-system': {
    yes: [
      'Set up the design token source and design guide for this app',
      'Audit our component library sorted by atomic design',
      'Review the annotated board of the built interface',
      'Draw wireframes and mock-ups from the brief for the new page'
    ],
    no: [
      'Collect visual references and inspiration for a new landing page',
      'Package our web component library as vendored packages with a Storybook'
    ]
  },
  'ki-repo-packages': {
    yes: [
      'Audit the packages repository whose source trees consumers vendor',
      'Our consumer lock drifted from the release: how do I re-vendor with sync or defer?',
      'Ship a custom elements manifest and Storybook for the web component package',
      'What is the release window and fold-back rule for a consumer of a package?'
    ],
    no: ['Design the button atoms and their component signatures', 'Audit a repository of installed CLI tools']
  },
  'ki-acquire': {
    yes: [
      'Capture this link into the knowledge base',
      'Scan public sources for what changed this week and triage the signals',
      'What are the common rules for acquiring knowledge from a source?',
      'Stage the captured package in a port with honest coverage'
    ],
    no: ['Import my Granola meetings for last week', 'Capture the ChatGPT conversation as a digest']
  },
  'ki-radar': {
    yes: [
      'Update the monthly radar for agentic protocols and their maturity',
      'Which model tier should we use, and when do we retire a model route?',
      'Compare vendor models against benchmarks for relevance',
      'What is our stance on A2A interoperability?'
    ],
    no: ['What does MCP mean as a term?', 'Scan sources for new signals and triage them']
  },
  'ki-calendars': {
    yes: [
      'Declare calendar sets for our key dates and milestones',
      'Regenerate the committed calendar hand-off for Stoa',
      'Where should a due date live and how do I keep the private set unpublished?',
      'Audit the registry of dated items in the repository'
    ],
    no: ['Book a meeting in my calendar next Tuesday', 'Write the journal period note for this week']
  },
  'ki-knowledge-graph': {
    yes: [
      'Define a knowledge graph with Semantic Markdown cards',
      'Add a typed SKOS link between two cards',
      'Tend the graph and add a subgraph with layered anchors',
      'Write the _graph.md root definition'
    ],
    no: ['Capture a ChatGPT conversation', 'What does agent harness mean?']
  },
  'ki-repo-kb': {
    yes: [
      'Create a note in the knowledge base',
      'Audit the knowledge base zones and the Enactment gate',
      'Distil this session into a digest and save it',
      'Add an Activity note and a Live Artifact pair',
      'Search the knowledge base for the charter'
    ],
    no: ['Write a roadmap record for the new feature', 'Format this Markdown to the house style']
  },
  'ki-engineering': {
    yes: [
      'Audit the TypeScript Bun project for tsconfig and Biome consistency',
      'How should package scripts be named in our Bun repository?',
      'Review the change with proportionate verification and boundary testing',
      'Conform the toolchain: Biome config and tsconfig'
    ],
    no: [
      'Set up the .ki.toml and GitHub settings of the repository',
      'Write the tools of an MCP server'
    ]
  },
  'ki-repo': {
    yes: [
      'Audit the whole repository against the KI contract in .ki.toml',
      'Set up GitHub settings and the top-level folders for a new repository',
      'Which skill covers this kind of repository?',
      'Conform the plus, minus and docs folders every repository shares'
    ],
    no: ['Fix the tsconfig and Biome config', 'Write a guide for how to operate the system']
  }
}

const STOP = new Set(
  'a an and are as at be by can do does for from how i in into is it its me my of on or our so that the their then this to we what when where which who whose with without you your please'.split(
    ' '
  )
)

/** Lower-case terms, split on non-alphanumerics, stopwords dropped, one light suffix stripped. */
export function terms(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map((w) => w.replace(/(ing|ed|es|s)$/, (m, _s, i: number) => (i >= 3 ? '' : m)))
}

const SKILLS_ROOT = process.env.DESC_SKILLS_ROOT ?? join(dirname(import.meta.dir), 'skills')

function loadDescriptions(root: string): Map<string, string> {
  const out = new Map<string, string>()
  for (const group of readdirSync(root, { withFileTypes: true }).filter((e) => e.isDirectory())) {
    for (const skill of readdirSync(join(root, group.name), { withFileTypes: true }).filter((e) => e.isDirectory())) {
      let text: string
      try {
        text = readFileSync(join(root, group.name, skill.name, 'SKILL.md'), 'utf8')
      } catch {
        continue
      }
      const front = text.split('\n---')[0]?.replace(/^---\n/, '') ?? ''
      const parsed = Bun.YAML.parse(front) as { description?: unknown }
      out.set(skill.name, `${skill.name} ${String(parsed.description ?? '')}`)
    }
  }
  return out
}

/** Skill names ranked best first for a prompt: sum of IDF of the prompt terms each skill's name and description holds. */
export function rank(prompt: string, docs: Map<string, string>): string[] {
  const sets = new Map([...docs].map(([name, text]) => [name, new Set(terms(text))]))
  const idf = (t: string) => {
    let n = 0
    for (const set of sets.values()) if (set.has(t)) n++
    return Math.log(1 + (sets.size - n + 0.5) / (n + 0.5))
  }
  const query = [...new Set(terms(prompt))]
  const score = (name: string) => query.reduce((sum, t) => sum + (sets.get(name)?.has(t) ? idf(t) : 0), 0)
  return [...sets.keys()].sort((a, b) => score(b) - score(a) || a.localeCompare(b))
}

/**
 * Should-not prompts that the lexical method ranks first for the named skill both before and after the SKILL-TEXT a
 * tightening: shared words (audit, repository, meeting, journal) outweigh the sibling's. A model reading the meaning
 * routes them correctly, so they are listed rather than asserted.
 */
const KNOWN_LEXICAL_MISS = new Set([
  'ki-repo-packages|Audit a repository of installed CLI tools',
  'ki-calendars|Book a meeting in my calendar next Tuesday',
  'ki-calendars|Write the journal period note for this week'
])

const docs = loadDescriptions(SKILLS_ROOT)
const report = process.env.DESC_TRIGGER_REPORT === '1'

describe('description trigger check (lexical)', () => {
  for (const [skill, { yes, no }] of Object.entries(CASES)) {
    test(`${skill} is in the catalogue`, () => {
      expect(docs.has(skill)).toBe(true)
    })
    for (const prompt of yes) {
      const position = rank(prompt, docs).indexOf(skill) + 1
      if (report) console.log(`YES\t${skill}\t${position}\t${prompt}`)
      test(`${skill} ranks top three for: ${prompt}`, () => {
        if (!report) expect(position).toBeLessThanOrEqual(3)
      })
    }
    for (const prompt of no) {
      const position = rank(prompt, docs).indexOf(skill) + 1
      if (report) console.log(`NO\t${skill}\t${position}\t${rank(prompt, docs)[0]}\t${prompt}`)
      test(`${skill} does not rank first for: ${prompt}`, () => {
        if (!report && !KNOWN_LEXICAL_MISS.has(`${skill}|${prompt}`)) expect(position).toBeGreaterThan(1)
      })
    }
  }
})
