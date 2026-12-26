---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T00:42:50Z
ki-status: in force
---

# MCP shared-code standard

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Managed profile contract](#41-managed-profile-contract)
  - [4.2 Migration sequencing](#42-migration-sequencing)
  - [4.3 The shared utility code across the servers](#43-the-shared-utility-code-across-the-servers)

## 1. Introduction

The contract for the optional managed shared-code profiles a server may declare, and the order they are piloted and migrated in.

MCP servers need the same small utility code: an access gate, annotation presets and result envelopes. Copied by hand, each copy drifts from the others. A server may therefore declare a profile, and the skill then projects (copies in) whole files from its own assets. Each file is complete, carries a visible profile and version marker, and has its SHA-256 digest recorded in a manifest that ships with the skill, so any local edit shows as a mismatch. Behaviour that is particular to one repository, such as redaction, stays in separate files, called seams, that the profile requires but does not manage. CONFORM, the skill's step that writes changes, may create managed files only under the safety conditions in 4.1. What the servers share, and how each is placed, is in [4.3](#43-the-shared-utility-code-across-the-servers); the sources are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

Shared utility code in repositories that declare both [`ki-engineering`](../../ki-engineering/SKILL.md) and `ki-repo-mcp`.

### 2.1 In scope

- The supported `legacy-v1-core` and `modern-v2-core` profiles, their manifest, and what CONFORM may project.
- The sequence for piloting and migrating profiles.
- The shared utility code across the servers, and where each server stands.

[Back to contents](#contents)

### 2.2 Out of scope

- The rest of a server's shape: the [Workspace MCP Standard](standard-mcp-servers.md).
- Each repository's own seams, such as `audit-log.ts`, which stay repository-owned.

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Shared-code profile** | A supported whole-file projection of shared utilities, `legacy-v1-core` or `modern-v2-core`, declared as `profile` beneath `[skills.ki-repo-mcp]`. **Standard:** this one, [4.1](#41-managed-profile-contract) |
| **Managed file** | A complete regular file a profile projects, with a visible profile and version marker, whose digest the skill-owned manifest records. **Standard:** this one, [4.1](#41-managed-profile-contract) |
| **Repository-owned seam** | A separate file holding repository-specific behaviour, such as redaction, that a profile requires but does not manage. **Standard:** this one, [4.1](#41-managed-profile-contract) |

[Back to contents](#contents)

## 4. Rules

The managed profile contract, the migration sequence, then the shared utility code across the servers.

### 4.1 Managed profile contract

The supported profiles are `legacy-v1-core` and `modern-v2-core`. Each manages an access gate, a complete annotation-preset vocabulary, and its SDK-compatible result envelopes. The declaration is `profile = "<profile>"` beneath `[skills.ki-repo-mcp]`.

The skill-owned `assets/shared-code/manifest.json` maps every profile source to one contained repository destination and records its SHA-256 digest. Managed files are complete regular files with a visible profile and version marker. Repository-owned seams sit in separate files; local edits inside a managed file are drift, not an extension mechanism.

Profile adoption is optional and explicit. An undeclared repository remains governed by the existing source-shape rubric without vendoring findings. A declared profile makes missing, modified, partial, unsafe, or obsolete managed files visible and reports unmarked utility files as preserved local extensions.

CONFORM may create only missing managed files, and only when all of these hold:

- all destinations are contained beneath the repository;
- every parent directory is physical;
- every required local seam is a regular file;
- all present managed files match exactly;
- no obsolete managed projection remains.

CONFORM never overwrites modified bytes or removes files. Repeating CONFORM after a successful projection produces no writes.

`audit-log.ts` remains a required repository-owned seam in both profiles. Its rotation and callback shape are reusable, but redaction, server identity, previews, and error extraction are security policy. A later managed audit engine must accept those policies through separate repository-owned files before it can enter either profile.

[Back to contents](#contents)

### 4.2 Migration sequencing

1. Prove the two core profiles against Harness fixtures.
2. Pilot `modern-v2-core` in `mcp-git-audit`, whose utility coverage and relatively narrow result surface provide the safest modern boundary.
3. Extract and test the audit sanitizer seam before managing any `audit-log.ts`.
4. After a pilot proves byte-stable projection and drift detection, capture one bounded receiver item only in repositories that still need migration. Do not create seven speculative roadmap records from the [server matrix](#43-the-shared-utility-code-across-the-servers) alone.

[Back to contents](#contents)

### 4.3 The shared utility code across the servers

The servers in scope are every repository that declares both [`ki-engineering`](../../ki-engineering/SKILL.md) and `ki-repo-mcp`. Their utility files are compared by file digest, exports, SDK package family, colocated utility tests, imports and behaviour-bearing differences. A matching filename or similar control flow is not evidence that two files share an ownership or privacy contract.

- **Access gate.** `access-level.ts` holds one stable algorithm in two SDK import profiles. Three modern servers' copies are byte-identical, and so are the two legacy housekeeping servers' copies. The rest differ mostly in comments, type aliases or wrapper shape, except the WhatsApp server's older SDK boundary.
- **Annotations.** Every `annotations.ts` is byte-distinct, because each server exposes a different capability set. The reusable concept is a complete preset vocabulary, not any one server's file.
- **Audit log.** Every `audit-log.ts` is byte-distinct. Rotation and callback wrapping are shared, while server identity, argument redaction, maximum preview length and error extraction carry each server's security behaviour. A managed audit engine therefore needs an explicit repository-owned sanitizer seam, and copying the majority file would be unsafe.
- **Results.** Seven servers have `results.ts`. The ChatGPT and Codex housekeeping servers' copies are byte-identical, and Git Audit's and Notion Mirror's differ only in export order. The other differences follow from the SDK result profile, text-result support and domain error envelopes.
- **No result helper.** `mcp-housekeeping-claude` and `mcp-acquire-whatsapp` construct results elsewhere. A profile creates no new helper for them until their consumers are deliberately migrated.

The exact-copy clusters:

| Surface | Exact cluster | Classification |
| ------- | ------------- | -------------- |
| Access gate | `mcp-gsuite`, `mcp-ki-kb-fs`, `mcp-m365` | Modern v2 candidate |
| Access gate | `mcp-housekeeping-chatgpt` | Legacy v1 candidate |
| Results | `mcp-housekeeping-chatgpt` | Legacy result candidate |
| Annotations | None | Capability variants |
| Audit log | None | Shared engine plus local security seam required |

Where each server stands:

| Repository | SDK | Utility tests | Classification | Receiver disposition |
| ---------- | --- | ------------: | -------------- | -------------------- |
| `mcp-acquire-whatsapp` | v1 | 3 | Legacy access variant; unique acquisition annotations and privacy redaction; no result helper | Keep repository-specific until the legacy profile and sanitizer seam are proven |
| `mcp-git-audit` | v2 | 6 | Modern access near-match; full preset vocabulary; Git URL redaction; modern result helper | Candidate for the modern profile pilot once asset fixtures pass |
| `mcp-gsuite` | v2 | 5 | Exact modern access cluster; remote annotations; mail and body redaction; text plus modern results | Candidate once the local mail sanitizer seam is explicit |
| `mcp-housekeeping-chatgpt` | v1 | 4 | Exact legacy access and result clusters; read-only annotations; host-specific audit redaction | Its host-configuration warning stays owned locally; profile migration is separate |
| `mcp-housekeeping-claude` | v2 | 4 | Modern access near-match; destructive local annotations; host audit redaction; no result helper | Create no result helper speculatively |
| `mcp-ki-kb-fs` | v2 | 4 | Exact modern access cluster; local read and write annotations; KB-path redaction; extended results | Candidate once the local KB sanitizer and result extensions are explicit |
| `mcp-m365` | v2 | 7 | Exact modern access cluster; broad remote annotations; mail and body redaction; extended results | Candidate once the local mail sanitizer and result extensions are explicit |

[Back to contents](#contents)
