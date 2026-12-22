---
type: "[[task]]"
id: TASK-0075
title: "A line that was partly erased counts as part of the outline"
status: done
phase: 
owner: unassigned
created: 2026-12-22
updated: 2026-12-22
source: ["Edwin, 2026-12-22: \"It tells me the outline I selected has gaps but it hasn't got gaps, did you somehow implemented the 4px rule or something? The > 4px rule should only apply to comic panels ...\""]
parent: "[[FEAT-0008-Tone-Fill-1-0-1]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[FEAT-0013-Tone-Drawn-As-Pen-Strokes]]", "[[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]]"]
tests: ["[[TST-0002-Tone-Fill-On-Device]]"]
---
# A line that was partly erased counts as part of the outline

Shape tone said "the outline has a gap" about a closed rectangle, because two of its four edges were lines Edwin had partly erased. Tone Fill left those lines out without a word. After this task a partly erased line counts as it looks on the page, and the screen says so when a selected line cannot be read.

## Cause
- The Supernote gives a partly erased pen stroke back with no points. All it has is `contoursSrc`, the outline of its ink (supernote-plugins-common REF-0016, "Strokes the user partly erased").
- `elementStroke` in `src/supernote.ts` returned nothing for a stroke with fewer than two points, and nobody was told. This is so since the first version (commit 6a172e1, 2026-12-12). FEAT-0013 did not change it.
- There is no rule about 4 px in how Tone Fill reads an outline. That rule belongs to the Comic Panels plugin.

Evidence, from the tablet's log and the open note (`EventProbe-20261222-141125-cut.note`, page 6), both read on 2026-12-22:

| Time | Lassoed | Read | Left out |
|---|---|---|---|
| 16:56:48 | 4 elements | left and bottom edge (4 points) | stroke 124, the right edge, and stroke 126, the top edge: no points, one contour each |
| 16:59:36 | 5 elements | left, bottom and the redrawn right edge, and a speck of 3 points (9 points) | stroke 126, the top edge |

## Definition of Done
- [x] A pen stroke without points is read from the outline of its ink: its middle line at the pen's width. The calculation is `estimate` in the shared file `src/erased.ts`.
- [x] A closed loop with a part rubbed off, whose ink has a hole in it, is read as a loop and not as a line through its middle.
- [x] A selected line that still cannot be read is counted, and the screen says how many were left out. The log says of each one why.
- [x] Unit tests with the real outlines of strokes 124 and 126: Edwin's rectangle closes in both states of the table.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [x] On the tablet: the same rectangle gives "Found 1 closed area" ([[TST-0002-Tone-Fill-On-Device]], step 58).

## Outcome
- `inkStrokes` in `src/outline.ts` turns the outline of a stroke's ink into outline lines. Ink in one ring becomes its middle line. Ink with a hole, or a middle line that does not fit the ink, is read from its edges instead, each moved in by half the pen's width.
- `elementLines` in `src/supernote.ts` replaces `elementStroke`. It gives the lines of one element, or the reason there are none. The log names each line left out, and ends its "outline lines" line with how many were partly erased, how many were left out and how long the reading took.
- The screen shows "1 selected line could not be read, so it does not count as part of the outline. Draw it again." under its first line (`unreadSentence` in `src/plan.ts`).
- Checked on the Mac against all 513 partly erased strokes of the test note, by a script that is not kept. 512 gave a middle line and one, with a hole, was read from its edges. The line's own width missed a corner of the ink by 3.6 px at most, at an end that was cut flat. One stroke took about 5 ms on the Mac; the time on the tablet is not measured yet.

## Handoff
- 2026-12-22 17:26:52, build 1.0.8 on the tablet: Edwin lassoed the rectangle again. The log says "5 outline lines, 166 points, on layers 0; 1 partly erased, 0 left out, read in 77 ms", an area of 126,170 cells was found, and the fill was drawn in it. The rest of step 58 of [[TST-0002-Tone-Fill-On-Device]], the rubbed corners and the missing piece, is not walked yet.
- 2026-12-22 17:10: built 1.0.8 (versionCode 27) with [[TASK-0075-Partly-Erased-Lines-Count-As-Part-Of-The-Outline]], `COMPARE_NATIVE_WITH_JS` still on. `ToneFill.snplg` is 947,220 bytes, md5 031d153526b04e303b15cba7052eb22f; the same md5 is in /sdcard/MyStyle/ToneFill.snplg. Next: Edwin installs it and walks step 58 of [[TST-0002-Tone-Fill-On-Device]], or lassoes the rectangle that failed. The log line "outline lines" then shows how many lines were partly erased, how many were left out and how long the reading took.

## Notes
- The shared files are copied byte for byte and never edited here (supernote-plugins-common REF-0017): `src/erased.ts`, `src/note-file.ts` (it gives `erased.ts` its types), their two tests and `testing/noteBytes.ts`. They were not committed yet in supernote-plugins-common when they were copied (2026-12-22), so compare them again with `cmp` before a release.
- Edge tone reads the lasso the same way, so it gains the same.
- Tone of Tone Fill that was partly erased: it is not known whether the pieces keep their tag ([[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]], step 8). If they lose it, a lasso round old tone now reads those pieces as lines of the drawing, where before they were left out.
- Risk scan: no trigger applies. No new dependency, setting, permission or path. Impact analysis: the project has no `REQ-*` or `ADR-*` notes.
