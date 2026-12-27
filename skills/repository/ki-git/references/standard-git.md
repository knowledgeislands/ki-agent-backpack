---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-12T04:30:00Z
ki-status: in force
---

# Git standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Scope and ownership](#41-scope-and-ownership)
  - [4.2 Commit messages](#42-commit-messages)
    - [4.2.1 Commit-message binding](#421-commit-message-binding)
  - [4.3 Commit, publication, and integration authority](#43-commit-publication-and-integration-authority)
    - [4.3.1 The estate push rule](#431-the-estate-push-rule)
  - [4.4 Working-copy and review approaches](#44-working-copy-and-review-approaches)
    - [4.4.1 Local integration write boundary](#441-local-integration-write-boundary)
    - [4.4.2 Worktree-run self-integration](#442-worktree-run-self-integration)
    - [4.4.3 Worktree location](#443-worktree-location)
    - [4.4.4 Finished worktree retirement](#444-finished-worktree-retirement)
  - [4.5 Safe Git hygiene](#45-safe-git-hygiene)
    - [4.5.1 Checks before committing](#451-checks-before-committing)
  - [4.6 Clean-down state](#46-clean-down-state)
  - [4.7 Stale-lock guard](#47-stale-lock-guard)
  - [4.8 Runtime binding and enforcement](#48-runtime-binding-and-enforcement)
- [5. Reference](#5-reference)
  - [5.1 The push-exception entry](#51-the-push-exception-entry)

## 1. Introduction

The portable Knowledge Islands Git and commit policy: commit messages, commit, publication and integration authority, working-copy and review approaches, safe hygiene in a shared working tree, the clean-down state, the stale-lock guard, and how the policy is bound and enforced. The sources behind it are in [the sources file](sources.md).

The rules follow a change from its message to the state a session leaves behind. They set how a commit is worded and bound to a commit gate ([4.2](#42-commit-messages)), and who may commit, publish and integrate, including the one push rule every repository follows ([4.3](#43-commit-publication-and-integration-authority)). They then say where work is done, in the primary checkout or a linked worktree, and how a worktree is placed and retired ([4.4](#44-working-copy-and-review-approaches)). The remaining parts cover safe hygiene in a shared working tree and the checks before committing ([4.5](#45-safe-git-hygiene)), the state a session leaves when it stops ([4.6](#46-clean-down-state)), the guard against stale locks ([4.7](#47-stale-lock-guard)) and how the policy is bound and enforced ([4.8](#48-runtime-binding-and-enforcement)). The shape of a recorded push exception is in [section 5](#5-reference).

[Back to contents](#contents)

## 2. Scope

Git and commit practice in every Knowledge Islands repository.

### 2.1 In scope

- Commit messages and their binding to a commit gate.
- Commit, publication and integration authority.
- Working-copy and review approaches, local integration, and linked worktrees from location to retirement.
- Safe hygiene in a shared working tree, and the checks before committing.
- The clean-down criteria and the stale-lock guard's semantic contract.

[Back to contents](#contents)

### 2.2 Out of scope

- Each repository's GitHub configuration and branch-protection choice, and the committed hooks' existence, binding and frame: `ki-repo`.
- The package-backed Commitlint dependencies, hook content and deterministic audit: [`ki-engineering`](../../ki-engineering/SKILL.md).
- Hook payload sources under `hooks/`: the backpack; registering a hook in runtime settings: [`ki-repo-dotfiles-chezmoi`](../../ki-repo-dotfiles-chezmoi/SKILL.md)'s [hook registration standard](../../ki-repo-dotfiles-chezmoi/references/standard-chezmoi-hook-registration.md).
- The durable packet for one high-risk task-specific handoff: `ki-delegation`.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Working approach** | One of `single-working-copy-on-main`, `single-working-copy-on-branch-with-pr`, `worktrees-with-pr` and `worktrees-with-local-integration`, selected from repository policy, the review boundary and concurrency. **Standard:** this one, [4.4](#44-working-copy-and-review-approaches) |
| **Worktree-run self-integration** | A background run's standing authority to fast-forward its own linked-worktree branch into the local primary checkout's `main` once its gates pass. **Standard:** this one, [4.4.2](#442-worktree-run-self-integration) |
| **Touched-path set** | The thread-local set of every file a thread may have changed, a file-level safety boundary. **Standard:** this one, [4.5](#45-safe-git-hygiene) |
| **Contested path** | A path that was pre-existing, appears in another actor's touched-path set, or holds changes the current thread cannot fully account for. **Standard:** this one, [4.5](#45-safe-git-hygiene) |
| **Write window** | The short, serialised Git window that uses the shared index or advances shared `HEAD`. **Standard:** this one, [4.5](#45-safe-git-hygiene) |
| **Clean-down state** | A repository at rest carrying no Git leftovers that someone must later reconstruct, judged by fixed criteria. **Standard:** this one, [4.6](#46-clean-down-state) |
| **Stale-lock guard** | `hooks/git-lock-check/git-lock-check.sh`, the best-effort recovery guard for locks left by interrupted commands. **Standard:** this one, [4.7](#47-stale-lock-guard) |

[Back to contents](#contents)

## 4. Rules

The rules, part by part.

### 4.1 Scope and ownership

`ki-git` is the sole owner of portable Knowledge Islands Git and commit policy.

It governs commit messages, branch-selection guidance, safe working hygiene, the clean-down criteria, and the stale-lock guard's semantic contract.

`ki-repo` owns each repository's GitHub configuration and branch-protection choice.

The backpack owns hook payload sources under `hooks/`; registering a hook in runtime settings belongs to `ki-repo-dotfiles-chezmoi`.

Neither owner transfers Git policy or hook-install authority to `ki-git`.

In a host's shared store, a partial knowledge base under `ki-repo`'s [kind and stores](../../../keystone/ki-repo/references/standard-repository.md#421-kind-and-stores), `ki-git` governs only the owner's own commits, and those by judgement, since the part has no gate: colleagues' commits and messages are never judged.

[Back to contents](#contents)

### 4.2 Commit messages

Use Conventional Commit subject lines in the form `type(scope): summary`, or `type: summary` when a scope does not clarify the change.

The current portable type vocabulary is `chore`, `docs`, `feat`, `fix`, `refactor`, and `test`.

Use a lowercase kebab-case scope that names the changed concern when one helps, and write a short imperative summary without terminal punctuation.

A scope taken from a work package id has its dots turned to hyphens, so the package `cairn.apex` is the scope `cairn-apex` and the commit `docs(cairn-apex): tick step 6`; a dotted scope is refused by the commit gate as not kebab-case. The type is still one of the vocabulary above, never `work`.

Choose the narrowest type that describes the committed unit rather than combining unrelated changes.

Historic messages are not rewritten merely to conform to this current convention.

Read an earlier commit's diff, `git show --stat <commit>` and then `git show <commit>`, before planning on what its message says it did: a message can describe a data change when the commit changed only hand-written text.

Wrap body and footer lines at 100 characters before committing: the house `commitlint` configuration extends `@commitlint/config-conventional`, whose `body-max-line-length` refuses a longer line.

[Back to contents](#contents)

#### 4.2.1 Commit-message binding

Every Knowledge Islands repository with a commit gate binds the deterministic portion of this policy through a committed `.githooks/commit-msg`, the `ki-repo` canonical hook for its shape: `commitlint --edit "$1"` where a package exists, under the `ki-engineering` contract, and `ki git check-message "$1"` where none does. A shape that declares no hook, such as the chezmoi dotfiles source, relies on its manual gate instead. The hook checks (`HOOK-1` to `HOOK-7`, drift from the canonical copy included) are audited and conformed under `ki-repo`, so `ki repo audit --skill ki-repo` and `ki repo conform --skill ki-repo` raise and fix them; `--skill ki-git` raises none and writes no hook. A gate that cannot run refuses the commit, and the remedy is the install it names, never `--no-verify`. The canonical configuration permits exactly the six types above, requires a lowercase kebab-case scope when present, requires a non-empty subject, and rejects a terminal full stop. Commitlint retains its conventional default treatment of Git-generated merge and revert messages.

The binding does not attempt to decide whether a summary is genuinely imperative, whether the selected type is the narrowest truthful type, or whether the commit contains one coherent unit; those remain `ki-git` judgment. A local hook can be deliberately bypassed with `--no-verify`, so the committed hook gives immediate feedback rather than replacing repository audit, CI, or review. `ki-repo` owns the hook's existence, binding and frame; `ki-engineering` owns the package-backed dependencies, hook content, deterministic audit, and bounded conformance; `ki-git` remains the sole owner of message semantics.

Other skills MAY define a narrowly-scoped trailer block as durable evidence for their own concern. For example, `ki-engineering` owns the `KI-Consistency-Review-*` block for an advisory code-consistency review. That block is portable commit metadata, not a new Git-hygiene policy: `ki-git` neither interprets its engineering outcome nor requires it on ordinary commits.

[Back to contents](#contents)

### 4.3 Commit, publication, and integration authority

A local commit preserves one verified unit of authorised repository work. Ordinary interactive work should commit that unit in the primary checkout once it is verified, rather than leaving it dirty for a later instruction. A repository may withhold that default in its own instructions, but silence is not a withholding: an actor that has finished and verified a unit of requested work already holds the authority to commit it locally, and a repository that wants commits gated says so. A branch or linked-worktree delivery may commit only to its own branch unless separate integration authority has been granted.

In a host's shared store, branches, pushes and integration follow the part's team process, such as committing straight to `main` with no pull request, rather than this standard's branch and worktree choices; a host session commits there with `git -C <part>`, and its pushes follow [the estate push rule](#431-the-estate-push-rule) like any other repository's.

Pushing publishes the current ref and can carry commits made by other writers, trigger CI, or deploy, so a unit is pushed only once it is finished and verified, and under [the estate push rule](#431-the-estate-push-rule) that is all it needs: a request to change, finish, or commit work already covers pushing it to `main`, unless the repository records a push exception. A push goes by repository, not by run, so check what is stacked on the branch before pushing.

Merging or fast-forwarding a delivery into the primary branch is a separate integration decision. A worker may prepare and commit a reviewable branch without receiving authority to merge it. Autonomy, assignment, task completion, or ownership of a worktree does not grant integration authority, which push to `main` under the estate rule does not need; the one standing exception is a background run's [fast-forward of its own worktree branch](#442-worktree-run-self-integration). Owner reports, run reports and banners omit routine push state under [`ki-coordination`](../../../work/ki-coordination/SKILL.md); if a run's own unit could not be published because its push failed, the report names the affected unit and reason. Where a push fails or a recorded exception blocks it, the work ends with a visible pending handoff naming each repository, machine and branch that holds unpushed commits; where neither applies, no handoff is made.

An unattended task-branch workflow may grant commit, non-force push of only the recorded task branch, and creation or update of its draft pull request as one bounded standing authority. That grant on its own does not cover tags, releases, or remote-branch deletion; pushes of finished, verified work to `main` follow the estate push rule.

Pull-request review, approval, merge, and auto-merge are separate capabilities. A repository may delegate any combination to a stable named agent through explicit current-user instruction or durable repository-owned policy. The grant names the agent identity, repository and target refs, permitted actions, eligible work domain, required checks or reviews, allowed merge method, and expiry or revocation condition. An agent name, role, task assignment, broad autonomy, or access credential is not itself a grant. Approval never implies merge; merge never implies approval. An agent never approves its own delivery; a repository that permits one agent to both approve and merge still requires authorship separation and hosting protection.

An authorised integration agent may merge only an eligible delivery within its grant after required evidence passes; it may not bypass protection or widen the grant because a check is unavailable. Use a durable `ki-delegation` packet when one high-risk task-specific handoff needs locked authority and escalation evidence; ordinary standing integration authority belongs in repository policy.

#### 4.3.1 The estate push rule

Every repository follows one push rule, the same everywhere: finished, verified work, its gates passed, is pushed to `main` without asking, live and deploying sites included. A recorded exception is the only gate on that push; no asking, instruction or standing authority is needed beyond it. A team process such as pull requests is a process, not a push gate, and stays in force: where a repository's process routes delivery through a branch and pull request, the push follows that process. A repository's own agent instructions neither add push conditions, such as requiring a named person's word or approval for every push, nor remove them, such as forbidding every push. The rest of [4.3](#43-commit-publication-and-integration-authority) still governs what is not a push to `main`: integration, review, approval and merge. Force-pushes and rewrites of published history stay banned, and hooks are never bypassed.

A root `AGENTS.md` or `CLAUDE.md` that sets a different push rule is a finding of the push-rule item (`HYGIENE-4`), and the repository's owner replaces it with a pointer to this rule. A complete clause that says what a script, command or tool does, such as "`self:release` never pushes", describes behaviour rather than setting a push condition for the agent, and is not a finding; the sentence is read clause by clause, so an imperative policy beside it, as in "The script never pushes and you must ask before pushing", still is. The owner may grant a deliberate exception, and a tracked `.ki.toml` records it under `[skills.ki-git]` as a `push-exception` entry, whose exact shape is in [5.1](#51-the-push-exception-entry):

- `reason` is a non-empty sentence and `granted` is the date the owner granted it.
- An exception may be partial: its `reason` says which pushes it covers, such as mechanical changes like dependency bumps pushing as usual while changes to the repository's substance need the owner's authorisation for that push.
- The audit then reports the recorded exception as context and no finding; a malformed entry records nothing and is itself a finding.

[Back to contents](#contents)

### 4.4 Working-copy and review approaches

`main` is open by default in Knowledge Islands repositories, and ordinary interactive work uses the repository's primary checkout rather than creating a linked worktree. A repository instruction, explicit user request, or unattended coordination policy may require a branch or worktree boundary.

Select one of four approaches from repository policy, the requested review boundary, and whether work must proceed concurrently:

- **`single-working-copy-on-main`** — use for small, focused, independently verified changes when local instructions permit direct commits and no isolated review boundary is needed. Human and agent threads may share the working copy when they retain disjoint file-level change boundaries and coordinate Git writes.
- **`single-working-copy-on-branch-with-pr`** — use when one delivery is active in the working copy and protection, the user, or a useful isolated review boundary calls for a branch and pull request. Multiple threads may contribute to that one delivery under the same shared-working-tree hygiene.
- **`worktrees-with-pr`** — use when concurrent or independently isolated deliveries need separate branches, indexes, and working files. Give each branch its own worktree and PR, then integrate through the repository's review and merge policy.
- **`worktrees-with-local-integration`** — use isolated task branches for local delivery without remote publication. Independently review the exact delivery commit, then let the repository's authorised integration owner merge it into the named local destination branch under the serialised write boundary below. No push or pull request is implied.

**The purpose test** chooses between `main` and a worktree by what the work is for. The actor chooses without asking and names its choice, main or worktree, in its report, with a **Lessons** line on how it went:

- **Main, in the primary checkout:** fixes, cosmetics, wording, docs and data refreshes in a few files that nothing shared loads. When unsure, use `main`. Work packages and meeting rooms always stay on the Cairn store's `main`; a large structural move there is named to the owner first.
- **A worktree:** a change others load, such as skills, hooks, shared packages, schemas, a lockfile, build or CI; work that needs several commits; or a risky change, touching data, security or what the Cairn reads. Count the cost of the worktree's own dependency install.
- **One unit, one branch:** independent units of work that each pass this test for a worktree take a branch and worktree each, never one branch carrying several, so that they can run in parallel; `ki-delegation`'s [concurrency](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#49-concurrency) rule says which run at once. Each branch's whole diff against `origin/main` is reviewed before it lands under [4.4.2](#442-worktree-run-self-integration). Units that pass the test for `main` stay on `main`: the test, not the number of units, decides a branch.
- **Limits:** one actor at a time works in the primary checkout, main work or a landing; beside it, one worktree for each independent unit, under **One unit, one branch**. Skill and hook changes in a worktree are not loaded live, so the report says how they were tested. A cross-machine handoff names any unpushed branch. A worktree's dependency install is run by one named run, once the tree is clean.

Do not invent a branch, pull-request, or worktree requirement merely because several interactive actors may modify one working copy. Use worktrees when concurrent deliveries require separate branches or isolated working files, or when an unattended coordinator must not mutate a human's checkout; do not keep independent branch work in one working copy merely because separate indexes are possible.

A repository whose skills, hooks or rubrics run in other repositories' gates, such as the KI Agent Backpack, or whose committed code every session runs, such as `tools-ki`, which builds the `ki` command, takes every change that other repositories load off its shared primary checkout, its skill code and text, hooks, rubrics and `ki` source alike: in a linked worktree on its own branch, integrated into `main` by fast-forward only once its tests and audit pass, so that the `main` other repositories and sessions load stays green and a half-made edit never breaks `ki` for everyone. The repository's own docs, which nothing else loads, go on `main` in the primary checkout. Moving, renaming or deleting a decision record that a skill cites still takes a worktree, since agents elsewhere follow those links. The `ki-delegation` [green baseline](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#48-coordination) rule stops the line when that `main` is red.

[Back to contents](#contents)

#### 4.4.1 Local integration write boundary

Identify an integration destination by repository, host, designated checkout and branch, not by the branch name alone. For laptop-local operation, successful delivery places the reviewed result in the human's primary checkout on local `main` and in its working files. Verify both; advancing a ref in another clone or publishing a remote ref is a different action. A remote worker's own `main` remains that worker's local branch unless the repository explicitly designates it as the delivery destination.

Local integration is a bounded exception to implementation-worktree isolation. The repository's grant identifies its integration owner and destination; it may authorise that owner to update the primary checkout so the human can see the delivered files. The grant does not permit development in that checkout, switching its branch, or overwriting another actor's work.

Before integration, establish exclusive ownership of the repository's short Git write window, re-read the destination and reviewed source commits, and inspect the primary checkout's branch, index and working state. Stop if another actor owns the window, the index contains unrelated staged work, a Git operation is in progress, or tracked or untracked changes would be overwritten. A per-agent concurrency limit is not a repository lock. Do not use a ref-only update to move a branch that is checked out elsewhere.

Verify the proposed combined result against the current destination before advancing it. A clean merge that preserves the reviewed change may use the existing grant; conflict resolution changes the candidate and requires renewed verification and review, the typecheck run again first, since a resolution that reads cleanly can still break a type. Advance only the authorised local destination using the granted merge method, record the resulting commit and integration evidence, then release the write window. Never reset, force-update or stash another actor's state to make a merge proceed.

[Back to contents](#contents)

#### 4.4.2 Worktree-run self-integration

A background run that works in a linked worktree holds standing authority to fast-forward its own branch into the local primary checkout's `main` once its gates pass on the rebased range; this is the default `worktrees-with-local-integration` grant for runs, and the run is its own integration owner. Any other actor that holds a worktree branch lives the same four steps, landing under the integration authority it holds. A branch holder's life:

1. **Base:** branch `<actor>/<slug>` from a freshly fetched `origin/main`, in a [worktree location](#443-worktree-location) the purpose test allows. Keep it short-lived and unpushed until it lands, since a pushed branch cannot be rebased without a force-push.
2. **Rebase in the worktree:** fetch again and rebase the branch onto the fresh `origin/main` inside the worktree, never in the primary checkout, then run the repository's gates on the rebased range and review the branch's whole diff against `origin/main` blind, by a reviewer run other than the builder, given only the diff and the standards and not the builder's reasoning, under the purpose test's **One unit, one branch**.
3. **Land in the primary:** take the [write boundary](#441-local-integration-write-boundary) so that one writer at a time advances the shared checkout, bring its `main` level with `origin/main`, `git merge --ff-only <branch>` there, confirm the commits are reachable from `main`, and push under [the estate push rule](#431-the-estate-push-rule). A refused fast-forward goes back to the worktree to rebase again, never to a merge in the primary.
4. **Remove in the same pass:** the creator proves the tip is in `origin/main`, or in local `main` where a recorded push exception bars its push, and that nothing is uncommitted, then removes the worktree by its literal absolute path and deletes the branch with `git branch -d`. A worktree whose removal a permission prompt blocks is removed at its owner's next turn, or goes to the owner by name after about a day.

The grant is fast-forward only and local only. It carries no push of its own (the estate push rule governs that), no merge commit, no conflict resolution in the primary checkout and no acceptance: independent review of the delivered commits still comes before any work record is accepted. A run that cannot fast-forward cleanly, because of a conflict, a red gate or a write window another writer holds, keeps its worktree and branch and reports it stranded, with the reason, as a blocking query, never as a quiet finish.

[Back to contents](#contents)

#### 4.4.3 Worktree location

A linked worktree lives under one explicit, runtime-owned root outside the repository's primary working tree and outside its Git common directory: the agent host's own folder, such as Orca's workspaces folder, or one named folder under `~/.local/state`, and never a sibling of the repository, a folder inside it, or `/private/tmp`. The root must not be discoverable as another estate or workspace member, and its repository and task identity must prevent path collisions. Do not use an ad hoc sibling inside a normal workspace tree, a repository-local untracked directory, or a path under `.git` for working files.

The coordinator that creates a worktree owns its location, branch association, and retirement evidence, and its branch name, `<actor>/<slug>`, names its owner and purpose. A portable policy names the containment properties rather than one user's absolute path; an XDG state/data root or a coordinator-owned application-state root is an appropriate implementation.

[Back to contents](#contents)

#### 4.4.4 Finished worktree retirement

A linked worktree is temporary delivery state, not a durable archive. When its delivery finishes, inspect its branch, working-tree status, commits not reachable from the intended integration branch, and any diff against that branch. Then choose one explicit outcome:

- **Integrate** coherent, authorised work: finish and verify the delivery, commit only its uncontested touched paths, integrate it through the repository's selected merge policy, and remove the linked worktree.
- **Dispose** work confirmed to have no retained value or explicitly abandoned by its owner: preserve anything still required elsewhere, then remove the linked worktree without integrating it.

Do not delete a linked worktree merely because it is old, dirty, or unexpected; those are inspection signals, not evidence that its changes are disposable. Do not leave a finished worktree parked indefinitely after its delivery has integrated or been abandoned. Delete its local branch only after proving the branch tip is reachable from the intended integration branch or that the branches have no remaining diff. An upstream branch lagging behind the local integration branch is not evidence the local delivery remains unmerged. After physical removal, run the repository-safe worktree prune operation and confirm `git worktree list --porcelain` contains only intentionally active worktrees.

[Back to contents](#contents)

### 4.5 Safe Git hygiene

Treat every working tree as potentially shared by other human and agent threads, even when no concurrent actor is currently visible. Fetch and fast-forward before editing, as the sync bullets below set, inspect `git status --short` and record the current `HEAD`.

Each thread maintains a thread-local touched-path set containing every file it may have changed. Add paths as work proceeds, including both sides of a rename and any created, deleted, or generated file. This set is a file-level safety boundary, not a claim to individual lines, and it need not be written into the repository.

Record paths already dirty before first touch as pre-existing rather than claiming them. A path is contested when it was pre-existing, appears in another actor's touched-path set, or contains changes the current thread cannot fully account for. Do not stage or commit a contested path until the actors coordinate ownership of the complete file change; file-level tracking does not justify silently taking another actor's hunks.

Editing and read-only Git commands may proceed concurrently across disjoint paths. Serialize the short Git write window that uses the shared index or advances shared `HEAD`; any human or agent thread may take that window and commit its own work. Immediately before staging, re-check `HEAD`, `git status --short`, the touched-path diff, and existing staged paths. If `HEAD` moved, revalidate the touched paths against the new baseline. If the index contains another actor's staged work, leave it untouched and coordinate rather than clearing, replacing, or including it.

Name only fully enumerated touched paths, and inspect the diff of exactly those paths, and the staged names wherever anything is staged, before committing. Never use whole-tree or implicit collection such as `git add -A`, `git add .`, `git add -u`, `git commit -a`, `git commit -am`, or a broad wildcard pathspec in a shared working tree: each can absorb another actor's work. A commit may include only uncontested paths from the committing thread's touched-path set.

In a shared working tree, never leave files staged in the shared index, where another session's commit can sweep them up: stage and commit in one command, `git commit --only -- <path>...`, never `git add` first and a separate commit after, so the commit takes exactly the named paths whatever else is staged: a deletion another run had staged is otherwise swept into a commit made after a separate `git add`. Write each pathspec literally or pass a shell array: zsh does not word-split an unquoted variable, so `git commit -- $F` with several paths in `$F` names one path that does not exist. `--only` takes no untracked file, failing with `pathspec did not match`: mark a new file with `git add -N -- <path>` (intent to add) first, then name it in the `--only` commit. Intent to add records the path without staging its content, so `git diff` shows the new file for review and another actor's plain commit cannot sweep it in.

After a commit fails, for example because commitlint rejected it, fix and re-commit those paths, or unstage them, before staging anything else. Before every commit, check that `git diff --cached --name-only` lists only your paths.

Let repository hooks run: do not bypass them with `--no-verify` or an equivalent option. When a hook fails, fix its cause or stop and report the failure rather than committing around it. Wait for the hook's verdict before the next step: a rejected commit leaves nothing committed, and a step that assumes it landed builds on nothing. A commit refused by its message check also leaves whatever was added before it staged, for the next commit to sweep up, so check that each commit landed, `git log -1` naming it and `git diff --cached --name-only` empty, before making the next. After a hook-backed commit, inspect the actual committed names and diff with `git show --name-status HEAD` and `git show HEAD`; hooks may have staged additional files. If a commit this session has not pushed captured unrelated work, coordinate ownership, rebuild only that commit with its intended paths, and restore the unrelated changes unstaged. Never rewrite another actor's commit or a published commit to repair this mistake.

Amend only inside the serialized write window, and only after confirming that `HEAD` is this session's own unpushed commit: its identity matches the commit this session recorded when it made it, and `git branch -r --contains HEAD` names no remote branch. Otherwise make a new commit. In a shared working tree another actor's commit can land between this session's commit and its amend; amending then rewrites that commit, replacing its identity and losing its attribution. In one shared principal checkout a run amended `HEAD` after another work package's commit had landed, giving that commit a new identity without its author's attribution.

Never stash in a shared working tree, directly or through Git's autostash: a stash captures every actor's uncommitted changes, not only this session's.

- A `pull.autostash` or `rebase.autoStash` setting of `true` conflicts with this rule, because a plain `git pull` then stashes and reapplies another session's uncommitted work, and such a pull in a shared checkout can conflict with that work.
- Treat either setting, at any configuration level, as a finding; the audit reads the repository's, the user's global and the XDG Git configuration, following their includes where it can decide the condition, and fails on each one it finds.
- **Never let a pull rebase or stash in a working tree another session may use**: no `git pull --rebase`, no `git pull --autostash`, and no plain `git pull` where `pull.rebase` or `branch.<name>.rebase` is set. Sync as the next bullet sets. Where `git merge --ff-only @{u}` refuses because the branches diverged, commit this session's own work and run `git merge --no-edit @{u}`; on any conflict run `git merge --abort` once and report, so no checkout is left mid-merge. This syncs a checkout with its upstream; landing a worktree branch stays fast-forward only under [4.4.2](#442-worktree-run-self-integration). On 12 December 2026 several bots synced the Cairn store at once and an autostash pull left it stuck mid-rebase, blocking the others.
- Sync without `git pull`: run `git fetch`, then `git merge --ff-only @{u}`, then push fast-forward only. `git pull --ff-only` refuses where `branch.<name>.rebase` is `true` ("Cannot rebase onto multiple branches") and in a checkout where other sessions have uncommitted files, while a fast-forward merge touches only the paths the incoming commits change; where a pull would rebase by configuration, commit first, fetch, and check ahead and behind with `git rev-list --left-right --count @{u}...HEAD` before pushing. Unattended runs have hit this.
- Commit hooks run `lint-staged` with `--no-stash` under the same rule.

For a delegated worker that must stage outside the shared commit window, a unique temporary `GIT_INDEX_FILE` may isolate its preparatory staging. A separate index does not isolate working files, serialize `HEAD`, or confer commit authority; the worker or coordinator still revalidates the touched paths and takes the same serialized commit window before advancing `HEAD`.

After a separate-index commit, the ordinary index still holds each owned path's parent-commit entry, so Git shows `MM` for a working file that already matches the new commit and a later ordinary commit could reintroduce the old version. Reconcile it within the same serialized write window, touching only the owned paths:

1. Before committing, record the parent `P` from `git rev-parse HEAD` and, for each owned path, its ordinary-index entry from `git ls-files --stage -- <path>`; a new file has no entry.
2. After committing, require `git rev-parse HEAD^` to equal `P` and `git diff-tree --no-commit-id --name-only -r HEAD` to list only owned paths. A hook may modify an owned path; a hook-added or hook-modified path outside the owned set is a stop.
3. For each owned path, require its current `git ls-files --stage -- <path>` entry to equal the recorded entry and to match `P:<path>`, or to be absent for a new file.
4. Only then run `git reset --quiet HEAD -- <path>...` for exactly those paths. It moves a modified path's entry to the new `HEAD` blob, adds a new file's entry and drops a deleted file's entry, without touching working files.
5. Confirm that `git status --short -- <path>...` no longer shows an index-side difference for any owned path. A remaining working-file difference is a hook effect to review, not a reconciliation failure.

Stop condition: if `HEAD` has advanced past the new commit, any owned path's ordinary-index entry has changed since step 1, or the commit contains an unowned path, change nothing. Report the path and the observed entries, then coordinate. Never substitute a whole-index reset or a `git reset` without a pathspec.

**Never squash history on a schedule.** History is not squashed or otherwise rewritten as housekeeping. A squash rewrites published history, which [4.3.1](#431-the-estate-push-rule) bans, so no session squashes a repository. When the owner means to squash one, it is first checked for material the owner has protected, such as a path its `.ki.toml` declares held, the links into it are swept, the owner of the audit checks is asked about a check for a one-root-commit history, and the territory's leads are told.

Prefer recoverable, explicit-path commits after independently verified work. A thread must stop and report rather than rebasing, resetting, restoring, or repairing another actor's working files, index, or history.

Do not remove a lock merely because it exists, interrupt a live Git process to clear one, or use destructive history or worktree operations without explicit authority.

Separate pathspecs with `--` whenever a path begins with `-`, because Git parses a leading `-` as an option: `git add '-/README.md'` fails with `unknown switch`, while `git add -- '-/README.md'` succeeds.

This affects every KI-conformant repository, not an unusual corner case: the repo standard scaffolds a top-level `-/` working area (`ki-repo` WORK-1), so any `add`, `restore`, `checkout`, `diff`, `log`, or `rm` naming a path inside it needs the separator.

[Back to contents](#contents)

#### 4.5.1 Checks before committing

Every session and run, a coordinator's own commits and every change it records in another work package included, runs the repository's own checks on each file it is about to commit before committing it, so that the commit hook finds nothing to refuse. For Markdown that is `rumdl fmt` then `rumdl check` on the file; other files take the formatter and linter the repository's hook or `lint-staged` configuration names for them. These per-file checks and the commit hooks are all a commit needs while iterating; the full suite comes at the baseline or release tier of the `ki-delegation` [check tiers](../../../agentic-ecosystems/ki-delegation/references/standard-background-runs.md#45-prompt-shape). A refused commit is a failure to report with its cause, never a step to retry around and never a reason for `--no-verify`. Before pushing, confirm with `git status --short -- <path>...` that each committed path is clean, so that no file a refused commit left modified or staged travels unnoticed or blocks the next pull. Nothing is pushed until it passes the linting.

[Back to contents](#contents)

### 4.6 Clean-down state

A repository at rest carries no Git leftovers that someone must later reconstruct. Each criterion below is decided by a named read-only command and a fixed rule, so an executor can report it without judgment; deciding what to do about a finding stays with the repository's owner. The rubric's CLEAN family states the same criteria as mechanical checks over the read-only facts `mgit overview --json` publishes for each repository. The `ki` host composes those facts and runs the checks under `ki repo audit` and `conform`; this skill runs no Git command. A criterion whose facts the host did not supply is unassessed, never passed.

Two criteria keep a judgment. Open pull requests stay a judgment item while their only evidence is the provider's network list, which the overview does not carry. Untracked and staging-area leftovers are reported mechanically but heuristically, because whether a thread is using a working tree is not a Git fact. Each mechanical finding is a warning beside the owner's disposition judgment, and where the overview does not yet report a fact the criterion needs, such as a worktree's lock reason or a non-checked-out branch's ahead and behind counts, the judgment covers it.

The default branch is the remote's `HEAD` as `git symbolic-ref refs/remotes/origin/HEAD` records it, or the repository's declared primary branch. Remote facts come from the remote-tracking refs as of the last fetch; an executor that holds fetch authority may refresh them first with `git fetch --prune`, and otherwise reports the age of the last fetch beside every remote finding. Automation branches, `automation/*`, `dependabot/*` and `renovate/*`, are judged by the same rules as any other branch. A branch is stale when it is not merged and its tip's committer date is more than 30 days old.

| Criterion | Deciding evidence | A finding is |
| --- | --- | --- |
| Open pull requests | The provider's open pull-request list, such as `gh pr list --state open` | each open pull request, with its branch, author, draft state and age |
| Merged branches | `git branch --merged <default>` and `git branch -r --merged origin/<default>`, with `git cherry <default> <branch>` for patch-equivalent squash merges | each local or remote branch other than the default and the current branch whose work is already in the default branch |
| Stale branches | `git for-each-ref --format='%(refname) %(committerdate:unix)' refs/heads refs/remotes` | each unmerged local or remote branch whose tip is older than the stale threshold |
| Ahead and behind | `git for-each-ref --format='%(refname:short) %(upstream:short) %(upstream:track)' refs/heads` | each local branch ahead of or behind its upstream, whose upstream is gone, or that has no upstream while holding commits not on any remote |
| Stashes | `git stash list --format='%gd %ct %gs'` | each stash entry, with its age |
| Linked worktrees | `git worktree list --porcelain` | each linked worktree that is prunable, detached, locked without a reason, or on a branch already merged into the default branch, beside the BRANCH-2 retirement judgment |
| Untracked and staging-area leftovers | `git status --porcelain=v1 --untracked-files=all` | each untracked path not ignored, and each staged entry, in a working tree no thread is actively using |

Clean-down never destroys work on inference. Deleting a local branch is proposable only once its tip is reachable from the default branch or `git cherry` shows no remaining patch, and uses `git branch -d`, never `-D`. Deleting a remote branch, closing a pull request, dropping a stash, removing a worktree, and deleting an untracked file each require the owner's explicit approval naming that item, and the approval covers only the items it names. A finding in a working tree another thread is using, or on a branch an open pull request uses, is reported and left untouched.

[Back to contents](#contents)

### 4.7 Stale-lock guard

`hooks/git-lock-check/git-lock-check.sh` is a best-effort recovery guard for a trusted user account, not a general cleanup command.

It may remove a real `*.lock` file only from the current worktree's physical Git directory, only after it has found no relevant Git process, and only after rechecking containment and file type immediately before removal.

It must leave state unchanged outside a worktree, when process inspection is inconclusive, for symlinked or non-regular candidates, and for linked-worktree or submodule administration directories outside the current worktree boundary.

The guard recovers locks left by interrupted commands; it never authorises interruption of a write-mode Git operation and does not claim protection against a same-UID adversary replacing administration paths concurrently.

The adjacent run test proves this semantic contract.

[Back to contents](#contents)

### 4.8 Runtime binding and enforcement

The backpack publishes hook payload sources; registering one in runtime settings belongs to `ki-repo-dotfiles-chezmoi`.

`ki-git` neither installs hooks nor writes runtime settings.

The native rubric exposes the commit, branch, hygiene and lock families as **judgment-only** review prompts. A rendered audit therefore leaves them unassessed until a reviewer records an outcome; it must never be interpreted as a Git-state pass. Gather the criterion's focused read-only evidence first: current and pre-edit status, expected `HEAD`, the thread's touched-path set, touched and staged diffs, and any contested paths for hygiene; current branch, worktree, protection, concurrency, and review evidence for the working approach; proposed diff and message for commit shape; and physical-worktree/process/file-type evidence for a lock candidate. The clean-down family is mechanical over the host-supplied `mgit overview` facts, as [Clean-down state](#46-clean-down-state) sets. The rubric does not execute Git commands or a private wrapper on the reviewer's behalf.

Package-backed repositories have deterministic local commit-message enforcement through `ki-engineering`; non-package repositories retain the judgment-only contract. Any broader enforcement must remain limited to deterministic rules explicitly added to this standard rather than moving message judgment into a private Git executor.

[Back to contents](#contents)

## 5. Reference

Precise detail that the rules in section 4 point to. It adds no rule; each part is read with the rule that cites it.

### 5.1 The push-exception entry

[4.3.1](#431-the-estate-push-rule) says an owner's recorded exception sits in a tracked `.ki.toml` under `[skills.ki-git]`. The entry is:

```toml
push-exception = { reason = "<why>", granted = "<YYYY-MM-DD>" }
```

[Back to contents](#contents)
