---
ki-document-type: mode@2026-11-17T00:55:00Z
---

# Mode NEW — draft a new Decision Record

_Procedure only; the prefix table, naming, placement, format and writing guidance are in [the standard](standard-decision-records.md)._

1. Inspect the decisions directory and index. If no Decision Records exist, establish the collection first: write **`GDR-<SCOPE>-001: Adopting Decision Records`** and place its index entry first. Do not ask the user to choose a different first type or title; author their requested distinct decision only after this root exists. A compound title that contains the adoption is acceptable when the founding decision covers more than the instrument.
2. Otherwise, first search the current collection for the record that owns the concern. If the proposed decision refines, qualifies, or changes that record, edit it in place and stop: do not create a parallel record. Only for a genuinely independent decision, determine the `ki-decision-type` (one of the nine values) and derive the prefix from the [prefix table](standard-decision-records.md#42-prefix-table). Determine the `SCOPE` from `.ki.toml` — the declared `repo_code` where the repository declares one, otherwise the island identifier (e.g. `KI-PRINCIPAL`); use it unchanged, including when it leads with a digit (e.g. `5GE-P2`). Derive the next available `NNN` from existing files — serials are **per prefix within the scope**, so scan the `<PREFIX>-<SCOPE>-NNN` files that share this prefix (a `GDR-` and an `SDR-` in the same scope may both be `001`).
3. Write the DR using [the template](standard-decision-records.md#47-templates) — required frontmatter (`ki-id`, `title`, `date`, `ki-status`, `ki-decision-type`, and `ki-decision-type-url`), the Nygard body sections (Title, Context, Decision, Consequences), and an optional `## References` section.
4. Add an entry to the index list in reveal order.
5. Run **AUDIT** to confirm the new file is well-formed.
