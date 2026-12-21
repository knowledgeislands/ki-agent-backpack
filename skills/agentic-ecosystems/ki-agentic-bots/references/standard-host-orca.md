---
ki-document-type: standard@2026-12-21T23:30:00Z
ki-revised: 2026-12-21T23:30:00Z
ki-status: in force
---

# Orca binding for bots

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Runtime binding](#41-runtime-binding)

## 1. Introduction

What [the bot practice standard](standard-bots.md) means on Orca, read from Orca 1.4.284 on 2 December 2026. Orca's bots are in beta and change from release to release; the commands below are the literal forms, and Orca's own documentation and command help govern them.

[Back to contents](#contents)

## 2. Scope

The mechanics of one host, Orca. The portable rules stay in the bot practice standard.

[Back to contents](#contents)

## 3. Terms and definitions

The terms of [the bot practice standard](standard-bots.md#3-terms-and-definitions).

[Back to contents](#contents)

## 4. Rules

### 4.1 Runtime binding

- **Home and files.** A bot lives in its own folder under `~/.orca/bots/`, not a Git repository. Orca owns `AGENTS.md`, `CLAUDE.md` and `bot.json` there and rewrites edits to them, but leaves `.claude/settings.json` alone, so a coordinating seat's home selects the output style there, and the user environment keeps that selection to the seats of [4.2](standard-bots.md#42-the-bootstrap-on-every-wake). `SOUL.md`'s first paragraph is the bot's description. Orca reads `SOUL.md` and the first 200 lines of `MEMORY.md` once, at a chat's start, so a change shows only in a new chat. `MEMORY.md` is one fact per line, removed only by `orca bot memory forget`. `orca bot new-chat` runs only from the Home Chat and only when the owner asks to start fresh; it ends that conversation, which stays in history, and starts a new Home Chat that reads both files again. The bot's picture is a 512 × 512 `avatar.png` the owner uploads in Orca's window; edits to `bot.json` do not stick.
- **The override.** Orca's rules tell a bot to hand code work to a worker unless its Orca `SOUL.md` says otherwise, so the override of [4.4](standard-bots.md#44-background-work) is written there. That file holds the purpose paragraph, a pointer to the roster soul and the override, and nothing more; paths in it start at `~`.
- **Wakes.** The owner's chat and mail land in the Home Chat, which continues until a compaction; mail sent `--chat new` starts a new chat. An automation runs as a new conversation each time by default, except one made from another chat or a group room, which runs there; `--runs-in` and `--results-to` choose where a run happens and where its result goes.
- **Mail.** `orca orchestration send --to bot:<name>` with a type of handoff, question or status; answer with `orca orchestration reply`. `--on <machine>` reaches the paired computer; `--chat <id>` addresses a chat that already holds the job; before taking a job, a bot checks `orca bot chats` for a chat already holding it. Status mail between bots on one computer is recorded on an item and wakes no one.
- **Automations.** Listening and nudges are `orca automations`, with a precheck that wakes the bot only on news. A timed nudge is a one-off, `--once --by <ISO time>`; a one-off with a cron schedule fails. `--on "<source>.<event>"` starts a run on a Slack, GitHub, Linear, Gmail or Calendar event instead of a schedule. A bot never keeps a scheduler of its own.
- **Group rooms.** Writing a member's @Name in a reply asks that member to take a turn, and an @Name used only to talk about a member still wakes it; no convention is adopted for it.
- **Ending quietly.** `NO_REPLY` alone, with no reply id, footer or other text, is Orca's nothing-to-report marker; its chat still shows any text before it. Use it for the turns [4.3](standard-bots.md#43-by-kind-of-wake) names; a reply that says anything takes its usual form. The coordinator footer hook lets the bare marker through on any turn, so a bot posts nothing for a notice. Rule notices that need no action reach a bot as one digest when a batch of the owner's decisions closes, never one message per rule; a rule it must act on at once goes at once.
- **Items.** A question for the owner is an item with buttons, in the owner's Needs you list beside the reply block; the owning bot comments the answer on the item and closes it, wherever the answer came from. A store may override this and keep questions in its own record, and then a bot closes any item it holds once its content is there, with `orca bot item cancel <n> --reason "<where it now stands>"`, or `done` where its done-means is met.
- **Tools.** `orca bot tools add <command>` gives a bot an MCP server of its own.
- **Setting up a bot's folder.** Orca launches Claude Code there with `--setting-sources=user,project,local`, so the folder's project settings count. A coordinating seat's home has `.claude/settings.json` selecting the output style. A `.ki.toml` marker with a [`ki-coordination`](../../../work/ki-coordination/SKILL.md) declaration, `[skills.ki-coordination]`, makes the coordinator hooks run, since the folder is not a Git repository. `.claude/skills/` links [`ki-work-package`](../../../work/ki-work-package/SKILL.md), [`ki-git`](../../../repository/ki-git/SKILL.md), [`ki-authoring`](../../../keystone/ki-authoring/SKILL.md) and [`ki-meeting`](../../../work/ki-meeting/SKILL.md) from their repositories, found with `ki repo path`. Each shows only in a new chat; delete a file to undo it.
- **The setup check,** before each handover and after each Orca update, each line pass or fail: `orca bot list` shows the bot with its description; `orca bot tools --bot <name>` its tools; `orca bot chats --bot <name>` its Home Chat; `orca automations list` and `orca automations runs` the automations its package expects and their recent runs; `ps -axo pid,ppid,lstart,command` and `lsof -p <pid> -a -d cwd` show its Claude Code process working in its home; the first 25 lines of its newest transcript show the instructions, skills and style it loaded, since a hook's output does not show to the bot itself; and the store fetches and fast-forwards from the bot.

[Back to contents](#contents)
