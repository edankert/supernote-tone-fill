---
type: "[[task]]"
id: TASK-0095
title: "Edge tone opens without the made-up example"
status: done
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-24
source: ["Edwin, 2026-12-23: \"I agree that edge tone should no longer open the made-up ball and line in the preview.\""]
parent: "[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]"
effort: "S"
due: ""
depends: ["[[TASK-0092-The-New-Title-Bar-And-The-Message-Band]]"]
blocks: []
related: ["[[TASK-0090-Kotlin-Works-Out-The-Lines-Of-Edge-Tone]]", "[[TASK-0076-The-Sample-Answers-Fast-With-Lines-Along-The-Outline]]", "[[TASK-0094-The-New-Look-Runs-On-The-Tablet]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]]"]
---

# Edge tone opens without the made-up example

Edge tone shows the user's own drawing in the preview about 2.5 seconds sooner. Today it first works out a made-up ball and bent line, and the lasso is read only after that. On the tablet with 1.0.22, on the big shape with Along, that example took about 2.5 s of the 5.8 s ([[TASK-0090-Kotlin-Works-Out-The-Lines-Of-Edge-Tone]]). After this task the two boxes stay empty until the user's own drawing is ready.

## Definition of Done
- [x] Edge tone never works out or shows the made-up example. Nothing of it runs before the lasso is read. Evidence: `workOnPage` gives Edge tone nothing before the lasso is read (`plan.test.ts`), and no sample work is logged (`screens.test.tsx`).
- [x] Until the drawing is ready the two boxes are empty: the frame round each, white inside, no lines, no sun. The row keeps its place and its height. Evidence: `screens.test.tsx` finds nothing drawn in either box; both boxes keep their size.
- [x] When no tone lands beside the lines, the boxes show the user's own lines without tone, as before, and the band under the title bar says why. Evidence: `screens.test.tsx`, a level line with the light at the right.
- [x] After a tap on a setting the old picture stays until the new one is ready, as now. Evidence: `screens.test.tsx` through the Views fall-back, and `showsDrawing` in `plan.test.ts`; the picture maker still holds its old picture as before.
- [x] The text at the left of the boxes fits what they show; it does not speak of an example on Edge tone. Evidence: empty boxes have "The tone at its real size, as the fill will draw it.", which names no example.
- [x] Code only the Edge tone example used is gone, with its tests. Shape tone keeps its example. Evidence: the scene, its two work pieces and their tests are gone; the drawing is kept as test data in `testing/edgeScene.ts`.
- [x] `README.md` and the steps of TST-0004, TST-0005 and TST-0010 say what Edge tone shows now. Evidence: README and the Expect lists of TST-0004, TST-0005 and TST-0010.
- [x] `npm test`, `npx tsc --noEmit`, `npm run lint` and `validate-docs.sh` pass, and [[TST-0001-Unit-Tests]] has the run. Evidence: 22 suites, 1044 tests, 0 failed; the other three are clean.
- [x] On the tablet: Edge tone opens on the big shape with Along in about 3.5 s or less. Evidence: 2.6 s on 1.0.23, 2026-12-23, 15:56 (5.8 s on 1.0.22, with density 50 and more lines; now density 30 and 857 lines). Working out the lines took 0.8 s against 1.2 s, so the lower density explains only about 0.4 s of the gain.

## Notes
- Shape tone is not changed: Edwin was asked about Edge tone only.

## Decisions where this note said nothing
- The Sample row itself still appears only once the lasso and the layers are read, as before. "Empty boxes" covers the time from then to the first picture.
- The text at the left is unchanged: the neutral sentence while the boxes are empty, and "Left: your whole line…" once they show the drawing.
- The tests of the maths on the ball and bent line stay, on a copy of that drawing in `testing/edgeScene.ts`. The tests of the example's own picture are gone.

## Found while doing this
The README said that the example stood in when no tone lands, and the first version of this note followed it. It did not: the screen showed the user's own line without tone. That is better than an empty box, because it shows what the light is being turned for, so it stays. The README is right now.

## Outcome
Edge tone works out nothing for a made-up example, and its two boxes are empty until the user's own drawing is there. Checked by tests on the Mac only. The time to open on the big shape with Along waits for the tablet.

## Close-out, 2026-12-24
The tablet time is in the last box above.
