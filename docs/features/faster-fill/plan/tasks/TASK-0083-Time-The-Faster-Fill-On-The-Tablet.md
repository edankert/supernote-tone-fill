---
type: "[[task]]"
id: TASK-0083
title: "Time the faster Fill on the tablet and correct the seconds on the screen"
status: doing
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-24
source: ["Edwin, 2026-12-23, asked whether Fill, and not only the preview, should be faster: \"yes, Fill itself should be faster too ... can we not read the page with kotlin as well?\""]
parent: "[[FEAT-0014-Fill-Is-Much-Faster]]"
effort: "S"
due: ""
depends: ["[[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]", "[[TASK-0081-Kotlin-Reads-The-Page-And-The-Old-Tone]]", "[[TASK-0082-The-Lasso-Check-Reads-Through-Kotlin]]"]
blocks: []
related: ["[[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]]", "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]", "[[FEAT-0013-Tone-Drawn-As-Pen-Strokes]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
tests: ["[[TST-0012-Faster-Fill-On-Device]]", "[[TST-0008-Undo-A-Fill-On-Device]]", "[[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]]"]
---

# Time the faster Fill on the tablet and correct the seconds on the screen

Edwin's fills on the new build show whether Fill is fast enough. The goal is about 15 s or less for a fill that took 35 s: Dots with Replace, about 2,000 new strokes, about 2,700 old ones and about 4,000 items on the page. That number is an estimate. The run also gives the figures for the seconds the screen shows before a fill, which are too high today.

## Definition of Done
- [x] A new version is built with `npm run build:plugin` and installed with `npm run install:device`, without the extra timing of the trial. Edwin is told its version. Evidence: 1.0.27 (versionCode 46), md5 `40f1730fd781f22723489430e2a35f55`.
- [ ] Edwin walks [[TST-0012-Faster-Fill-On-Device]]. The log is read right after each fill (`adb logcat -d -v time | rg TFTIME`), because the tablet keeps only the last minute or two.
- [~] At least three fills are timed: a small one, a large one without old tone, and a large one with Replace. Seven are timed (Notes); a large one without old tone on the current way of filling is not among them, the largest is 785 strokes. Each step's time, with the call and Kotlin apart, is in [[RISK-0001-A-Fill-May-Take-Too-Long]], "Measured", beside the times of build 1.0.10.
- [x] The goal is met. If it is not, the note says which step holds the time and whether the library call or the plugin takes it, and the question goes to Edwin. Evidence: not met, see Notes for the steps; Edwin was asked on 2026-12-24 whether it is fast enough, and has not answered yet.
- [x] `FILL_FIXED_SECONDS` and the seconds per mark for pen strokes (`MARK_SECONDS.stroke`) come from these fills. The figures for shapes stay. When a Replace costs at least 3 s more than a fill without old tone, the screen counts the two apart. For the timed fills, the screen's figure is at most a quarter off.
- [x] The parts of the progress bar (`STAGE_SHARES`) follow the measured times. Today reading and removing the old tone gets a twentieth of the bar and took about a quarter of the time.
- [x] The tablet is still held awake long enough for the slowest fall-back (`holdMs`, which uses the same figures). A test covers it.
- [ ] The README names no time that is no longer true.
- [x] What the run taught is drafted for supernote-plugins-common: REF-0013 (Kotlin calling the library's module, the thread, the identity) and REF-0015 (time per stroke). Evidence: REF-0013 has the Kotlin part already; the lines for REF-0015 are under "Draft for REF-0015" below, not yet copied there.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and [[TST-0001-Unit-Tests]] has the run.

## Notes
- **Handoff, 2026-12-24:** waiting for Edwin's walk on 1.0.27. The steps are in [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]], "The one walk"; steps 1, 2, 12 and 13 are this task's. Then compare each fill's time in the log with what the screen said. The log is being recorded over USB (background task b4ipaiebb). After the walk: write the evidence and the ledger entries, correct the README's line about Edge tone on a page-long line from step 11, and copy the draft to REF-0015. Set aside: opening the tone's layer and making a lasso when the screen opens, only to know whether there is old tone. Edwin's word for this work: "Okay", on correcting the time first and then one short list of the remaining tests. Open question to Edwin: is Replace fast enough now?
- **What the screen says now (2026-12-24):** 5 s, plus 4.3 ms a stroke, plus 8 s when the fill replaces old tone. With Replace on a layer that is there already it gives both times: "1119 lines, about 10 seconds, or 18 seconds when it replaces old tone". With Keep, or on a new layer, it gives the first only. The plugin cannot know before the fill whether there is old tone: that needs the tone's layer opened and a lasso, about 2 s on a tap that is not yet a fill.
- **The fills it was fitted to**, all made in Kotlin with the old tone looked at first. Each is within a quarter, and a test in `__tests__/plan.test.ts` checks that:

| New strokes | Old removed, nearby put back | Took | The screen now says | It said before |
| --- | --- | --- | --- | --- |
| 785 | 0, 0 | 8.8 s | 8 s | 19 s |
| 857 | 590, 733 | 16.1 s | 17 s | 20 s |
| 1,119 | 1,597, 18 | 16.0 s | 18 s | 23 s |
| 1,330 | 2,723, 18 | 19.6 s | 19 s | 25 s |
| 1,371 | 1,371, 1,310 | 23.8 s | 19 s | 25 s |
| 1,489 | 1,371, 1,310 | 23.1 s | 19 s | 27 s |
| 2,190 | 1,680, 18 | 20.3 s | 22 s | 34 s |

- **Where the time goes** (1,330 strokes over 2,723 old ones, 19.6 s): opening the layer 1.4 s, selecting the old tone 0.9 s, reading the selection 3.7 s, reading its points 2.8 s, comparing 0.7 s, making the strokes 2.6 s, writing the sticker 3.0 s, deleting 0.4 s, placing 2.6 s, saving 0.9 s.
- **The goal of 15 s for about 2,000 strokes with Replace is not met:** 2,190 strokes took 20.3 s. Reading the points in Kotlin ([[TASK-0081-Kotlin-Reads-The-Page-And-The-Old-Tone]]) would save about 2 s. Most of the rest is in the Supernote's own calls: selecting, reading the selection, reading the points, the sticker (2.9 of its 3.0 s) and placing. Of the 2.6 s of making, the library's calls take 0.6 s; the rest is our Kotlin and the passing of data. Edwin is asked whether that is good enough.
- Not corrected yet: the README's line about Edge tone on a line that spans most of the page ("about half a minute"). It waits for step 2 of [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]], which times it.
- `FILL_FIXED_SECONDS` is 11 and comes from shapes on a page of 5,931 items. The screen said about 39 s for a fill that took 29.1 s ([[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]], Handoff).
- A fill without Replace does not read the page at all, so its fixed part is only saving, the layer and placing the sticker.
- [[TST-0008-Undo-A-Fill-On-Device]] and [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]] can be walked in the same sitting. Both are still open, and this feature touches what they check.

## Draft for REF-0015
For "How long each takes", from Tone Fill 1.0.23 to 1.0.26 on the tablet, 2026-12-23 and 2026-12-24, fills of 785 to 1,330 pen strokes of 2 to 4 points on average:

| Step | Time |
| --- | --- |
| Making a pen stroke, called from Kotlin | 1.9 to 2.2 ms a stroke (the library's own calls about 0.5 ms) |
| `convertElement2Sticker`, called from Kotlin | 2.0 to 2.4 ms a stroke |
| `getLassoElements` | 1.3 ms a stroke held |
| Reading the points of a stroke, 25 at once from JavaScript | 1.0 to 1.1 ms a stroke |
| `deleteLassoElements`, 1,300 to 2,700 strokes | 0.4 s |
| Placing the sticker, from `insertSticker` to the closed selection, with the plugin's own waits | 2.3 to 2.8 s |
