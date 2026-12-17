---
type: "[[feature]]"
id: FEAT-0007
title: "First public release: Tone Fill 1.0.0 on GitHub and InkHub"
status: done
phase:
owner: user:edwin
created: 2026-12-15
updated: 2026-12-17
source: ["Edwin, 2026-12-15: \"let's create a 1.0.0 release and publish it on inkhub, please check the perspectiveguide plugin on how to release these plugins.\""]
goal: "Supernote owners can get Tone Fill 1.0.0 from InkHub, the Supernote's plugin directory, or from a public GitHub release, and use it without meeting anything only a developer needs."
requirements: []
tasks: ["[[TASK-0039-Nothing-Developer-Only-Reaches-A-User]]", "[[TASK-0040-README-And-Plugin-Description-For-1-0-0]]", "[[TASK-0041-Search-Tree-And-History-For-Private-Material]]", "[[TASK-0042-Run-The-Tests-On-GitHub]]", "[[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]", "[[TASK-0044-Upload-Tone-Fill-To-InkHub]]"]
release: "[[REL-0001-v1.0.0]]"
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: "round 1: two independent-reviewer sessions (claude-opus-5-5), clean context; round 2: one independent-reviewer session (claude-opus-5-5), clean context"
review_date: "2026-12-17"
review_verdict: "approved"
review_round: "2"
review_response: "The one refuted criterion, citations of /private/tmp files in old commits, is accepted as an exception by Edwin on 2026-12-17 and recorded under that criterion in Acceptance; no commit was rewritten. The other observations are follow-ups, listed in the round 1 paragraph."
review_response_date: "2026-12-17"
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[FEAT-0003-Edge-Tone]]", "[[FEAT-0004-Shadows-And-The-Light]]", "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]", "[[FEAT-0006-Saved-Tones-On-A-Page-Of-The-Note]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0003-Private-Material-In-A-Public-Repo]]"]
---

# First public release: Tone Fill 1.0.0 on GitHub and InkHub

## Goal
Supernote owners can install Tone Fill 1.0.0 from InkHub, the plugin directory on the Supernote, and use it without meeting anything only a developer needs. A public GitHub release with `ToneFill.snplg` attached is the fallback download. The route is the one Edwin's Perspective Guides plugin took to its 1.0.0 on 2026-12-10.

> [!quote] As requested (Edwin, 2026-12-15)
> let's create a 1.0.0 release and publish it on inkhub, please check the perspectiveguide plugin on how to release these plugins.

## How Perspective Guides was released
Read on 2026-12-15 from `supernote-perspective-guides` (its FEAT-0005, TASK-0033 to TASK-0036 and TASK-0039, REL-0001, TST-0006). That plugin went through six steps, and this feature copies them, cut to what this repository still lacks:

1. Developer-only buttons and read-outs were removed from the plugin.
2. The README became a user guide; the MIT licence, the plugin description and an exact-version build (`PLUGIN_VERSION=1.0.0 npm run build:plugin`) were added.
3. The tree and every commit were searched for private material, after a backup bundle, and one folder was removed from the history.
4. After Edwin's explicit go: `gh repo create --public`, push `main` and the tag, `gh release create` with the `.snplg`, download the file back and compare its md5, wait for CI to be green.
5. CI needed Node to run `npm test`.
6. Edwin uploaded the plugin on the device: InkHub → Upload Item, with a title, a description, category Plugins and subcategory Drawing, License MIT, the package picked from `MyStyle`, up to six pictures and the Open Source tick with the GitHub link. InkHub adds the icon named by `iconPath` in `PluginConfig.json` to the listing.

Already in place here (found 2026-12-15): `LICENSE` (MIT, "Copyright (c) 2026 Edwin Dankert"), `SECURITY.md` naming the two file permissions, a README written as a user guide, `scripts/bump-version.js` taking `PLUGIN_VERSION`, `.cockpit/` never tracked, and a CI workflow that already sets up Node 20 and runs `npm ci`. So step 5 is a check, not a fix.

