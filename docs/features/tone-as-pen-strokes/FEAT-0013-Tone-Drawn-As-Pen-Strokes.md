---
type: "[[feature]]"
id: FEAT-0013
title: "Tone is drawn as pen strokes, so a fill takes about half the time"
status: done
phase:
owner: user:edwin
created: 2026-12-22
updated: 2026-12-28
source: ["Edwin, 2026-12-22, in supernote-event-probe: \"Update the common plugin info and create the separate notes in each of the projects.\"", "The pen stroke test of supernote-event-probe, Event Probe 0.0.33 on an A5 X2, 2026-12-22 (its number is under Findings)", "Edwin, 2026-12-22: \"Implement FEAT-0013 fully.\""]
goal: "After Fill, the tone is on the page in about half the time it takes today, and it looks the same."
requirements: []
tasks: ["[[TASK-0072-Replace-Finds-Tone-Drawn-As-Pen-Strokes]]", "[[TASK-0073-Every-Mark-Is-Drawn-As-A-Pen-Stroke]]", "[[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]]", "[[TASK-0102-A-Test-For-A-Fill-Refused-Halfway]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: "model:claude-opus-5-6 (round 1: two reviewers; round 2: one)"
review_date: "2026-12-28"
review_verdict: "approved"
review_round: 2
related: ["[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]", "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]", "[[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]]"]
---

# Tone is drawn as pen strokes, so a fill takes about half the time

Before this feature every mark of a tone was a straight line or a polygon, and the Supernote took about 65 ms to write each one. Now the marks are pen strokes, which it writes in about 20 ms. Filed on 2026-12-22, and started the same day when Edwin asked for it to be implemented fully.

## Scope
In scope:
- **Replace finds both kinds of tone** ([[TASK-0072-Replace-Finds-Tone-Drawn-As-Pen-Strokes]]): the straight lines and polygons of earlier builds, and pen strokes. It lands first, so no build draws tone that Replace cannot find.
- **Every mark a fill draws is a pen stroke** ([[TASK-0073-Every-Mark-Is-Drawn-As-A-Pen-Stroke]]): lines, dots, bent lines and the background. When the Supernote refuses them, the fill is drawn as today.
- **The build and the tablet run** ([[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]], check [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]]), which measures the real time per mark and settles how dots and bends look.

Out of scope:
- Changing tone that is already on a page. It stays as it was drawn.
- Writing the sticker file without the Supernote's own call.
- Rebuilding tone marks the user partly erased.

