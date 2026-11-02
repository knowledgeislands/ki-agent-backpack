# Browser testing sources

**Refresh:** external-spec · monthly

e2e is young and moves quickly, so its versions, runtime floor and guidance are checked monthly and whenever a site's suite fails after an upgrade.

## Source map

| Source | Governs | Last reviewed |
| ------ | ------- | ------------- |
| [e2e](https://github.com/tester-army/e2e) (Apache-2.0) | Runner, config, CLI, matchers, `@e2e-dev/web` engine, runtime floor | 2026-11-01 |
| e2e's packaged guidance, `node_modules/e2e/docs/` | Version-matched guidance on locators, polling, tags and screenshots | 2026-11-01 |
| The Assistant's KIV viewer pilot, `prototype/kiv/` in krisb/assistant | The practice this standard generalises; origin of the presentation helper and report page | 2026-11-01 |

## Last review

The 2026-11-01 facts, e2e 0.22.0 with `@e2e-dev/web` 0.15.4, Node.js 24.8 or later or 22.22.3 or later, about 120 MB of Chromium per machine, per-system screenshot references and Markdown and JSON reports only, come from the KIV pilot's proposal of that date. This draft did not re-check them against the package, which was not installed on the drafting machine; the first REFRESH confirms them.