## Scope
- [[TASK-0039-Nothing-Developer-Only-Reaches-A-User]]: check that nothing developer-only shows to a user in `index.js`, `App.tsx` or the screen texts. Log lines are fine.
- [[TASK-0040-README-And-Plugin-Description-For-1-0-0]]: the README, the `PluginConfig.json` description (naming both lasso items, "Shape tone" and "Edge tone"), `package.json` and `ROADMAP.md` read right for 1.0.0.
- [[TASK-0041-Search-Tree-And-History-For-Private-Material]]: search the tree and the history for private material, and fix the notes that cite scratchpad files under `/private/tmp`.
- [[TASK-0042-Run-The-Tests-On-GitHub]]: `npm test` runs on GitHub CI.
- [[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]: the 1.0.0 build, [[REL-0001-v1.0.0]], and, after Edwin's explicit go, the public repository, the push and the GitHub release.
- [[TASK-0044-Upload-Tone-Fill-To-InkHub]]: the InkHub description text and pictures; Edwin uploads.

The device checks are existing work, linked and not copied: [[TASK-0004-Run-The-First-Build-On-A-Supernote]] holds [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]], [[TST-0004-Edge-Tone-On-Device]] and [[TST-0005-Shadows-And-The-Light-On-Device]]. Whether they must pass before 1.0.0 is open question 2.

Out of scope:
- New tone behaviour. What a fill draws does not change.
- Saved tones, [[FEAT-0006-Saved-Tones-On-A-Page-Of-The-Note]] (backlog; Edwin: "let's first try and deliver the current solution without the tone swatches page").
- Tone in PDFs and documents (notes only, as the README says under Limits).
- Posts on Reddit or pull requests to plugin lists. Each would be outward-facing and is offered to Edwin only after the InkHub listing appears.

## Assumptions
Each is the reading the request most directly supports. The implementer builds it unless Edwin says otherwise.
- "Publish it on inkhub" means Edwin uploads it from the tablet, as with Perspective Guides; the agent prepares the text and the pictures and does not tap Upload.
- "Create a 1.0.0 release" includes the public GitHub release, because InkHub's form has an Open Source tick that takes the GitHub link, and Perspective Guides did both.
- The package says 1.0.0 because the build is made with `PLUGIN_VERSION=1.0.0 npm run build:plugin`. `versionCode` rises to 19. `versionName` is never set to 1.0.0 by hand, since a plain build would then make 1.0.1.
- The README, the release page and the InkHub text follow Edwin's rules from the Perspective Guides release: no first person and no "you" in the InkHub text, the line "Developed using an LLM.", and "straight lines" or "Smart Straight Line" for the Supernote feature. The README keeps "you", as it has now; only the InkHub text and the release page drop it.
- The README's Install section points to InkHub and the release instead of spelling out the steps. Edwin said so for Perspective Guides on 2026-12-10: "we do not need to spell out how to install this (that is a supernote thing)".
- Other plugins are named only in notes under `docs/`. The README, the release page and the InkHub text do not name them (CLAUDE.md, "Project-specific notes").

## Open questions
**Answered by Edwin on 2026-12-15 (cockpit card d11a7151732a):** 1. Publish the whole repository, docs/ included, as `edankert/supernote-tone-fill`, public; the go to create it and push is still asked separately. 2. Build 1.0.0 and install it; Edwin runs [[TST-0002-Tone-Fill-On-Device]] steps 49 to 53 on it, and every other unsettled check goes into [[REL-0001-v1.0.0]] as a release exception with his reason. 3. Pictures from the tablet and the computer: three screenshots from the tablet (a page with Shape tone fills, the Shape tone screen, Edge tone beside lines) and three computer-drawn pictures (patterns, flat shading, each area); the README opens with the tablet page. In his words: "Also add a cover page like done for the perspective guides." That is a title picture for the InkHub listing, as Perspective Guides' `docs/images/inkhub-title-picture.png`: the name, one line under it, a picture of tone on the tablet, and the main features as a short list ([[TASK-0044-Upload-Tone-Fill-To-InkHub]]). Question 4 was not asked; Drawing stays the recommendation.

