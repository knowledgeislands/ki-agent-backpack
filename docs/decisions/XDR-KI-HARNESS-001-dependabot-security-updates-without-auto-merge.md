---
ki-id: XDR-KI-HARNESS-001
title: Dependabot security updates without auto-merge
date: 2026-12-17
ki-status: current
ki-decision-type: security
ki-decision-type-url: https://knowledgeislands.info/specifications/decision-records/xdr
---

# XDR-KI-HARNESS-001: Dependabot security updates without auto-merge

## Context

Every Knowledge Islands repository, knowledge bases included, declares `package.json` dependencies, so every repository can inherit a vulnerable package. GitHub Dependabot offers three separate capabilities: vulnerability alerts, security-update pull requests, and scheduled version-update pull requests driven by a `.github/dependabot.yml` file. A workflow can also enable auto-merge on Dependabot pull requests so that they reach the default branch once checks pass.

Each repository also carries a `ki:deps:update` package script that updates dependencies in one reviewed change. Scheduled version-update pull requests duplicate that route and accumulate when a major bump breaks checks. Auto-merge removes human review from the path between an upstream release and the default branch, so a compromised or malicious release would land without anyone reading it.

Released `ki` pins are the one dependency the estate's own tooling moves. A repository's CI installs the `ki` release named in `.github/ki-version`. The organisation owner cuts each immutable `knowledgeislands/tools-ki` release and then moves the pin across the estate in one local sweep with the post-release script in `tools-ki`, acting as themselves through `gh`, so a review of the bump would be the same person re-reading a one-line diff. The release installer verifies a signed checksum manifest, so CI cannot pass on a tampered archive.

## Decision

- Dependabot alerts and Dependabot security updates are enabled on every repository in the estate, whatever its type or visibility.
- Routine version updates come from the repository's `bun run ki:deps:update` run, reviewed like any other change. Repositories carry no Dependabot version-update configuration.
- No repository carries a workflow that auto-merges dependency pull requests. Security-update pull requests are reviewed and merged by a human.
- A released `ki` pin is moved by the organisation owner's post-release sweep, not by a pull request: no repository carries a workflow, and no GitHub App is installed, that proposes or merges a pin bump.
- The `ki-repo` GitHub-settings contract enforces this: missing alerts or security updates fail, a workflow named for Dependabot auto-merge fails, and a Dependabot configuration file warns because it may legitimately tune security updates only.

## Consequences

Vulnerability signals and targeted security fixes stay automatic across the estate, while every dependency change that reaches a default branch has a human reviewer or, for a released `ki` pin, is the release owner's own change. Pins track each `ki` release once the owner runs the post-release sweep, and no App key exists to rotate; the guard against a release that quietly checks less sits with the release itself and should be revisited, with a second reviewer on the `tools-ki` release environment, before anyone else gains write access to the organisation. Security-update pull requests now wait for review instead of merging themselves, so their latency depends on someone attending to them. GitHub Actions version bumps no longer arrive from Dependabot and must be covered by the update routine or a review. A renamed auto-merge workflow escapes the mechanical file-name check and is left to review judgment.

## References

- [GitHub Dependabot documentation](https://docs.github.com/en/code-security/dependabot) - alerts, security updates, and version updates.
