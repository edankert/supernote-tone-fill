---
type: "[[task]]"
id: TASK-0074
title: "Build it, and time and look at pen-stroke tone on the tablet"
status: done
phase:
owner: unassigned
created: 2026-12-22
updated: 2026-12-28
source: ["Edwin, 2026-12-22: \"Implement FEAT-0013 fully.\""]
parent: "[[FEAT-0013-Tone-Drawn-As-Pen-Strokes]]"
effort: "S"
due: ""
depends: ["[[TASK-0073-Every-Mark-Is-Drawn-As-A-Pen-Stroke]]"]
blocks: []
related: ["[[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
tests: ["[[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]]"]
---

# Build it, and time and look at pen-stroke tone on the tablet

The README describes the new tone, the build goes to the tablet, and Edwin walks [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]]. The run gives the real seconds per mark and shows whether dots and bends look right.

## Definition of Done
- [x] The README says how tone is drawn now, what Replace removes, and that the Supernote's lasso takes a tone mark only when the whole mark is inside it.
- [x] A new version is built with `npm run build:plugin` and copied to `MyStyle` with `npm run install:device`; Edwin is told its version.
- [~] Edwin walks [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]]. The log is read over USB right after each fill, because the tablet keeps only the last minute or two: `adb logcat -d -v time | rg TFTIME`. Walked on 1.0.27, steps 1 to 5 and 7 to 9, with the log recorded. The comparison with tone from 1.0.6 or earlier (steps 2 and 6) was accepted as untested: Edwin on 2026-12-28, "just accept".
- [x] The measured times per mark replace the ones from the test, in `src/plan.ts` and in [[RISK-0001-A-Fill-May-Take-Too-Long]].
- [x] The first three open questions of [[FEAT-0013-Tone-Drawn-As-Pen-Strokes]] are answered from the run. If dots or bends look wrong, that kind goes back to its old way. Evidence: [[FEAT-0013-Tone-Drawn-As-Pen-Strokes]], "Open questions", answers dated 2026-12-28 for 1 and 3 and of 2026-12-22 for 2.
- [x] What the run taught is drafted for supernote-plugins-common REF-0015, "Not known". Evidence: the times are in [[TASK-0083-Time-The-Faster-Fill-On-The-Tablet]], "Draft for REF-0015", copied there on 2026-12-24. The line for "Not known" is below.

## Notes
- The checks that wait for 1.0.6 (TST-0008, TST-0009, TST-0010) can be walked on this build in the same sitting.
- 2026-12-22 15:59: built 1.0.7 (versionCode 26) with [[TASK-0072-Replace-Finds-Tone-Drawn-As-Pen-Strokes]] and [[TASK-0073-Every-Mark-Is-Drawn-As-A-Pen-Stroke]], `COMPARE_NATIVE_WITH_JS` still on. `ToneFill.snplg` is 944,159 bytes, md5 6b19298ba86461f27ea9577d533f7157; the same md5 is in /sdcard/MyStyle/ToneFill.snplg.
- 2026-12-22 17:10: built 1.0.8 (versionCode 27) with [[TASK-0075-Partly-Erased-Lines-Count-As-Part-Of-The-Outline]], `COMPARE_NATIVE_WITH_JS` still on. `ToneFill.snplg` is 947,220 bytes, md5 031d153526b04e303b15cba7052eb22f; the same md5 is in /sdcard/MyStyle/ToneFill.snplg. The run of [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]] is done on this build.
- 2026-12-22 17:45: built 1.0.9 (versionCode 28) with [[TASK-0076-The-Sample-Answers-Fast-With-Lines-Along-The-Outline]] and the measured times per mark, `COMPARE_NATIVE_WITH_JS` still on. `ToneFill.snplg` is 947,407 bytes, md5 92dae0b2e0aa5559d34fc58015e9f5a3; the same md5 is in /sdcard/MyStyle/ToneFill.snplg. The rest of the run of [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]] is done on this build.
- **The first fill with pen strokes on the tablet, 2026-12-22 17:28:57, build 1.0.8:** 1,707 strokes (3,763 points) in 19.8 s, on a new layer with no old tone. Making them took 10,960 ms (6.4 ms each), writing the sticker 4,934 ms (2.9 ms each), placing it 2,077 ms, and the log says "undo works". Shapes took 67.6 to 72.7 ms a line only to be put on the page ([[RISK-0001-A-Fill-May-Take-Too-Long]]). `MARK_SECONDS` now says 6.4 ms to make and 4.1 ms to write, which counts the placing. `FILL_FIXED_SECONDS` stays 11 until a Replace is timed, so the screen says about 29 s for this fill, 9 s too long; before it would have said 71 s.
- What the log says for the times: "made 740 pen strokes (1480 points) in … ms, … ms per element", "wrote … to the sticker in … ms, … ms per element" and "placed … marks in … ms". A line "the device refused pen strokes (…); trying shapes" means the fill was drawn the old way.