None of these blocks [[TASK-0039-Nothing-Developer-Only-Reaches-A-User]], [[TASK-0040-README-And-Plugin-Description-For-1-0-0]], [[TASK-0041-Search-Tree-And-History-For-Private-Material]] or [[TASK-0042-Run-The-Tests-On-GitHub]].
1. **Is `docs/` published with the code?** The notes quote Edwin's chat words, cockpit card ids and device findings, and name other plugins. Options: (a) publish the whole repository as it is; (b) keep the notes in a private repository. Recommendation: (a), as Edwin chose for Perspective Guides ("project should be public"). [[TASK-0041-Search-Tree-And-History-For-Private-Material]] removes local paths first. Blocks only [[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]].
2. **Must the open device checks pass before 1.0.0, or go in as release exceptions?** No acceptance check of this plugin has a verdict yet. Build 0.1.18 is on the tablet and untried. [[TST-0002-Tone-Fill-On-Device]] steps 49 to 53 (Edge tone with a background, from 0.1.16; Background covers, from 0.1.17 and 0.1.18; lists that scroll to their end, from 0.1.18) have no result, and [[TASK-0004-Run-The-First-Build-On-A-Supernote]] has three open boxes. Options: (a) everything passes first; (b) publish now and record every unsettled check as a release exception with Edwin's reason, as Perspective Guides did; (c) run only steps 49 to 53 on build 1.0.0 before publishing, since they cover the newest and untried parts, and record the rest as release exceptions. Recommendation: (c). Features FEAT-0001 to FEAT-0005 stay `doing` in the release note either way; their close-outs follow the device run. Blocks [[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]].
3. **The GitHub repository name.** Recommendation: `edankert/supernote-tone-fill`, the folder's name, as Perspective Guides used its folder's name. Blocks only [[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]].
4. **The InkHub subcategory.** The form offers Writing, Drawing, Reading, Utility, Game and Other. Recommendation: Drawing, as for Perspective Guides, because tone is part of a drawing. Blocks only [[TASK-0044-Upload-Tone-Fill-To-InkHub]].
5. **Which pictures, for InkHub and the README.** Every picture in `docs/images/` was drawn by the plugin's code on a computer; none shows the tablet. Recommendation: six for InkHub, three taken on the tablet over USB (a page with Shape tone fills, the Shape tone screen with its sample, a page with Edge tone beside lines) and three cropped from `docs/images/` (`patterns.png`, `flat-shading.png`, `each-area.png`); and the README's first picture becomes the tablet's page with fills. Blocks only [[TASK-0044-Upload-Tone-Fill-To-InkHub]], and the last box of [[TASK-0040-README-And-Plugin-Description-For-1-0-0]].

