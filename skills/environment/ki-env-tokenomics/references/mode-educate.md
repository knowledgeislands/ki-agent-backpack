---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode EDUCATE

Declare `[skills.ki-env-tokenomics]` in the selected repository only when it needs an override from the portable defaults. Choose a purpose-based `preferred_model_type`; the repository's `supported_runtimes` selects which runtime references apply. To explain the token snapshot, walk through [the worked example](exemplars.md#a-snapshot-worked-example) against [the snapshot standard](standard-snapshot.md).

## Runtime binding

Declare `claude-code` only for repositories that support Claude Code, and `chatgpt-codex` only for repositories that support Codex; neither runtime reference scaffolds runtime state.
