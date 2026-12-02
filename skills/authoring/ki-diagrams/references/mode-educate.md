---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode EDUCATE - start a diagram set

1. Confirm Archify is installed (`[skill.archify]` in the Rig skills configuration, source `tt-a1i/archify`). Without it, stop and give that install instruction.

2. Activate the skill with `ki repo skill add ki-diagrams`.

3. Choose the starter set with the owner. No set is mandatory; recommend by repository shape:

   | Shape                    | Recommended starter set                       |
   | ------------------------ | --------------------------------------------- |
   | Project or backpack      | One `architecture` and one `workflow`         |
   | MCP server               | One `architecture` and one request `sequence` |
   | Knowledge Base           | None by default                               |

4. Copy `docs/diagrams/diagrams.toml` and `docs/diagrams/_index.md` from the skill's [`assets/`](../assets/), and write one manifest table and one `_index.md` section per chosen diagram before authoring it. Choose each type from its question as [the standard](standard-diagrams.md#43-choosing-a-diagram-type) maps it.

5. Author each source with the Archify skill, tracing every node to a repository-relative file and line, then finalize, export and set `last_checked` exactly as [REFRESH](mode-refresh.md) does.

6. Confirm a Google Chrome or Chromium is on the machine that will export SVGs (`bun <ki-diagrams>/scripts/export-svg.ts --help` names the `ARCHIFY_CHROME` override); nothing is installed into the repository for it. Keep `+/diagrams/` out of version control; a diagram whose HTML is committed sets `commit_html = true`, and the build command copies it to `docs/diagrams/`.

7. Run [AUDIT](mode-audit.md).
