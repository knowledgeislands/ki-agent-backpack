---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Bootstrap

`ki-keystone bootstrap` explains first-time Knowledge Islands activation through the `ki` CLI: user bootstrap, verified backpack selection, skills, and repository governance. It changes no user or repository state.

The `ki` CLI owns installation, activation, and repository operations. `ki-keystone bootstrap` explains that command surface; it has no executable catalogue, checker, or alternative executor. For command grammar, run `ki --help`; for repository coverage and `.ki.toml`, use [`ki-repo`](../../ki-repo/SKILL.md).

Read [the bootstrap standard](standard-bootstrap.md) when the installation, activation, or trust boundary matters, and [the exemplars](exemplars.md) for concrete command sequences. The rules sit in the standard:

| Question | Rule |
| --- | --- |
| First-time user setup: `ki bootstrap`, `ki bootstrap --refresh` | [4.6](standard-bootstrap.md#46-first-time-bootstrap) |
| Installed backpacks and skill activation, user and repository | [4.1](standard-bootstrap.md#41-authoritative-installed-backpacks), [4.3](standard-bootstrap.md#43-explicit-activation-scopes) |
| Repository operations: `ki repo educate`, `audit`, `conform` | [4.5](standard-bootstrap.md#45-native-repository-operations) |
| A fresh machine to a working coordinator, ending in **Ready to coordinate** | [4.7](standard-bootstrap.md#47-machine-readiness-for-coordinating-work) |
| Local development of the backpack | [4.8](standard-bootstrap.md#48-local-backpack-development) |
| Released-backpack mode and reproducible results | [4.9](standard-bootstrap.md#49-verified-backpack-selection) |
| A refused link, payload or projection; starting a new session after a change | [4.10](standard-bootstrap.md#410-managed-state-recovery) |

When delegating work into another repository, name each governance skill it needs with a readable source path, because a recipient invokes only its user-scope skills and its start repository's projection; see [skill access in delegated work](standard-bootstrap.md#44-skill-access-in-delegated-work).

A failing readiness check names the owner that repairs it, never a copy or edit across managed surfaces. [`ki-coordination`](../../../work/ki-coordination/SKILL.md)'s Bootstrap cites the checklist as its "Before the opener" step.

## Refreshing this guidance

The keystone REFRESH mode refreshes this guidance, not user or repository state:

1. Read [the sources](sources.md) and re-check the delivered `tools-ki` command surface, the compatible-backpack contract, and the repository declaration contract.
2. Diff them against [the bootstrap standard](standard-bootstrap.md), this reference, and [the exemplars](exemplars.md).
3. Update only this guidance and the source review record. Record behavioural history in git rather than adding a changelog.