## Handoff
- 2026-12-22, 17:45: Edwin made the first fill with pen strokes on 1.0.8 (times under Notes) and found the sample slow; that is [[TASK-0076-The-Sample-Answers-Fast-With-Lines-Along-The-Outline]], built as 1.0.9. The rest of [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]] is not walked yet. Next: Edwin walks it on 1.0.10 ([[TASK-0078-Kotlin-Draws-The-Tone-In-Both-Pictures]]), with the log read right after each fill. A Replace is timed for `FILL_FIXED_SECONDS`. After that come the change note, the independent review and the close-out of [[FEAT-0013-Tone-Drawn-As-Pen-Strokes]].
- **Done:** commits dbfb998 (Replace), 232ff18 (Fill), 38b8f6a (build 1.0.7 and README), d95f121 (partly erased lines, TASK-0075) and 4866322 (build 1.0.8), pushed, CI green. `npm test`: 822 passed in 13 suites.
- **Blocked on:** the tablet run, which only Edwin can do. The three open boxes above all need it.
- **Edwin's words:** 2026-12-22: "Implement FEAT-0013 fully." Later that day, about 1.0.7: "It tells me the outline I selected has gaps but it hasn't got gaps, did you somehow implemented the 4px rule or something? The > 4px rule should only apply to comic panels ..." About how the tone of the first fill looks, above all where the lines turn at the corners, he chose "It looks right" (card on [[FEAT-0013-Tone-Drawn-As-Pen-Strokes]], 2026-12-22).
- **Set aside, with the reason:**
  - Keeping dots and the background as they were: they are straight lines in the code, not polygons, so they take the same route. Dots go back only if they look wrong in step 3.
  - Rounding the points to the nearest pixel: the Supernote cuts both kinds to whole pixels already, so rounding would move the tone from where it lies today.
  - Placing old tone by the box in `recognizeResult`, which needs no device call: the Supernote does not correct that box when a stroke moves, so Replace could take the wrong marks.
  - Asking the size of a new stroke's lists before filling them: a new list is always empty, and it would cost three more device calls a mark.
  - Removing the pieces the eraser left by their outline: whether they keep the tag is not known. Step 8 shows what happens to them. Since 1.0.8 a piece that lost its tag also counts as a line of the drawing when it is lassoed, so look at that in step 8 too.
  - Reading a partly erased line's own points from the note file: the outline of its ink is enough to close an area, and reading the file takes seconds on a big note.
- 2026-12-23, 06:25, build 1.0.9, Edwin's own fill, read from the tablet's log afterwards: 616 pen strokes (2,848 points) on a new layer "Tone" in 11,539 ms. Making the strokes took 5,269 ms and putting them on the page 4,224 ms. No old tone was removed, so Replace is still not timed. The log says "undo works".
- 2026-12-23, build 1.0.10, two more fills by Edwin. 07:44:25, with Replace: 1,119 strokes (4,786 points) in 17,143 ms, and 616 old strokes were taken away with the lasso; the making took 6,511 ms. 07:45:51: 2,713 strokes (5,790 points) in 29,083 ms, nothing to replace; the making took 14,308 ms. Both say "undo works". 07:47:57, Dots with Replace on the rectangle: 2,005 strokes in 35,030 ms, with 2,713 old strokes taken away. Reading the page took 5,647 ms, reading the old strokes 3,830 ms, the making 10,612 ms and selecting the old tone about 4,100 ms. A screenshot of the page at 07:48 shows round dots and no old lines left between them. The first two fills are the big curved outline and the rectangle. The screen's estimate is too high: with `FILL_FIXED_SECONDS` 11 it gives about 23 and 39 seconds for them, and about 17 for the fill of 616 that took 11.5.

## Draft for REF-0015, "Not known"
- After rubbing through tone, the lasso held 1,156 pen strokes, all with their tag and points, and all were removed (supernote-tone-fill, 1.0.27). Whether a piece without points can stay is still not known.

## Close-out, 2026-12-28
Closed with the comparison with old tone accepted as untested.
