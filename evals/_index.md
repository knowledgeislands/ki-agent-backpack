# Skill evals

A quick way to check that a skill **actually changes what the model does** — not just that its `SKILL.md` is well-formed (that part is what `ki repo audit --skill ki-skills` checks). This is the behavioural half of what the `ki-skills` rubric asks of a skill.

The idea is simple: take a question the skill is meant to help with, ask the model **twice** — once with the skill off, once with it on — and compare. If the skill is pulling its weight, the "on" answer should be clearly better.

It's a **rough signal, not a gate.** The model's output varies from run to run, so treat it as a sanity check (a WARN), never a build blocker.

## Run it

```bash
bun run ki:harness:eval                        # all scenarios, on Sonnet
bun run ki:harness:eval --model opus           # pick a model: sonnet | opus | haiku
bun run ki:harness:eval --scenario toml-style  # just one scenario
bun run ki:harness:eval --runs 3               # repeat 3× and average — steadier signal
```

It drives your local `claude` CLI (no API key needed), so each run spends a little of your normal quota. The summary prints the rough cost.

## Skill reach check

The skill-reach check: every Orca bot loads exactly its computed skill set, the core skills plus the skills the store's `BOTS.md` points to plus those its packages' primary repositories declare, and, where the store still holds the rule map, every rule-map target lies inside the set of each bot its rule applies to. `ki repo audit` in this backpack runs it as `ki-repo-backpack` REACH-1 wherever the store and bot homes are present, and reports it not applicable in CI. Each bot home is matched to its roster actor, an Orca id suffix on the folder name stripped; a home matching no actor, or sharing one, fails. The command below prints the per-bot table over the same engine, its `--core` reads another core file in place of `BOTS.md`, so a new bootstrap can be checked before it lands, and its `--sync` relinks the matched bot homes. It reads the retired-skill list from `ki skill retired --format json`, so a retired skill a bot still names or links warns with its successor, as in REACH-1; where `ki` is missing or that command fails, it says so and runs without the list.

```bash
bun run ki:skill-reach:check                      # table by bot; the store resolves through the KI registry
bun run ki:skill-reach:check <store> --json       # another store path, JSON output
bun run ki:skill-reach:check --core <file>        # read this core file's skill pointers in place of BOTS.md
```

## Description trigger cases

`description-trigger.toml` holds realistic prompts each skill should win, and near-miss prompts a sibling should win. `ki repo audit` runs them as `ki-skills` COLL-3, a lexical ranking over every description, and `bun test evals/description-trigger.test.ts` asserts the same cases.

## How it works

For each scenario it asks the same question twice, in a throwaway directory:

- **without the skill** — the `Skill` tool is blocked, so no skill can load. This is the "before".
- **with the skill** — the skill is loaded and allowed to read its own `references/` files. This is the "after".

Then it scores both answers two ways:

- **assertions** — plain regex checks for the specific facts the skill should produce (e.g. the exact zone names). The hard signal.
- **judge** — a second model rates each answer 0–5 against the scenario's rubric. The soft signal.

Each scenario ends with a verdict — **skill helped / regressed / no difference** — and the run prints a summary.

## Reading a result — three things to keep in mind

1. **It wobbles.** One run is a hint, not proof. Use `--runs 3` (or more) to average out the noise before trusting a result.
2. **"No difference" is sometimes the honest answer.** Both runs still load your normal `~/.claude/CLAUDE.md`, so the score measures the skill's value _on top of_ what the model already knows. If a fact is just common knowledge, the skill can't improve on it — "no difference" is correct, not a fault. So aim scenarios at things the model _couldn't_ already know (see below).
3. **Deep detail in `references/` only helps if the model opens it.** A one-shot run reads a reference file only if it decides to. A scenario can score low purely because the model never opened the reference — which is itself worth knowing: it usually means that detail should move into the main `SKILL.md`.

## Adding scenarios

One file per skill in `scenarios/` (e.g. `scenarios/ki-repo-kb.ts`), each exporting a list of scenarios. A scenario is just three things: a **prompt**, some regex **assertions**, and a judge **rubric**. Copy an existing file for the shape, then add it to the `ALL` list in [`harness.ts`](harness.ts). The deterministic registry test fails when a physical scenario module is unregistered, registered more than once, or reuses a scenario ID; it never invokes a model.

Aim for **3+ per skill**, and test your **house-specific** names, paths, and rules — not general best practice, which the model knows with or without the skill.

## Where it stands

Nearly every skill has scenarios — including authoring, binding, bootstrap, decision records, engineering, feature definitions, handoffs, housekeeping, KB capabilities, MCP, plugins, repository governance, roadmaps, skills, subagents, tokenomics, and both website layers. The matrix run across Haiku, Sonnet, and Opus covered the original set, and the result in one line was: **on house-specific facts, loading a skill reliably takes the model from "I don't know" to the right answer — on every model.** That's the whole point, confirmed. Newer scenarios are not yet in a matrix run — re-run `bun run ki:harness:eval` to regenerate `evals/results/`.

## Deterministic gates

These behavioural evals remain advisory. Deterministic rubric and hook fixtures run through the repository's bare `bun run test` command, while native repository mechanics run through `ki repo audit`. Command behaviour itself is tested in `tools-ki`; this harness does not maintain a second guide-driven executor fixture.

The one skill left uncovered is **`ki-repo-backpack`, and that is by design.** Its assertions are pure bundle _structure_ that the native `ki-repo-backpack` audit already checks mechanically, and the no-skill-baseline method here rewards a recallable house fact. If a planted-violation scenario ever clears the "the model couldn't already know this" bar, revisit that choice.

**For routine runs, use Sonnet — it's the most cost-effective arm.** A full matrix (every scenario × 3 runs) costs roughly **$9 on Haiku, $23 on Sonnet, $34 on Opus** at the original scenario count. Opus gives no cleaner signal than Sonnet for about 50% more, so keep it for occasional confirmation; Sonnet is a representative, trustworthy model at a sensible price. (Haiku is cheapest and did well here, but a stronger model is the safer regression proxy.) Run results aren't checked in — they're regeneratable, so just re-run `bun run ki:harness:eval`.
