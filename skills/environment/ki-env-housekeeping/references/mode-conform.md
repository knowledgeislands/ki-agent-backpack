---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode CONFORM — repair bounded agent-host state

**Precondition:** a fresh AUDIT of the repository. Each runtime section applies where the repository's `supported_runtimes` names that runtime, where the skill table sets that runtime's own policy key (`claude_auto_memory` or `chatgpt_auto_memory`), or where `supported_runtimes` cannot be read, and states any further precondition of its own as its first step.

1. Run [AUDIT](mode-audit.md) first. There is no shared conform action: each runtime section proposes only the safe repairs its host allows, and deletion always needs separate, explicit authority. The host may regenerate this skill's rubric publication through `ki repo conform --skill ki-env-housekeeping --repo <repo> --dry-run`.

## Runtime binding: `claude`

2. On that fresh AUDIT, run `ki repo conform --skill ki-env-housekeeping` to propose only the two safe transactional repairs in the selected repository's already selected, bounded physical memory directory: aligning a frontmatter name with its contained physical filename and appending an unindexed contained memory file to an existing physical MEMORY.md. The host validates and publishes the shared-session proposal.

3. Fix other memory findings deliberately. Dangling-entry removal, incomplete frontmatter, duplicate names, malformed generated markers, promotion and deletion, and Headroom database deletion remain manual because they require content or destructive judgment.

4. Non-memory cleanup is outside this conform operation. Use a paired server only after its registration, access exposure, and destructive authority are independently established; confirm destructive targets immediately before acting.

5. Re-run [AUDIT](mode-audit.md) until clean.

## Runtime binding: `chatgpt`

6. There is no local-store or memory-file conform action. Acquisition and any later source-retention decision are separate, explicitly authorised operations. Codex session deletion requires the Codex CONFORM procedure and exact confirmation; it is never an automatic repository conform action.

7. Before deleting Codex sessions, confirm the preconditions:
   - The user has reviewed a fresh AUDIT artifact.
   - The user explicitly names every root thread to delete.
   - The selected repository, artifact, and installed Codex runtime remain unchanged.

8. From the skill root, run one command with the selected root IDs:

    ```bash
    bun scripts/app-server.ts delete \
      --repo /absolute/path/to/repository \
      --artifact /absolute/path/to/review.json \
      --thread THREAD_ID \
      --confirm PERMANENTLY_DELETE_SELECTED_CODEX_THREADS
    ```

9. Repeat `--thread THREAD_ID` for additional reviewed roots. Never select a descendant separately; deleting its reviewed root already removes it.

10. The adapter validates the entire selection before the first deletion. If any identity, version, protocol, archive state, timestamp, or descendant set differs, stop and run AUDIT again.

11. After success, re-run AUDIT and confirm the selected roots and descendants are absent. Report partial execution explicitly if app-server fails after any successful delete; do not retry without a new artifact and review.
