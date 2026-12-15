---
type: "[[test]]"
id: TST-0006
title: "Published release installs and fills an outline on a Supernote"
status: active
owner: user:edwin
created: 2026-12-15
updated: 2026-12-15
source: ["Edwin, 2026-12-15: \"let's create a 1.0.0 release and publish it on inkhub, please check the perspectiveguide plugin on how to release these plugins.\""]
scope: feature
level: acceptance
entrypoint: "GitHub release page, then Settings → Apps → Plugins"
command: ""
last_verified: "2026-12-15"
covers: ["[[FEAT-0007-First-Public-Release]]"]
issues: []
tasks: ["[[TASK-0039-Nothing-Developer-Only-Reaches-A-User]]", "[[TASK-0040-README-And-Plugin-Description-For-1-0-0]]", "[[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]", "[[TASK-0044-Upload-Tone-Fill-To-InkHub]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]"]
area: "Release"
after: ["[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0003-Line-Styles-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]", "[[TST-0005-Shadows-And-The-Light-On-Device]]"]
---

# Published release installs and fills an outline on a Supernote

## Purpose
Shows that a Supernote owner can install Tone Fill 1.0.0 from the public release and fill an outline, that the plugin list describes it properly, and that nothing developer-only reaches them.

> **Status is evidence, not intent.** Who writes a test's status, and what a `command:` changes, is stated once in `tools/instructions/STATUSES.md` `[[test]]`; `python3 tools/scripts/run-tests.py --filter TST-####` reproduces an executable test's run locally without writing anything.

## Setup
Release v1.0.0 is published on GitHub. The Supernote is connected to the Mac by USB. Remove the earlier Tone Fill from Settings → Apps → Plugins first, so the install starts clean. Open a note and draw a closed outline and, beside it, one bent open line.

## Steps
1. On the Mac, open the release page and download `ToneFill.snplg`. Compare its md5 with the build's, in [[REL-0001-v1.0.0]].
2. Copy the file to `MyStyle` on the Supernote (`adb push`, or `npm run install:device` with the downloaded file in `build/outputs/`).
3. On the Supernote, open Settings → Apps → Plugins → Select Plugin Package and install Tone Fill.
4. Open its entry in the plugin list.
5. In the note, lasso the closed outline and open the lasso menu's "⋯" list.
6. Tap "Shape tone", keep the settings, tap "Fill".
7. Lasso the bent line and tap "Edge tone", keep the settings, tap "Fill".
8. Open the repository's front page on GitHub.

## Expect
- The release page has `ToneFill.snplg` attached, and the downloaded file's md5 equals the build's.
- The plugin list shows "Tone Fill", version 1.0.0, author "Edwin Dankert", and the whole description, which names "Shape tone" and "Edge tone".
- The lasso menu shows "Shape tone" and "Edge tone", each with its own picture, and no other item of this plugin.
- Shape tone: the screen says what it found, the fill draws tone inside the outline on a layer called "Tone", and the screen closes by itself.
- Edge tone: the screen says what it found, the fill draws tone beside the line, and the screen closes by itself.
- No screen shows a code id, a log line or a time in ms.
- The repository is public, shows the MIT licence, and its README points to InkHub and the release for installing.

## Not this check
- Whether every setting draws the right tone: [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]], [[TST-0004-Edge-Tone-On-Device]] and [[TST-0005-Shadows-And-The-Light-On-Device]].
- The InkHub listing itself: it appears after Supernote's review and is checked in [[TASK-0044-Upload-Tone-Fill-To-InkHub]].

## Evidence
- 2026-12-15, steps 1, 2 and 8, by the coordinator: the release page has `ToneFill.snplg` attached; the file downloaded from it has md5 `2030abf883b56a2b376bab6102a541b7`, the same as the build in [[REL-0001-v1.0.0]]. That downloaded file was pushed to `MyStyle` and has the same md5 there. The repository is public, GitHub reports the MIT licence, and the README's Install section points to InkHub and the releases page. Steps 3 to 7 wait for Edwin on the tablet.
- 2026-12-15 22:50, step 4, Edwin ("Done"): the tablet's plugin page logged Tone Fill version 1.0.0, versionCode 19, author "Edwin Dankert", the whole description naming Shape tone and Edge tone, and package md5 `2030abf883b56a2b376bab6102a541b7`, the release's md5. Steps 5 to 7 were asked again because the log showed no fill after 22:19; that reading was wrong, because the tablet's main log holds only about a minute (each fill writes the page's outlines into it), so it could not show an earlier fill.
- 2026-12-15 22:52, steps 5 to 7, Edwin ("done"), on the installed 1.0.0 whose md5 is the release's: a screenshot at 22:50:44 shows the empty circle and the plain straight line; one at 22:52:26 shows the circle filled with Lines by Shape tone and Edge tone beside the straight line, with the plugin screen closed in both. The log line for the Edge tone fill: `fill: 53 of 53 marks on "Tone", 0 old marks removed, make 779 ms, insert 4859 ms, total 10228 ms, asleep 0 ms`. The Shape tone fill's lines had already left the log. Edwin reported nothing amiss on any screen. Result: passing.
- 2026-12-15, the verdict: recorded as one `pass` entry for TST-0006, method `manual`, by Edwin, in `docs/releases/ledgers/WORKING-supernote.json` (the open ledger, platform supernote). The note rests at `active`, as `tools/instructions/STATUSES.md` `[[test]]` asks for an acceptance check; the verdict lives in the ledger, not in `status:`.
