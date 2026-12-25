# CLAUDE.md — ki-agent-backpack

@AGENTS.md

The runtime-neutral orientation lives in [AGENTS.md](AGENTS.md), imported above. This appendix contains only Claude-Code-specific repository detail.

## Claude Code specifics

- **Hooks** — the canonical backpack carries the global hook payloads listed in [hooks/_index.md](hooks/_index.md#payload), but `ki` does not write `.claude/settings.json`. A user-environment manager binds them into settings.
