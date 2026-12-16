---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode DIGEST — session digest

_On-demand procedure for kb's DIGEST mode. The shared model — the top-level folders and four zones, routing test, memory cascade, project bindings, and Step 1 (Load context) — lives in [`SKILL.md`](../SKILL.md) and is already loaded; this file is the procedure only._

## Why `-/`, not the journal or the roadmap

A digest is a **produced artefact** that documents a session — it has left the active knowledge cycle. This places it in the outbound working area (`-/`), not in the base's living structure:

- **Not the journal** — notes in `journal/` are time-stamped records you keep. A digest is an output you can discard once its useful content is extracted into canonical notes or routed to its owner.
- **Not the roadmap** — a roadmap record in `docs/roadmap/items/` is _forward work_, driving further action inside the base. A digest captures work that is settled (at least temporarily) and carries no pending action of its own.

Once the content it holds is extracted, a digest can be deleted. Test: if you deleted this note today, would knowledge be lost? If yes, extract first; if no, delete.

Retain `-/_digests/README.md` while `ki-repo-kb` is declared. It is the capability scaffold, not a digest record, and EXTRACT or retention cleanup must never remove it.

## Session digest

1. Write the digest to `-/_digests/<UTC timestamp>-<short-topic>.md`: the timestamp in ISO 8601 basic form, `YYYYMMDDTHHMMSSZ`, and the topic in lowercase kebab-case, as `20261216T121500Z-fy-workbooks-review-pack.md`, with the topic as a reader sees it in the H1. An existing digest under the old form, `<YYYY-MM-DDTHHMMSSZ> <Short Topic>.md`, still counts while names migrate ([standard 4.8](standard-knowledge-base.md#48-session-digest-structure)); never write a new one so.
2. Carry `ki-note-type: session-digest` and `ki-retain-until: YYYY-MM-DD` (default 30 days out).
3. Structure: Context, Decisions, Facts Learned, Related Work, Keywords.

## No handoff note

Information passes between territories through the leadership structure and Cairn's meeting rooms, not between repositories. DIGEST creates no handoff note and confers no authority to write into another repository; the local session digest remains useful until its content has been extracted or routed.

`ki-note-type: handoff` is retired, and NOTE-1c fails it. Have the base owner reclassify or remove a retained one; do not relabel it as a digest or delete useful content merely to pass an audit.
