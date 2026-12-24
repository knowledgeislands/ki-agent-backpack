# Task: <one-line outcome>

Model: <sonnet by default; opus only for design, judgement or hard code work, with the reason in one line. Also set as the agent host's model setting for the run.>

<Owner> decided this on <date>: <the decision, as applied in the change document>. It is applied in `work/<territory>/<id>/<NN-slug>.change.md` in the Cairn store.

<What is ruled out, any context the agent cannot discover, and the files, records by full identifier and decisions to read, by path or link, never pasted; you read them yourself. The brief's own text stays within about 400 words.>

1. <Step.>
2. <Step.>
3. **Verify:** <the checks that prove the outcome.>
4. **Land:** <how the work lands under the footer: pushed to `main` for high-confidence or reversible work, or the named branch and pull request where something major is at stake; and the theme record, `record/<theme>.md` in the Cairn store, whose New since this run adds to, where it does.>

**Report** to `<report path>` in your run packet, outside every repository, or as your final message where the brief names no path, as an owner report: the heading `# <work title> › <run name>` and the bold line `**Run report at <local time>**`, then `## Done`, closing with one line, `**Lessons:** <what this run taught the next one>` or `**Lessons:** None`, `## In Progress` and `## Queries`, each query carrying **Context**, **Query** and lettered **Options** as separate paragraphs with a blank line between them, each option its own paragraph, `a) (recommended, confidence <level> - <reason>)` first and no bullets, closing the queries with a reply block, one fenced `text` block holding only the text to send back, the queries grouped under numbered headings in priority order, `<n> · <what the group is>`, adding `, can run while you're away` where the group can, a blank line between groups, and one line per query, its tag, the recommended letter and its confidence in brackets, as `<TAG> a (high)`, in plain English with a technical term only where needed and explained once, keeping links to work items and records; where the brief asks for findings, add `## Findings` between `## In Progress` and `## Queries`, each finding a `### <TAG> - <title>` heading opening with its **Goal**, **Scope** and **As of** lines before any table, and write it also to the finding file the brief names. The report carries no reply id and no footer, and its first non-blank line is its `#` heading, after front matter if the report has any. Run tools quietly under the ki-coordination [quiet-tools rule](../../../work/ki-coordination/references/standard-coordination.md#quiet-tools): run Git with `-q`, never paste gate, audit or Git output, and report each outcome in one line. Owner reports and run reports omit routine push state and other sessions' stacked commits; if your own unit could not be published because its push failed, Done names the affected unit and reason. A Stop keeps nothing about pushes beyond a failure.

Temporary output goes in <temporary>/, outside every repository; never remove it yourself, the session that started you removes it once your report's outcomes are homed, so home what must survive first. Write nothing into the work package in the Cairn store beyond a change document this brief names.

Do not use background subagents. Never end your session while waiting.

**Run cap:** stop at about 100 tool calls or at your first context compaction, whichever comes first. Then write your state to `<state file path>`: what is done, what is left, the files and commits involved, and the next step; name that file in your report and end. A fresh run carries on from it.

**Independence**, in a review run: form your own view from the evidence before you weigh anything the brief says was decided. Earlier decisions are dated facts, not premises, and you may challenge any of them: where the evidence suggests one was wrong, name it by what it decided and its date and give your reason, as well as answering what was asked. A challenge goes to the owner and is never acted on without them.