## Acceptance
- A fill of several hundred marks is on the page in about half the time the straight-line way took (740 marks: 47.5 s for the sticker alone on 1.0.5).
- Lines, dots, bent lines and the background look the same as before, also after the note is closed and opened again. They looked right on the tablet; laying them beside tone from 1.0.6 or earlier was not done, which Edwin accepted on 2026-12-28.
- One undo takes the fill away, as before. When the outline is on another layer than the tone, a tap that only takes back the change of layer comes first ([[FEAT-0009-Undo-A-Fill-With-One-Tap]]).
- "Old tone: Replace" removes both kinds of tone. It never removes handwriting, also not on a separate tone layer.
- When the Supernote refuses pen strokes, the fill is still drawn, as straight lines and polygons.
- `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Verification
`npm test` on 2026-12-28, on the code of 5725529 (build 1.0.30): 22 suites and 1088 tests passed, 0 failed. `npx tsc --noEmit` and `npm run lint` were clean. The device check is [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]]; its Evidence holds the walk of 2026-12-24 on 1.0.27 and what was not run.

The way back to straight lines and polygons, for when the Supernote refuses pen strokes, was tried against the stand-in only. No tablet has refused them so far.

## Review
**Round 1, 2026-12-28: changes requested.** By two reviewers in a clean context (`model:claude-opus-5-6`), each with their own copy of the code at 2465940. Neither found a fault in the code. They took five guards out in all, and the tests caught four.

| Claim | Verdict | What follows |
| --- | --- | --- |
| The tests notice when a fill refused halfway is drawn twice | refuted: without the guard 300 marks went in for 250, and all tests passed | [[TASK-0102-A-Test-For-A-Fill-Refused-Halfway]] |
| One undo takes the fill away | refuted when the outline is on another layer | Acceptance reworded |
| [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]] fails when undo is broken | refuted: its Expect asked for fewer taps than a correct build needs | Expect corrected |
| Same look as tone from 1.0.6 or earlier, side by side | not checked | Accepted as untested by Edwin on 2026-12-28 |
| Replace finds both kinds of tone and never removes handwriting | holds; tone from 1.0.6 not tried on the tablet | |
| Every other criterion and scope line | holds | |

Three of the four reviewers across this feature and FEAT-0009 saw `screens.test.tsx` run out of time on a busy Mac; that is [[TASK-0103-The-Screen-Tests-Pass-On-A-Busy-Mac]].

**Round 2, 2026-12-28, on 1ef52de: approved.** One reviewer in a clean context (`model:claude-opus-5-6`) found all three refuted claims fixed. The reviewer read the new test for a fill refused halfway and saw it pass, but did not take the guard out. The author did that afterwards in the reviewer's copy: with `pass.drawn === 0` out of `drawThroughFile`, that test failed and the other 178 passed.

## Findings
- **The measurement** (supernote-event-probe TST-0018, Event Probe 0.0.33, A5 X2, 2026-12-22)**.** 100 lines of 1,720 px took 9.9 s to make and put in a sticker as straight lines (`createElement(700)`), and 3.8 s as pen strokes with 2 points (`createElement(0)`). With `insertElements` the writing took 8.1 s against 2.0 s. It is one run on one page, with lines longer than most of ours (supernote-plugins-common REF-0015).
- **Making costs more, writing much less.** A pen stroke takes 10 to 19 ms to make against 2 ms, and about 20 ms to write against 81 to 97 ms.
- **They look the same**, also after the note is closed and opened again (Edwin, 2026-12-22).
- **The lasso picks them differently.** A straight line is selected when the lasso touches it, a pen stroke only when it lies wholly inside. Edwin: "different and maybe better".
- **Nothing is lost for changing a line by hand.** The ends of a straight line a plugin drew cannot be moved one by one either (Edwin, 2026-12-22).
- **Tags stay.** All 200 pen strokes of the test were found again by their tag.
- **What it would save here.** The sticker of 740 marks took 47.5 s ([[FEAT-0009-Undo-A-Fill-With-One-Tap]]). At 20 ms a mark it takes about 15 s. Making the marks takes 7 to 14 s instead of about 3 s. So about 22 to 29 s in all against 50 s. Tone marks are shorter than the lines of the test, which may make it faster; this is an estimate until it is timed.
- **Bent lines get simpler.** Today an open bent line is a polygon that goes there and back (`BENT_LINE_AS`, `src/plan.ts:1636`). A pen stroke can hold the bend as it is.
- **Dots and the background are straight lines in the code, not polygons** (checked in the code on 2026-12-22; this note first said otherwise). A dot is a straight line 1 px long and as wide as the dot (`DOT_LENGTH_PX`, `ToneMark` in `src/tone.ts`), and the background is the level lines of Solid (`backgroundLines` in `src/plan.ts`). Only bent lines are polygons.
- **Other plugins take the tone for handwriting.** They cannot read our tag. Read in their code, not tried (supernote-plugins-common REF-0015): Comic Panels' "Clear" deletes it with the drawing, Figure Guides reads it as a freehand stroke, and Layer Tools counts it as a line.
- **Risk scan, 2026-12-22.** Two triggers apply. More device calls per mark (four instead of one) are part of [[RISK-0001-A-Fill-May-Take-Too-Long]]. Tone now has the same element type as handwriting, which is added to [[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]. No new package, setting, permission or path.
- **Impact, 2026-12-22.** The project has no requirement notes. The rules of [[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]], [[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]] and [[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]] stay, and pen strokes come under them.
- **What must change in the code** (read on 2026-12-22, lines may move):
  - `makeElements` and `makeCopies` in `src/supernote.ts:431` and `:459` make type 700 only.
  - `toneElementsToRemove` (`src/plan.ts:2547`), `markCopyOf` (`:2614`) and `lassoVerdict` (`:2691`, `:2705`) recognise a mark by type 700 and its geometry. A pen stroke has no geometry, so they must go by the tag `tf1` and the stroke's points.
  - The rule that handwriting is never removed must stay. A pen stroke counts as tone only when it carries Tone Fill's own tag.
  - The seconds on the screen come from the time per mark, so they must be measured again.
- **Tone already on the page stays straight lines and polygons.** The plugin must keep finding both kinds.
- **The sticker stays the way onto the page.** The fallback `drawThroughFile` uses `insertElements`, which removes the hidden whole strokes behind the user's partly erased strokes (supernote-plugins-common REF-0016).

## Open questions
None blocks the code. The tablet run answers the first three.
1. **Do dots look round as pen strokes?** Only lines were tested. The default filed on 2026-12-22 kept dots and the background as they are, because this note took them for polygons. They are straight lines, so **the default is now: every mark becomes a pen stroke**, and the tablet run looks at dots first. If they look wrong, dots go back to straight lines in [[TASK-0073-Every-Mark-Is-Drawn-As-A-Pen-Stroke]]'s one place that picks the kind. **Answered 2026-12-28:** dots looked right on the tablet (walk steps 2, 5 and 12 of 2026-12-24, Edwin: "yes").
2. **How does a curve look?** Answered on 2026-12-22: it looks right, so bent lines stay pen strokes. Edwin judged the first fill on the tablet (build 1.0.8, a rectangle, 1,707 strokes with 3,763 points, so with bent lines in it). The bent pipe in step 4 of [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]] was walked on 1.0.27 on 2026-12-24, and Edwin answered "yes".
3. **How long does reading back take?** The points of each pen stroke are calls of their own. Replace reads them only for strokes with Tone Fill's tag on the tone's layer, several at a time, and logs the time. **Answered 2026-12-28:** reading the points takes 1.0 to 1.1 ms a stroke.
4. **What does Replace do with tone the user partly erased?** The pieces have no points (supernote-plugins-common REF-0016), and whether they keep the tag is not known. Default: a piece without points is left alone, so Replace may leave it on the page. The tablet run records what happens. **Answered in part, 2026-12-28:** after rubbing, the lasso held 1,156 strokes, all with their tag and points, and all were removed. Whether a piece without points can stay is still not known.

The question "When?" is answered: Edwin asked for it on 2026-12-22, before the tablet test of 1.0.6. So the next tablet sitting runs the checks that wait for 1.0.6 on the new build.

## Links
- Plan: `plan/PLAN.md`
- Tasks: [[TASK-0072-Replace-Finds-Tone-Drawn-As-Pen-Strokes]], [[TASK-0073-Every-Mark-Is-Drawn-As-A-Pen-Stroke]], [[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]]
- Tablet check: [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]]

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-22 (user:edwin)
> How does the tone in your filled rectangle look, especially where the lines turn at the corners?
> → Accept — option 1: It looks right
