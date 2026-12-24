---
type: "[[task]]"
id: TASK-0083
title: "Time the faster Fill on the tablet and correct the seconds on the screen"
status: done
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
- [x] Edwin walks [[TST-0012-Faster-Fill-On-Device]]. Evidence: 2026-12-24 on 1.0.27, verdict partial in the ledger, because step 6 ran with fewer lines than it asks for. The log is read right after each fill (`adb logcat -d -v time | rg TFTIME`), because the tablet keeps only the last minute or two.
- [x] At least three fills are timed: a small one, a large one without old tone, and a large one with Replace. Evidence: seven in Notes, and on 1.0.27 a small one (182 strokes, 5.7 s) and a large one without old tone (2,787 strokes, 17.1 and 18.9 s). Each step's time, with the call and Kotlin apart, is in [[RISK-0001-A-Fill-May-Take-Too-Long]], "Measured", beside the times of build 1.0.10.
- [x] The goal is met. If it is not, the note says which step holds the time and whether the library call or the plugin takes it, and the question goes to Edwin. Evidence: not met, see Notes for the steps; Edwin on 2026-12-24: "Replace is fast enough".
- [x] `FILL_FIXED_SECONDS` and the seconds per mark for pen strokes (`MARK_SECONDS.stroke`) come from these fills. The figures for shapes stay. When a Replace costs at least 3 s more than a fill without old tone, the screen counts the two apart. For the timed fills, the screen's figure is at most a quarter off.
- [x] The parts of the progress bar (`STAGE_SHARES`) follow the measured times. Today reading and removing the old tone gets a twentieth of the bar and took about a quarter of the time.
- [x] The tablet is still held awake long enough for the slowest fall-back (`holdMs`, which uses the same figures). A test covers it.
- [x] The README names no time that is no longer true. Evidence: the line about Edge tone on a page-long line now says 2 to 4 seconds (the band took 1.7 to 2.5 s, a tap to its result up to 4.3 s).
- [x] What the run taught is drafted for supernote-plugins-common: REF-0013 (Kotlin calling the library's module, the thread, the identity) and REF-0015 (time per stroke). Evidence: REF-0013 has the Kotlin part already; the lines for REF-0015 are under "Draft for REF-0015" below, copied there on 2026-12-24.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and [[TST-0001-Unit-Tests]] has the run.

## Notes
- **After the walk on 1.0.27, 2026-12-24.** The time shown fits large fills: 2,787 strokes took 17.1 and 18.9 s where the screen says 17 s, and 958 took 9.8 s where it says 9 s. Fills of 18 and 41 strokes took 8.3 and 8.2 s where the screen says 5 s, because the plugin read the whole page for nothing ([[TASK-0099-A-New-Shape-Fills-Without-Reading-The-Page]]). A small Replace takes less than the screen says: 1,006 dots over 182 lines took 9.2 s against 17 s, because there was little to remove. A Replace with a handwritten word in the way took 25.6 s against 19 s.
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
