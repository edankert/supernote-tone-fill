---
type: "[[task]]"
id: TASK-0054
title: "The screen uses the native answer, or falls back to the JavaScript and says why"
status: backlog
phase:
owner: unassigned
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"we have done the probe in the persepective project write up the implementation feature instead\""]
parent: "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"
effort: "M"
due: ""
depends: ["[[TASK-0052-The-Closed-Area-Search-In-Kotlin]]", "[[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]"]
blocks: ["[[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]]"]
related: ["[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[TASK-0028-A-Tap-Answers-At-Once]]", "[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]"]
---

# The screen uses the native answer, or falls back to the JavaScript and says why

With this task the Edge tone and Shape tone screens ask the Kotlin module for the band and the closed area, and keep answering taps while it works. When the module is missing or fails, they work it out in JavaScript as today, and the device log says which way ran. The area can go first, once [[TASK-0052-The-Closed-Area-Search-In-Kotlin]] is done; the band follows [[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]].

## Definition of Done
- [ ] A wrapper in `src/supernote.ts` reads the module from `NativeModules`, checks its version, and calls it. It checks the answer before trusting it: the grid's size and origin must be those the JavaScript would use for the same strokes. On a missing module, a rejected call, or an answer that fails the check, it logs "TFTIME screen: native unavailable: <reason>" and the JavaScript runs as today.
- [ ] The native path logs "TFTIME screen: area native N ms (in Kotlin K ms)" and "TFTIME screen: band native N ms (in Kotlin K ms)", and the same for "band's share". N runs from the call to the unpacked answer; K is the module's own time.
- [ ] **Pieces that finish later.** The area, band and band's share pieces of the screen's work (`workOut` in `src/plan.ts`, run by `runInTurns` from `App.tsx`) may now answer through a promise. The next piece waits for the answer, but taps do not: the screen redraws and answers a tap while the module works. When the settings change meanwhile, the old answer is kept under its own settings and not shown, and the new settings start their own work. The "tap to result" line of [[TASK-0028-A-Tap-Answers-At-Once]] still measures from the first tap to the screen showing its result.
- [ ] Fill and the cost line use only an answer that belongs to the settings on the screen (`fillStateOf`), as today.
- [ ] **jest tests through a fake module,** as Perspective Guides' `__tests__/native-decode.test.ts` does: the module's answer is used and the JavaScript search does not run; a missing, rejecting, old-version or mismatched module falls back and logs "native unavailable"; an answer that arrives after a change of settings is not shown; a dropped band id makes the band be worked out again.
- [ ] Breaking the fallback once (for example skipping it on a rejected call) makes a jest test fail; tried once and restored, written in Notes.
- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint` and `npm run build:plugin` pass. Edwin is told the new version.

## Notes
- Every device call lives in `src/supernote.ts`, and `NativeModules` counts as one. `src/plan.ts` and `src/tone.ts` stay pure, so the async piece receives the wrapper as a function, and tests give it the fake.
- [[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]] (FEAT-0008's fix (4)) lands before this task. A kept native band holds the module's id; going back to it asks only for "band's share", or works the band out again if the module dropped the id.
- FEAT-0008's fix (1), the slices, is not built (decided 2026-12-18). On the fallback path a tap therefore waits for the JavaScript band, as in 1.0.0.
