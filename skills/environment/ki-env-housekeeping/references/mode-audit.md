---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode AUDIT — inspect bounded agent-host state

**Precondition:** the repository declares `ki-env-housekeeping`. Each runtime section applies where the repository's `supported_runtimes` names that runtime, where the skill table sets that runtime's own policy key (`claude_auto_memory` or `chatgpt_auto_memory`), or where `supported_runtimes` cannot be read, and states any further precondition of its own as its first step.

1. Run `ki repo audit --skill ki-env-housekeeping`. It runs the shared criteria and the checks of each runtime that applies, as the precondition sets, and reports any other runtime as not applicable; then review the evidence against [the shared rules](standard-housekeeping.md).

## Runtime binding: `claude`

2. Where the repository does not yet declare the skill, run `ki repo educate --skill ki-env-housekeeping` once to declare it, then run `ki repo audit --skill ki-env-housekeeping` for selected native-memory evidence and its bounded store. The audit first establishes a selected native directory from readable local settings. Missing, malformed, disabled or unsupported, and out-of-bounds override evidence is a **FAIL**; it never assumes the default. A selected but absent physical directory is **NA**. The audit never traverses arbitrary user paths or foreign project memories.

3. `IDX-6` inspects the selected repository memory only.

4. Apply the **[J]** items in [the rubric](rubric.md) by reading each memory file: Why/How-to-apply structure, absolute dates, CLAUDE.md-duplication candidates, neutral tone, staleness, and semantic index organisation.

5. For sessions, artifacts, backups, plugins, and caches, read only the declared folders [the `claude` reference](standard-runtime-claude.md#412-the-domain) names, directly and read-only, for counts, sizes and ages, and apply this skill's judgment. Report a missing, unreadable or out-of-bounds path as **unavailable**; never substitute another path.

6. Report one findings table, mechanical evidence first and the judgment pass second.

## Runtime binding: `chatgpt`

7. Run `ki repo audit --skill ki-env-housekeeping` for the explicit Codex memory policy and bounded local-store evidence. Missing, unreadable, or unsafe evidence is unavailable or failing evidence, never a fallback to arbitrary paths. Codex session inventory is a separate explicit operation, the steps below.

8. Before the Codex session inventory, confirm its preconditions:
   - The target resolves to one physical Git repository.
   - The installed `codex` command supports app-server with the documented protocol.
   - The caller understands that output is a review artifact, not approval to delete.

9. From the skill root, run:

    ```bash
    bun scripts/app-server.ts inventory --repo /absolute/path/to/repository
    ```

10. Capture standard output as the review artifact only when the user requests a durable file. Standard error carries diagnostics and is not part of the artifact.

11. Review the physical repository path, installed version, active and archived roots, and every descendant ID. The artifact intentionally contains no preview, name, turns, items, or transcript content.

12. Stop after presenting the artifact. AUDIT never invokes `thread/delete`.
