---
type: "[[task]]"
id: TASK-0106
title: "Tapping back to a choice while it is still being worked out shows that choice's own area"
status: doing
phase:
owner: unassigned
created: 2026-12-28
updated: 2026-12-28
source: ["Independent review of FEAT-0010, round 1, 2026-12-28"]
parent: "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Tapping back to a choice while it is still being worked out shows that choice's own area

Tap one choice, then another, then the first again, all while the plugin is still working out the first. The answer for the first choice is then kept, but the screen does not take it as the current one, because the second was started later. The review of [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]] found this by reading the code (`bringUpToDateLater` in `src/plan.ts`). What the user would see of it is checked first, with a test.

## Definition of Done
- [x] A test taps A, B and A again while A is being worked out, for the closed area and for the band, and says what is current afterwards. Done: "makes an answer the latest when the user taps away and back while it is worked out", for both.
- [x] When an answer arrives for the settings on the screen, it is the current one, whatever was started in between. The test fails on the old code. Done: both cases failed on the old `src/plan.ts`.
- [x] The words in [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]] and [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]] allow for a choice already tried, which logs "kept" and no new "area native" line.
- [x] The build stops when it finds no `ReactPackage` of the plugin, or cannot copy `app.npk`; before, it went on, and a package of an earlier build could be used. Done: `copy_apk_and_update_config` gives exit 1 without an APK and when the copy fails.
- [x] The shared cases of the band need its second sweep. Done: with one sweep the Kotlin test fails, where it passed before. The two cases came from 80 random ones, of which 12 needed it.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and [[TST-0001-Unit-Tests]] has the run. Done on 2026-12-28: 1093 tests in 22 suites and 46 Kotlin tests, 0 failed.

## Notes
- **What the user could see:** mostly nothing, because the next step makes the area or band current again. Edge tone keeps four sets of lines but two bands. So the lines of a choice can still be kept while its band is found again. That next step is then skipped, and by the code the screen would say "Working out the tone…" and leave Fill off until another tap. It was not seen on the tablet.
