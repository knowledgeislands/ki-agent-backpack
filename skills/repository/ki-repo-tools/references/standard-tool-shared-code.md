---
ki-document-type: standard@2026-11-24T04:26:02Z
ki-revised: 2026-12-09T00:37:55Z
ki-status: in force
---

# Tool shared-code standard and estate matrix

## Contents

- [1. Introduction](#1-introduction)
- [2. Scope](#2-scope)
  - [2.1 In scope](#21-in-scope)
  - [2.2 Out of scope](#22-out-of-scope)
- [3. Terms and definitions](#3-terms-and-definitions)
- [4. Rules](#4-rules)
  - [4.1 Scope](#41-scope)
  - [4.2 Estate inventory](#42-estate-inventory)
  - [4.3 Managed delivery profile contract](#43-managed-delivery-profile-contract)
  - [4.4 Security and receiver-owned seams](#44-security-and-receiver-owned-seams)
  - [4.5 Migration matrix](#45-migration-matrix)

## 1. Introduction

The optional skill-owned installer and release-packaging projections a tool repository may select, the profiles they follow, and the 2026-09-24 estate inventory and migration matrix behind them. The sources behind it are in [the sources file](sources.md).

[Back to contents](#contents)

## 2. Scope

Managed installer and release-packaging projections for repositories that declare `ki-repo-tools`.

### 2.1 In scope

- The estate inventory and its classification.
- The managed delivery profiles, their parameters, rendering, audit and conform.
- The security controls the profiles carry, and the seams receivers own.
- The migration matrix.

[Back to contents](#contents)

### 2.2 Out of scope

- Executing an installer, creating, signing or publishing a release, and migrating a receiver.
- The receiver-owned seams listed in [4.4](#44-security-and-receiver-owned-seams).

[Back to contents](#contents)

## 3. Terms and definitions

| Term | Definition |
| --- | --- |
| **Managed delivery profile** | One of `source-script-v1`, `archive-sha256-v1` and `signed-archive-v1`, selected beneath `[skills.ki-repo-tools]`. **Standard:** this one, [4.3](#43-managed-delivery-profile-contract) |
| **Managed file** | A file rendered from a skill-owned template and recorded by digest in `assets/shared-code/manifest.json`; a local edit to it is drift. **Standard:** this one, [4.3](#43-managed-delivery-profile-contract) |
| **Receiver** | The tool repository that adopts a profile and owns its signing key, release workflow, source and manual. **Standard:** this one, [4.4](#44-security-and-receiver-owned-seams) |

[Back to contents](#contents)

## 4. Rules

The scope, the estate as it stood, the profile contract, its security seams and the migration matrix.

### 4.1 Scope

This standard governs optional skill-owned installer and release-packaging projections for repositories that declare `ki-repo-tools`. It does not execute an installer, create a release, sign an artifact, publish a package, or migrate a receiver. The inventory records the 2026-09-24 state of all five declared `tools-*` repositories.

[Back to contents](#contents)

### 4.2 Estate inventory

| Repository | Installer | Release packaging | Classification |
| ---------- | --------- | ----------------- | -------------- |
| `tools-git-almanac` | SHA-256 archive | No local packager | Archive candidate |
| `tools-ki` | Signed archive and rollback | Archive packager | Strong signed candidate |
| `tools-mgit` | Raw versioned source | None | Source migration candidate |
| `tools-rig` | Raw versioned source | None | Source migration candidate |
| `tools-techne` | Local link only | Archive packager and test | Not release-ready |

All five `install.sh` files are byte-distinct. The two `release/package.sh` files share the archive-plus-manual concept but remain byte-distinct. Version modules and installer tests are language-specific and stay repository-owned. Current raw-source installers do not verify downloaded bytes; the managed source profile therefore requires release checksums rather than canonising that weaker behaviour.

[Back to contents](#contents)

### 4.3 Managed delivery profile contract

The inventory shows five installers that differ byte for byte. A managed delivery profile lets a receiver adopt an installer and release packaging that the skill owns and renders from templates, and the manifest below lets the audit tell whether what sits in the repository is exactly what the skill rendered. The supported profiles are:

- `source-script-v1` — a versioned executable and manual published as separate release assets with `SHA256SUMS`.
- `archive-sha256-v1` — an executable and manual in one exact-shape archive with `SHA256SUMS`.
- `signed-archive-v1` — the archive profile plus an Ed25519 signature over `SHA256SUMS` and an embedded receiver-owned public key.

A receiver selects one profile beneath `[skills.ki-repo-tools]` and supplies `tool`, `repository`, `env_prefix`, and `manual_path`. The signed profile also supplies `public_key_path`. Values are data; installer control flow remains in skill-owned templates.

**The manifest.** The skill-owned `assets/shared-code/manifest.json` maps each template to one contained destination and records its SHA-256 digest. Rendering replaces only named tokens, records the template digest in the generated file, rejects unresolved tokens, and computes the expected digest of the complete rendered file. Local edits inside a managed file are drift, not an extension mechanism: the file would no longer match its expected digest.

**AUDIT** distinguishes seven states of a file: missing, exact, modified, non-executable, unsafe, obsolete, and repository-owned extension.

**CONFORM** may create only missing files and request their executable bits, and only when all of these hold:

- every parameter and receiver-owned seam is valid;
- parent directories already exist;
- all present managed files agree exactly;
- no obsolete managed projection remains.

It never overwrites modified bytes, creates release directories, removes files, changes signing keys, or selects a profile. Repeating CONFORM after successful projection produces no writes or commands.

[Back to contents](#contents)

### 4.4 Security and receiver-owned seams

The skill renders the installer and its release packaging, so the controls that protect a download are carried by the profiles: HTTPS-only release downloads, exact version syntax, bounded redirects, checksums, archive member validation, and fail-closed signature verification. Everything that belongs to the receiver's own release stays with the receiver, which owns its signing key, release workflow, source and manual: the signing private key, the signing operation, the CI release workflow, the public-key rotation decision, the Homebrew update, the source implementation, the manual content, and the executable build.

The source profile deliberately improves the current raw-download installers, which do not verify downloaded bytes, by requiring checksums. A receiver must publish the expected checksum assets before adopting it. The signed profile never falls back to checksum-only verification when OpenSSL or its public key is unavailable.

[Back to contents](#contents)

### 4.5 Migration matrix

| Repository | Proposed profile | Receiver condition |
| ---------- | ---------------- | ------------------ |
| `tools-git-almanac` | `archive-sha256-v1` | Align archive naming and add canonical packager |
| `tools-ki` | `signed-archive-v1` | Reconcile rollback and receipt extensions around managed core |
| `tools-mgit` | `source-script-v1` | Publish checksums before adoption |
| `tools-rig` | `source-script-v1` | Publish checksums and retain Rig-specific path policy outside core |
| `tools-techne` | None yet | Complete release contract before selecting archive profile |

No receiver migration is automatic or required to accept this Harness contract. Create a receiver-local roadmap record only when that repository chooses profile adoption; do not create five speculative migrations from inventory alone.

[Back to contents](#contents)
