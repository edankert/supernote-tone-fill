---
type: "[[task]]"
id: TASK-0039
title: "Check that nothing developer-only reaches a user of 1.0.0"
status: backlog
phase:
owner: user:edwin
created: 2026-12-15
updated: 2026-12-15
source: ["Edwin, 2026-12-15: \"let's create a 1.0.0 release and publish it on inkhub, please check the perspectiveguide plugin on how to release these plugins.\""]
parent: "[[FEAT-0007-First-Public-Release]]"
effort: "S"
due: ""
depends: []
blocks: ["[[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]"]
related: ["[[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0006-Install-Published-Release-On-Device]]"]
---

# Check that nothing developer-only reaches a user of 1.0.0

A Supernote owner who installs 1.0.0 should see the two lasso items and their screens, and nothing built only for testing on Edwin's tablet. Unlike Perspective Guides, this plugin has no probe or inspect screen; this task checks that and fixes what it finds. Lines written to the device log are fine: a user never sees them.

## Definition of Done
- [ ] The lasso menu gets exactly two items from `index.js`: "Shape tone" and "Edge tone". No toolbar button is registered. Checked by reading `index.js` and `src/buttons.ts`.
- [ ] Every text a screen can show (in `App.tsx` and `src/plan.ts`) was read, and none shows a code id, a load time, a time in ms, a log tag such as "TFTIME", a build number or a test-only message. What was found and what was changed is listed in this note. The estimate "about 40 seconds" and the sleep message are user texts and stay.
- [ ] The unregister call for the old "Repeat tone" button (id 101) in `index.js` is kept or removed, and this note says which and why. It writes only to the log.
- [ ] The comments that name Edwin (`src/plan.ts`, the comment on the fill time; `src/tone.ts`, "Edwin tunes these on the device") say "the author's Supernote" or similar, or this note records why they stay.
- [ ] No code, comment or screen text names another plugin: `rg -n -i "palette|canvas|perspective" App.tsx index.js src __tests__` finds nothing that does. The Supernote feature for straight lines is called "Smart Straight Line" or "straight lines" wherever it is named (CLAUDE.md, "Project-specific notes").
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` pass.

## Steps
- [ ] Read `index.js`, `src/buttons.ts` and the screen modes in `App.tsx`.
- [ ] List every string a screen can show (search `src/plan.ts` for the message functions and `App.tsx` for `<Text>`), and look for developer read-outs.
- [ ] Make the changes, run the checks.

## Acceptance checks reopened
- None if only comments change. If a screen text changes, [[TST-0002-Tone-Fill-On-Device]] at the screen that shows it.

## Notes
- Assumption: log lines (`logLine`, the "TFTIME" lines) stay; they are how device runs are read, and a user cannot see them.
