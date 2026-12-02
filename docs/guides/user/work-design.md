# Run a work design loop

Use the `ki-work design` skill to shape a Project, an Initiative or a cross-cutting model before any work record exists. The skill's standard, `references/standard-work-design.md`, owns the stage contracts; this guide explains when and how to start it.

The loop was the `ki-design-loop` skill until 14 October 2026 and the `ki-work-design` skill until 14 November 2026; `/ki-work design` is the current command.

## When to use it

Start a design loop when you have a proposal whose shape is still open and a wrong choice would be costly to unwind:

- a new Project or Initiative, such as Techné;
- a model several skills or repositories must share, such as the roadmap model of 7 October 2026;
- a migration across the estate.

Skip it when the work already has a clear goal. Capture that with `ki-work next` and ready it with `ki-work plan`.

## Start it

Invoke the skill by name with the subject's slug:

```text
/ki-work design start techne
```

The agent asks for anything missing - the owning repository and your proposal - and then writes and commits the brief. To pick up a design in a later session, run `/ki-work design resume techne`; it reads the committed artefacts and continues at the first missing stage. `/ki-work design help` explains the loop without writing anything.

## What happens

1. **Brief.** The agent records the problem, your proposal verbatim, the facts already established, and its own numbered reflection.
2. **Reviews.** At least two independent, read-only reviews on different models or runtimes. Each forms its own view, fact-checks the brief, and marks every point Agree, Differ or Add.
3. **Merged report.** One report settles disputes on evidence, not by vote, and puts at most about eight decisions to you, each with options and a recommendation.
4. **Decisions.** You answer in your own words. Include any authority grant, its completion target, and what may be pushed or pruned.
5. **Rollout.** The agent captures the records your decisions call for and delivers one pilot before any parallel wave.

## Where the artefacts go

Everything lives in the repository that owns the subject: the territory Capital for a Project or Initiative, or the owning repository for a local design.

- The brief, reviews, report and decisions go verbatim in a `design/` folder beside the subject, sharing one slug prefix such as `techne-brief.md`. In a Capital that is `Streams/Projects/<slug>/design/`, or `Streams/Initiatives/<slug>/design/` for a subject not yet registered as a Project. The Project note becomes its folder's note, `Streams/Projects/<slug>/<slug>.md`, and `design/` carries a short `design.md` index. A repository without `Streams/` uses `docs/design/<slug>/`.
- Each artefact is committed as it is produced.
- The artefacts are temporary. Once the outcome is consolidated, the design folder is deleted.
- A Decision Record follows only when a decision changes, and an existing record that owns the concern is refined in place. It states the decision as it now stands and cites none of the artefacts.

Local state keeps only runtime material such as agent prompts and status files.

## Hand-off

The loop ends when the rollout is captured. From there:

- `ki-work next` captures each record with the relevant decisions in its Context, and selects the pilot;
- `ki-work plan` readies each record against the decisions;
- `ki-work implement` delivers each pulled record through its package; while you are away the coordinator delivers independent ones in frozen waves under your unattended-window grant, and `ki-work accept` closes a wave's records only where that grant names closure.

The loop never decides for you, and never pushes, prunes or accepts beyond the grant your decisions file quotes.
