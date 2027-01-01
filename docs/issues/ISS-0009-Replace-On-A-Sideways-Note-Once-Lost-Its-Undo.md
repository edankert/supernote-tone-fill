---
type: "[[issue]]"
id: ISS-0009
title: "A Replace on a sideways note could not be undone, and took 18 seconds"
status: triage
phase:
owner: agent:claude
created: 2026-12-30
updated: 2026-12-30
source: ["The device log of the owner's trial of build 1.1.2 on the Manta, 2026-12-30, 13:21:53"]
reported_by: "agent"
question: ""
severity: low
component: "src/supernote.ts (deleteOld)"
related: ["[[TASK-0121-Tone-Lands-Right-However-Note-And-Tablet-Are-Held]]", "[[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]", "[[TASK-0089-Replace-Looks-At-The-Old-Tone-First]]"]
tests: []
---

# A Replace on a sideways note could not be undone, and took 18 seconds

## Problem
One Replace on a sideways note put the right tone on the page, but undo could not take it back, and it took 18 s. Another Replace on a page of the same size, three minutes later, took 7.6 s and could be undone. It was not reported; it was found in the log.

## Repro
Not known. It happened once, on a page of 2560 × 1920, with 577 marks of tone on the page, 159 of them to be replaced.

## Expected
The old tone goes with the lasso, and undo brings it back.

## Actual
Tone Fill selects the old tone, makes the new marks, and asks for the selection's box again before it deletes anything. The box had changed by more than 1 pixel, so nothing was deleted with the lasso. The old tone then went by way of the note's file, and that way empties the undo list. This is what the safeguard is for: it never deletes a selection it has not judged.

## Evidence
- `fill: 424 of 424 marks on "Tone", drawn as 424 pen strokes (848 points), 159 old marks removed, … total 18135 ms, … undo refused (old tone: the selection changed)`
- The line that gives both boxes is lost. The Supernote keeps 2 MB of this log, and one reading of the page fills a large part of it.
- Not known either: how the tablet was held, and whether it was turned during the fill.
- 2026-12-30, 14:27 to 14:31, build 1.2.0, with the log recorded on the Mac: four Replaces on a page of 2560 × 1920, two with the tablet held each way. All four kept their undo, in 10 to 21 s. The lasso held no neighbouring tone in any of them.

## Next Actions
- [ ] Record the log on the Mac while a Replace runs on a sideways note with neighbouring tone in reach of the lasso, which the four of 14:27 did not have: `adb logcat -s ReactNativeJS` into a file. The line "the selection changed before the delete" then gives both boxes.
