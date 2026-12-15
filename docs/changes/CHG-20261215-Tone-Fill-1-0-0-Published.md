---
type: "[[change]]"
id: CHG-20261215-Tone-Fill-1-0-0-Published
title: "Tone Fill 1.0.0 is public on GitHub and listed on InkHub, and one test no longer fails on Node 20"
status: merged
owner: user:edwin
created: 2026-12-15
updated: 2026-12-15
source: ["Edwin, 2026-12-15: \"let's create a 1.0.0 release and publish it on inkhub, please check the perspectiveguide plugin on how to release these plugins.\"", "Edwin, 2026-12-15, cockpit card 4e006ad4a849: \"Publish now\""]
commit: "5bea8ef"
pr: ""
impacts: []
platforms: []
issues: ["[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]"]
features: ["[[FEAT-0007-First-Public-Release]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[REL-0001-v1.0.0]]", "[[TASK-0042-Run-The-Tests-On-GitHub]]", "[[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]", "[[TASK-0044-Upload-Tone-Fill-To-InkHub]]", "[[TST-0006-Install-Published-Release-On-Device]]", "[[RISK-0003-Private-Material-In-A-Public-Repo]]"]
---

# Tone Fill 1.0.0 is public on GitHub and listed on InkHub, and one test no longer fails on Node 20

## Summary
Anyone can now download Tone Fill 1.0.0. The code is public at https://github.com/edankert/supernote-tone-fill, and the release "Tone Fill 1.0.0" there carries `ToneFill.snplg`. The file has the same md5 as the build, 2030abf883b56a2b376bab6102a541b7. Edwin has also uploaded the plugin to InkHub, the Supernote's own plugin directory, where the listing showed "Under Review" on 2026-12-15 and goes public after Supernote's review. The plugin's behaviour is the one of build 0.1.18; only texts, the description and the README changed for the release ([[FEAT-0007-First-Public-Release]]).

## What a user sees
- **On GitHub.** A public repository with the README as its front page, the MIT licence, and a release page with `ToneFill.snplg` to download. The README's Install section points to InkHub and to that release page.
- **On the Supernote.** The plugin list shows "Tone Fill", version 1.0.0, author "Edwin Dankert", and a description that names both lasso items, "Shape tone" and "Edge tone". The lasso menu shows those two items and nothing else of this plugin.
- **On InkHub.** A listing under Plugins, subcategory Drawing, licence MIT, with a title picture, five more pictures, a description, and a link to the GitHub repository. It is Under Review; check it when Supernote has approved it.
- **A known fault ships with it.** Edge tone on a line that runs over most of the page shows "Working out the tone…" for 30 to 60 seconds and does not answer taps meanwhile. Edwin chose to ship and fix it in 1.0.1 ([[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]).

## The test that failed on GitHub
The first run on GitHub's CI failed one test, "Form with the light ↖ and with Front draws mark for mark what Side ↖ and Side Both drew" in `__tests__/tone.test.ts`. The test hashes the marks of a fill, and Node 20 on GitHub's runner and Node 24 on the author's Mac differ in the last digits of seven line widths, so the hashes differed although the 139 marks were the same. The fix keeps the hashes at 2 decimals, so both Node versions give the same value, and all 42 recorded values were made again. No code that ships changed, so the tag `v1.0.0` stays on 5bea8ef and the package is the same. CI was green on 186eeba and on fbf323c. [[TASK-0042-Run-The-Tests-On-GitHub]] also made the five wall-clock speed tests in the same file allow twice the time, and twice again on CI, because a busy machine failed one of them once.

## Verification
- The published file, downloaded back, has md5 2030abf883b56a2b376bab6102a541b7, the build's. It was installed on the tablet from the downloaded copy, showed 1.0.0 in the plugin list, and filled an outline with Shape tone and a line with Edge tone ([[TST-0006-Install-Published-Release-On-Device]], `pass` in `docs/releases/ledgers/WORKING-supernote.json`).
- `npx jest --runInBand`: 540 passed; `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` clean ([[TST-0001-Unit-Tests]]).
- The tree and every commit were searched for private material before the push; none was found and no history was rewritten ([[RISK-0003-Private-Material-In-A-Public-Repo]]).

## Impact
No screen changed. The release changed the plugin's texts only in the description shown in the plugin list; every screen of the plugin is as in build 0.1.18, and the plugin has no `SUR-*` surface notes.

Risk scan: the public repository was the trigger, and [[RISK-0003-Private-Material-In-A-Public-Repo]] covers it. No new dependency, environment variable or runtime cost.

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: updated
- issues: not-applicable
- tests: updated
- workflows: not-applicable
- decisions: not-applicable
- risks: updated
- changes: new
- snapshot: updated

## Follow-ups
- [ ] Check the InkHub listing once Supernote has reviewed it.
- [ ] Fix [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]] in 1.0.1.
- [ ] The project-os template's `validate-docs.sh --as-committed` reports six old findings on a copy without `.git` ([[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]], notes); the fix belongs in the template.
