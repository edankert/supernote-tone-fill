---
type: "[[task]]"
id: TASK-0082
title: "The lasso check reads through Kotlin, with the same rule"
status: cancelled
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-28
source: ["Edwin, 2026-12-23, asked whether Fill, and not only the preview, should be faster: \"yes, Fill itself should be faster too ... can we not read the page with kotlin as well?\""]
parent: "[[FEAT-0014-Fill-Is-Much-Faster]]"
effort: "M"
due: ""
depends: ["[[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]]", "[[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]", "[[TASK-0081-Kotlin-Reads-The-Page-And-The-Old-Tone]]"]
blocks: ["[[TASK-0083-Time-The-Faster-Fill-On-The-Tablet]]"]
related: ["[[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]", "[[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]]", "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]", "[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0012-Faster-Fill-On-Device]]", "[[TST-0008-Undo-A-Fill-On-Device]]"]
---

# The lasso check reads through Kotlin, with the same rule

Before Replace deletes old tone, the plugin reads what the lasso holds and compares it with the old tone. That took 3.6 s and 0.9 s for 2,713 marks. After this task it takes an estimated 2.2 s. **After the trial of 1.0.11** the boxes about Kotlin fall away (`getLassoElements` gains under 1 s), and [[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]] takes over the lookup set. The check protects the user's handwriting, so it stays exactly as strict as [[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]] and [[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]] made it.

## Definition of Done
- [ ] **The comparison uses a lookup set** in place of searching a list for each number (`lassoVerdict` in `src/plan.ts`), and the old tone's numbers are not worked out a second time. Its answers do not change: every existing test of it passes unchanged. The time for 3,000 marks under Hermes on the Mac, before and after, is in Notes.
- [ ] **Kotlin reads what the lasso holds** with `getLassoElements` on React's native modules thread, and hands over every item: number, layer, type, tag, pen, colour, width, and the points of shapes. Nothing is filtered out, handwriting included. This box and those about Kotlin below fall away when the trial in [[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]] shows a gain under 1 s.
- [ ] **The rule stays in JavaScript.** `lassoVerdict` decides from Kotlin's list exactly as from the library's. Kotlin never calls `deleteLassoElements`.
- [ ] **A list that is not whole deletes nothing.** Kotlin gives the number of items the library answered with. When it differs from the list, or an item lacks its type, JavaScript reads the lasso itself and judges that.
- [ ] **Both ways give the same verdict** in jest for: exactly the old tone; old tone and nearby tone; handwriting in the lasso; another plugin's line; a mark on another layer; an old mark missing; the same mark twice; items without page numbers.
- [ ] **Handwriting is never removed.** Removing the test for an untagged pen stroke from `lassoVerdict` makes a test of the Kotlin way fail. Tried once, put back, and written in Notes.
- [ ] Copies of nearby tone are the same on both ways: points, pen, colour, width and tag.
- [ ] When Kotlin fails, JavaScript reads the lasso while the selection is still open. Tested in jest.
- [ ] What the lasso held is released on both ways.
- [ ] The log line `fill: lasso holds …` stays, and gives the time of the call, in Kotlin and of the comparison apart.
- [ ] The module's version goes up on both sides when its answers change, and the packing has JUnit tests.
- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint` and `cd android && sh ./gradlew :app:testDebugUnitTest` pass, and [[TST-0001-Unit-Tests]] has the run.

## Notes
- `lassoElements` also takes items that lie only partly in the rectangle (supernote-plugins-common REF-0004, "The lasso"). So handwriting and nearby tone can be in it at any time.
- The waits stay as they are: 1 s after opening the layer, and the second try when no box comes for the sticker ([[FEAT-0014-Fill-Is-Much-Faster]], "What stays as it is").

## Cancelled, 2026-12-28
Edwin finds Replace fast enough ("Replace is fast enough", 2026-12-24), so the question of the goal in [[FEAT-0014-Fill-Is-Much-Faster]] is answered and no more time is spent on reading the old tone through Kotlin.
