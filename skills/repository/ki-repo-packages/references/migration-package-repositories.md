# Package repository migration

This file holds the temporary adjustments to [the package repository standard](standard-package-repositories.md), which describes only the final state, as Kris set under MIGRATION-OVERLAY on 7 November 2026. Read the standard first; it wins wherever the two differ. Delete each line once its condition is met, and the file whole once it is empty, with no edit to the standard.

| Adjustment | Until |
| --- | --- |
| The skill is an overlay on the general Project shape, not one of `ki-repo`'s core primary shapes, so `ki-repo` does not offer it as a `primary_shape`; it detects the overlay for its coverage cascade (TESSERA-OVERLAY, 5 December 2026) | Kris decides PKG-PRIMARY, whether package repositories become a core shape |
| Package repositories that predate the list declare the legacy single key, as `packages-stoa` does with `package = "stoa"`, or a declaration that misses folders shipping their own lock tool, as `packages-tessera` does with `package = "tessera"` though it vendors six folders; each owner moves to `packages = [...]` listing every vendored folder, which `CONFIG-3` and `CONFIG-4` warn about | Every package repository declares the full `packages` list |
