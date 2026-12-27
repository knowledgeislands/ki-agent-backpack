---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode AUDIT

Run `ki repo audit --skill ki-env-tokenomics` to validate the selected repository's declared portable tokenomics policy. The same audit collects each declared runtime's evidence under its runtime reference, the [`claude`](standard-runtime-claude.md) or [`chatgpt`](standard-runtime-chatgpt.md) family's. A runtime's checks run where `supported_runtimes` names it, where its family's own key, `claude_evidence` or `chatgpt_evidence`, is `true`, or where `supported_runtimes` cannot be read; anywhere else the audit reports that runtime as not applicable. Report declared policy separately from runtime observations. Do not report measurement, attribution, overage, effective model, or billing without authorised runtime evidence. Observed usage is measured by SNAPSHOT, not by an audit.

## Runtime binding

- **`claude-code`** (`CLAUDESURF`, `CLAUDERUN`): read only the selected repository's physical source files, report direct structural observations, and explicitly mark effective-session facts and measurements unavailable rather than guessing. It does not read user-home state, another repository's state, live session state, or symlinked evidence roots, and reports structural presence only, never configuration values.
- **`chatgpt-codex`** (`CODEXSURF`, `CODEXNA`): inspect only selected-repository physical sources, report direct structural observations, and mark effective-session facts, billing, and transcript measurements unavailable. It does not inspect user-home state, Claude state, arbitrary local caches, or undocumented local state. It parses the selected trusted project TOML only to verify its shape and never reports values, including environment variables, API keys, headers, or credential-bearing configuration.
