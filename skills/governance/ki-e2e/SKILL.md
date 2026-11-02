---
name: ki-e2e
ki-kind: process
ki-applicability: invocation-only
ki-depends-on: []
description: >
  Add, write, and run browser tests for a website or web app a Capital owns with the e2e runner: exact steps,
  roles and names, polling, tightened screenshot comparisons, a check that each test bites, and captioned
  videos with a report page as ticket evidence. Use for browser or end-to-end testing; `ki-engineering` owns
  unit tests and the toolchain, and `ki-repo-website` the site's structure.
argument-hint: 'evidence <site> | help | refresh | setup <site> | write <site> <behaviour>'
---

# Browser tests with e2e

Test a website in a real browser with [e2e](https://github.com/tester-army/e2e), a test runner on Playwright, so that a change reported done in a ticket carries proof that it works. The practice was proven in a working pilot and holds for any site a Capital owns; this skill carries it, not the site.

Read [the e2e standard](references/standards-e2e.md) before any mode that writes: it owns the pinned versions and runtime floor, the set-up, how tests are written, screenshot comparisons, the bite check, and the evidence run. [The source list](references/sources.md) records where those facts come from and when they were last checked. The `assets/` folder holds the files a site copies in: [a config template](assets/e2e.config.ts), [the presentation helper](assets/show.ts) and [the report page builder](assets/report.ts).

The installed package ships its own guidance in `node_modules/e2e/docs/`, matching its version. Where it and the standard differ on how the runner works, the package docs win for that version; the standard keeps the house practice.

## Operating modes

### Mode HELP

For `help`, `-h`, or `?`, explain the practice, the three working modes and REFRESH, then stop. With a site and a clear intent, infer the mode; with no site, explain the skill and ask which site and what it should prove.

### Mode SETUP

Add browser tests to one site. Check the site's Node.js satisfies the standard's floor, then add only the two pinned dev dependencies, copy the config template beside the site and set its port and start command, add the package scripts and the ignored output folder, and write one smoke test that opens the home page and finds its main heading by role. Install Chromium once on the machine, telling the user it is a one-off download of about 120 MB. Do not keep what `e2e init` would also write unless the site has asked for it. Finish with a passing run and the bite check on the smoke test.

### Mode WRITE

Write or review the tests for one behaviour. Use exact steps, find things by role and accessible name, poll for values that settle, and never sleep; tag each test and declare `requires: ['browser']`. Give each test a scene title and each step a caption written for a person reading a ticket. Add a screenshot comparison only for a stable surface, with the tightened tolerance and masks over changing content. Use an agent step only where the standard allows it and the user accepts a model in the loop. Before calling a test done, make the change it guards against, see it fail, and put the change back.

### Mode EVIDENCE

Produce ticket evidence for a change. Run the suite in presentation mode with video, open the report page, and check every test passed and its video shows the change. Attach or link the report page and the videos named in the standard to the ticket, saying which commit they were recorded on and whether the tree was clean. A failing or flaky run is not evidence: report it, do not attach it as proof.

### Mode REFRESH

Refresh the canonical skill under `skills/governance/ki-e2e/` in `ki-agentic-harness`; from an installed copy, report suggested updates and route them to that repository. Follow the cadence in [the source list](references/sources.md): check e2e's latest release, its web engine, its runtime floor and its documented guidance against the standard, and re-run the pilot or a site's suite before raising a pin. Change a pin only with a passing run on the new version, update the review dates, and check the edited skill against `ki-skills`.
