# Browser testing standard

How a Knowledge Islands site carries browser tests with e2e, and how those tests become evidence on a ticket. It generalises the practice proven in the Assistant's KIV viewer pilot; [the source list](sources.md) records the provenance.

## Contents

1. [When](#1-when)
2. [Versions and runtime](#2-versions-and-runtime)
3. [Set-up](#3-set-up)
4. [Writing tests](#4-writing-tests)
5. [Screenshot comparisons](#5-screenshot-comparisons)
6. [Check it bites](#6-check-it-bites)
7. [Evidence](#7-evidence)

## 1. When

Add browser tests to a website or web app with behaviour worth protecting: layout that responds to the pointer or keyboard, navigation, state kept across loads, anything a unit or HTML test cannot see. Any change that will be reported done in a ticket carries an evidence run (section 7). A static page with nothing to break needs no suite.

Browser tests sit above the site's ordinary tests, not instead of them: what a unit test can prove stays a unit test, and the browser fixture is used only for what only a browser can tell, such as sizes, scroll positions and cookies.

## 2. Versions and runtime

- **Pin exact versions.** e2e is young and changes between minor versions: pin `e2e` at `0.22.0` and its web engine `@e2e-dev/web` at `0.15.4`, without a range. Raise a pin only through REFRESH, with a passing run on the new version.
- **Node.js 24.8 or later.** The runner needs Node.js 24.8 or later, or 22.22.3 or later on the 22 line. Pin Node in the site's or repository's `mise.toml` at a version that satisfies it; the runner fails to start on an older Node.
- **Chromium once per machine.** The first run on each machine needs the web engine's Chromium, about 120 MB, installed once with `e2e-web install chromium`. Say so before running it; it is not repeated per site or per run.
- **No model by default.** Exact steps need no model and no key. An agent step (`agent.act`) needs a model and its credentials and is the exception in section 4.

## 3. Set-up

1. Add `e2e` and `@e2e-dev/web` as dev dependencies at the pinned versions, and nothing else.
2. Copy [the config template](../assets/e2e.config.ts) beside the site as `e2e.config.ts`. Set `app.command` to start the site on a port of its own, not the one a developer usually runs it on, so a running copy is left alone; the runner starts it and stops it afterwards. Keep the viewport, locale and time zone fixed so runs compare.
3. Put tests under `e2e/` as `*.e2e.ts`. Keep output in `.e2e/` beside the config and add it to that folder's `.gitignore`.
4. Turn telemetry off in every script with `E2E_TELEMETRY_DISABLED=1`.
5. Add package scripts on the pattern below, adjusting paths to where the config sits:

   ```json
   {
     "e2e": "E2E_TELEMETRY_DISABLED=1 e2e run --config e2e.config.ts --exclude-tag visual",
     "e2e:install": "e2e-web install chromium",
     "e2e:visual": "bun e2e/report.ts --run --tag visual",
     "e2e:show": "KI_E2E_SHOW=1 bun e2e/report.ts --run --exclude-tag visual --trace on --video on",
     "e2e:report": "bun e2e/report.ts"
   }
   ```

6. Leave out what `e2e init` also writes, such as its agent skill, MCP server configurations for particular runtimes and root ignore rules, unless the site's owner asks for them. This skill is the guidance; a second copy drifts.

## 4. Writing tests

- **Exact steps by default.** Every step is a direct action or assertion. An agent step is allowed only where a flow is genuinely hard to script, the owner accepts a model in the loop, and the test says so in a comment; it is tagged `agent` so plain runs can exclude it.
- **Roles and names, not CSS.** Find elements as a person or a screen reader would: `screen.getByRole('link', { name: 'Contract navigation' })`. A CSS selector is used only through the browser fixture, for a measurement no role can give. A test that cannot find something by role has found an accessibility gap worth raising.
- **Poll, never sleep.** A value that settles, such as a width after a drag, is polled with `expect.poll(...)` or a retrying matcher; a fixed wait is never used to make a test pass. Presentation mode's pauses (section 7) are the one exception and run only when it is on.
- **Tags and requirements.** Each `describe` carries tags such as `smoke`, `layout` or `visual`, so a subset can run with `--tag`, and declares `requires: ['browser']`.
- **Written for a reader.** Each test opens with a scene title and wraps its actions in steps whose titles say in plain words what happens and what should be seen, such as "Drag the navigation's edge far right: it stops at its 320 px limit". Those titles are the captions of the evidence videos.

## 5. Screenshot comparisons

- Compare only a few stable surfaces whose look matters, never a whole page of changing data.
- Mask what changes with the data: counts, dates, machine names.
- Tighten the tolerance. The default per-pixel threshold lets a colour-token shift through; use `{ threshold: 0.05, maxDiffPixelRatio: 0.01 }` or stricter, and prove it with the bite check: a one-pixel text change and a colour change must each fail.
- Keep reference images beside the test and commit them after looking at them. References match only on the operating system that made them: each machine, or a CI runner, makes its own once with `-u`, and a shared CI needs references made on its own system. Tag comparisons `visual` and keep them out of the default run so another system's references do not fail it.

## 6. Check it bites

Before a test is trusted, make the change it guards against, run it and see it fail for the right reason, then put the change back and see it pass. For a screenshot comparison, change a colour and a text size. Record the check in the change's description or ticket; a test that has never failed has not been shown to test anything.

## 7. Evidence

Presentation mode turns a run into evidence a reader can follow. [The presentation helper](../assets/show.ts), copied into the site's `e2e/` folder, adds when `KI_E2E_SHOW` is set: a title card naming each test's scene, a caption announcing each step before it happens, a drawn pointer, gliding drags, and a pause per step. Without the variable it draws nothing and never waits. [The report page builder](../assets/report.ts), copied beside it, reads only what e2e wrote, `.e2e/report.json` and `.e2e/results/`, and writes `.e2e/report.html`: a show reel playing every test's video back to back, then each test with its result, its steps as the lines of test code they came from, and any failure screenshots or diffs inline. e2e's own reports are Markdown and JSON only, which is why the page exists.

For a ticket, run `e2e:show` on the commit being reported, check every test passed and the videos show the change, and attach the report page with the `results/` folder it links to, or the individual videos, naming the commit and whether the tree was clean, as the page's header shows. Never attach a failing, flaky or dirty-tree run as proof. Plain runs stay fast and draw nothing.