## Acceptance
- The lasso menu shows "Shape tone" and "Edge tone" and nothing else from this plugin, and no screen shows log text, timings in ms, code ids or other developer read-outs.
- The plugin list on the Supernote shows "Tone Fill", version 1.0.0, author "Edwin Dankert", and a description that names both "Shape tone" and "Edge tone" and says how to start.
- `README.md` no longer says the plugin was not tried on a Supernote, points to InkHub and the GitHub release for installing, ends its Licence section with "Developed using an LLM.", names no other plugin, and calls the Supernote feature "Smart Straight Line" or "straight lines".
- No tracked file and no commit holds a token, a key, a chat transcript, a `.env` file, a copy of the Supernote's own app, or a note citing a file under `/private/tmp`.
  - Exception accepted by Edwin on 2026-12-17 (cockpit card 00443445286f, "Record an exception"): three old commits added notes citing files under `/private/tmp`, and every commit after them up to cc280d5 still holds those citations; the history is kept as it is. The three are c057818 (two pictures of the icons at 48 px), 8c93103 (the script that drew `docs/images/flat-shading.png`) and 4719636 (where a copy of the tablet's host app was kept while reading what its calls do). None of them holds the file itself or anything secret, and cc280d5 removed the citations from the tree before publishing. Four more commits found by `git log --all -S'/private/tmp'` (553e87e, cc280d5, 1c50268, d352d1d) only name the folder in this criterion or in the search command; they cite no file. History is not rewritten now that the repository is public (RISK-0003). Everything else in this line holds.
- `github.com/edankert/supernote-tone-fill` (or the name Edwin chooses) is public, and release v1.0.0 has `ToneFill.snplg` attached, with the same md5 as the build.
- CI on `main` is green and has run `npm test`.
- Edwin has uploaded Tone Fill to InkHub under Plugins, with the MIT licence, the GitHub link and the pictures.
- A plugin downloaded from the release page installs and fills an outline on a Supernote ([[TST-0006-Install-Published-Release-On-Device]]).

## Verification
Built and published on 2026-12-15 ([[CHG-20261215-Tone-Fill-1-0-0-Published]], [[REL-0001-v1.0.0]]). All six tasks are `done`. [[TST-0006-Install-Published-Release-On-Device]] passed on the tablet with the file downloaded from the release (a `pass` entry in `docs/releases/ledgers/WORKING-supernote.json`). `npx jest --runInBand`: 540 passed, with tsc and eslint clean ([[TST-0001-Unit-Tests]]), and CI is green on `main`. Acceptance, line by line: the lasso menu and plugin list were seen on the tablet; the README and the no-private-material search are in [[TASK-0040-README-And-Plugin-Description-For-1-0-0]] and [[TASK-0041-Search-Tree-And-History-For-Private-Material]]; the repository is public with the release and the same md5; Edwin uploaded to InkHub, where the listing is Under Review.

## Review
**Independent review, round 1 (2026-12-15):** two reviewers on the same packet. One approved; the other refuted the fourth criterion for the history: `git log --all -S'/private/tmp'` finds six old commits whose notes cite scratchpad files (for example `git show 8c93103` and `git show 4719636`). Nothing secret is in them; the current tree has no such citation, and TASK-0041 decided before publishing that rewriting history for them was not worth it. Now that the repository is public, history may not be rewritten (RISK-0003), so the criterion is either recorded as an exception for those six commits or the feature stays open; that is Edwin's call. Every other criterion holds, except the InkHub upload, which only Edwin could see. Their other observations, not acted on in this feature: TST-0006 ran Edge tone on a straight line, not a bent one (bent lines on the same 1.0.0 package are in TST-0002 steps 49 to 53); "no developer text on any screen" rests on Edwin reporting nothing amiss; the Form test in `__tests__/tone.test.ts` now compares against values re-recorded from Form, so its name overstates it; the speed tests on CI let a slowdown of up to four times pass; the `v1.0.0` tag is on 5bea8ef, where CI failed one test on Node 20 (the package is the same as on green `main`); the README says Node 18 or newer, which no one has run; `ROADMAP.md` "Later" still says "if the device run shows one".

**Independent review, round 2 (2026-12-17):** one reviewer, clean context, on the round-two packet. Verdict: fixed. Each part of the exception held when checked: the three commits that added the citations and what they cite; no `.apk`, transcript or key in any commit (`git log --all -p` searched for `ghp_`, `sk-`, `PRIVATE KEY-----`, `AKIA`, `xox[bp]-`); cc280d5 removed the citations; the current tree cites no file under `/private/tmp`. Two wording notes: commits between c057818 and cc280d5 still hold the citations (now said in the exception), and the decision record's commit itself names the folder, not a file.

**Edwin's decision on the refuted criterion (2026-12-17):** record an exception, have one reviewer re-check, then close (cockpit card 00443445286f, written into [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]] under "Decision record"). The exception is under the criterion in Acceptance. It sits there and not in `acceptance_exception:`, because that field says a feature can never have an acceptance check, and this one has [[TST-0006-Install-Published-Release-On-Device]].

## Spec-ambiguity check (2026-12-15)
- Terms: "publish it on inkhub" could mean the agent uploads it or Edwin does; InkHub uploads happen on the tablet under Edwin's account, so Edwin does (Assumptions). "A 1.0.0 release" is read as the GitHub release plus the InkHub upload (Assumptions).
- Observable: every step names a file, a page on the tablet or a web page a person can look at.
- Bounded: no tone changes, no saved tones, no posts (Scope, out of scope).
- Verifiable: [[TST-0006-Install-Published-Release-On-Device]] is written.
- Conflicts: no `REQ-*` or `ADR-*` exists here. Tensions with existing work are under "Impact". The one that changes the work is open question 2.

## Impact
Checked: FEAT-0001 to FEAT-0006, [[TASK-0004-Run-The-First-Build-On-A-Supernote]], TST-0001 to TST-0005, [[RISK-0001-A-Fill-May-Take-Too-Long]], [[RISK-0002-Device-Calls-Not-Yet-Run]], `README.md`, `ROADMAP.md`, `SECURITY.md`, `package.json`, `PluginConfig.json`, `index.js`, `.github/workflows/` and the notes that cite local paths. Tensions:
- **Every feature that ships is still `doing`, and no device check has a verdict.** Open question 2.
- **The README says the plugin is untested on a Supernote.** Its first section reads "It has been tested on a computer but not yet on a Supernote, so times and sizes below are estimates." That is no longer true: fills were timed on the tablet ([[RISK-0001-A-Fill-May-Take-Too-Long]], "Measured"). [[TASK-0040-README-And-Plugin-Description-For-1-0-0]] rewrites it. `ROADMAP.md` and the `package.json` description ("with an optional fade") are out of date too.
- **The build raises the version on its own.** A plain `npm run build:plugin` after 1.0.0 gives 1.0.1. Resolved by `PLUGIN_VERSION`, which already exists.
- **Four notes cite scratchpad files** that a public reader cannot open: [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]], [[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]], [[TASK-0030-Reach-Boundary-And-Core-On-The-Straight-And-Round-Fades]] and [[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]]. [[TASK-0004-Run-The-First-Build-On-A-Supernote]] gives a path under `/Users`. [[TASK-0041-Search-Tree-And-History-For-Private-Material]] rewords them.
- **Two code comments name Edwin** (`src/plan.ts`, the fill-time comment; `src/tone.ts`, "Edwin tunes these on the device"). His name is public as the author, so they are not private; [[TASK-0039-Nothing-Developer-Only-Reaches-A-User]] rewords them to "the author's Supernote" or leaves them, and says which.
- **`index.js` unregisters a button of builds up to 0.1.11.** It writes only to the log, and a new user never had that button. It is harmless and may stay; [[TASK-0039-Nothing-Developer-Only-Reaches-A-User]] decides.
- **A history rewrite would break cited commit ids**, such as `2053f8d` in [[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]. A rewrite is needed only if [[TASK-0041-Search-Tree-And-History-For-Private-Material]] finds something in an old commit; then the task updates those ids.
- **[[RISK-0002-Device-Calls-Not-Yet-Run]] stays open.** Polygons, wide pens and white have not been seen in the log. The release ships with it; it is a known risk, not a known fault.

## Risks
Risk scan, 2026-12-15. Triggers that apply:
- **Security and licence exposure** (a public repository): [[RISK-0003-Private-Material-In-A-Public-Repo]] (new). The licences are clear: the plugin is MIT; `sn-plugin-lib` 0.2.5, which the `.snplg` bundles, is MIT; `pako` 1.0.11 is MIT and Zlib; the project-os tooling in `tools/` is MIT by the same author.
- **A possible destructive step** (a history rewrite): only if [[TASK-0041-Search-Tree-And-History-For-Private-Material]] finds private material in an old commit. It is covered in [[RISK-0003-Private-Material-In-A-Public-Repo]]: backup bundle first, never after the first push.
- **A new artifact path**: the release asset on GitHub. It is a copy of `build/outputs/ToneFill.snplg`; no path in the repository changes.
- No new dependency, no new environment variable (`PLUGIN_VERSION` exists), no runtime increase.

## Links
- Plan: `docs/features/first-public-release/plan/PLAN.md`
- Release: [[REL-0001-v1.0.0]]
- Tasks: [[TASK-0039-Nothing-Developer-Only-Reaches-A-User]], [[TASK-0040-README-And-Plugin-Description-For-1-0-0]], [[TASK-0041-Search-Tree-And-History-For-Private-Material]], [[TASK-0042-Run-The-Tests-On-GitHub]], [[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]], [[TASK-0044-Upload-Tone-Fill-To-InkHub]]
- Tests: [[TST-0006-Install-Published-Release-On-Device]], [[TST-0001-Unit-Tests]]
- Files: `index.js`, `App.tsx`, `src/plan.ts`, `README.md`, `PluginConfig.json`, `package.json`, `ROADMAP.md`, `.github/workflows/validate-docs.yml`, `scripts/bump-version.js`
