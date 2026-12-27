# Agent hand-off — `AHO`

Accepted user-observable behaviour for a portable hand-off from one governed agent work cycle to a fresh agent. Part of the [Specifications corpus](_index.md). Provider selection, sandboxing, controllers, lifecycle infrastructure, and remote working style remain outside this specification.

> **Status:** accepted contract; conformance is declared per requirement.

## User-observable behaviours

### AHO-005 — Transcript-independent reconstruction

A valid work package MUST let a fresh agent identify the repository, work state, authority, destination, verification, and next step without access to the originating transcript, runtime session, shared filesystem, or provider snapshot.

_Conformance:_ conforming

_Verify:_ construct and audit a valid package containing only portable repository evidence and durable-owner references, with no runtime-session fields.

_Evidence:_ `skills/work/ki-work-package/scripts/rubric/contexts/checkpoint-handoff.test.ts` proves the portable record passes schema and boundary checks without transcript or runtime state.

## Reserved

- AHO-001, AHO-002, AHO-003, AHO-004, AHO-006
