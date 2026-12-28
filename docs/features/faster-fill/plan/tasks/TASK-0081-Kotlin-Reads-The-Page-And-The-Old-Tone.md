---
type: "[[task]]"
id: TASK-0081
title: "Kotlin reads the page and the old tone"
status: cancelled
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-28
source: ["Edwin, 2026-12-23, asked whether Fill, and not only the preview, should be faster: \"yes, Fill itself should be faster too ... can we not read the page with kotlin as well?\""]
parent: "[[FEAT-0014-Fill-Is-Much-Faster]]"
effort: "M"
due: ""
depends: ["[[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]]", "[[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]"]
blocks: ["[[TASK-0082-The-Lasso-Check-Reads-Through-Kotlin]]", "[[TASK-0083-Time-The-Faster-Fill-On-The-Tablet]]"]
related: ["[[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]", "[[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]]", "[[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0012-Faster-Fill-On-Device]]"]
---

# Kotlin reads the page and the old tone

Before a Replace, the plugin reads the whole page and then the points of every stroke of tone. That took 5.6 s and 3.8 s on a page of 4,022 items. After this task Kotlin does both, in an estimated 3.3 s, and hands JavaScript only what Replace needs. Start it only when the trial in [[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]] has passed. **After the trial of 1.0.11 this task is smaller:** `getElements` stays in JavaScript, and with [[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]] a Replace reads only what the lasso holds. What is left for Kotlin is the points of those strokes. The boxes below are rewritten when TASK-0085 is in. That trial also says whether `getElements` itself goes through Kotlin or only the points do (`plan/PLAN.md`, "What the trial decides").

## Definition of Done
- [ ] Kotlin calls `getElements` once and reads the points of the pen strokes on the tone's layer whose tag starts with `tf1|`. No other stroke's points are read. All calls to the library run on React's native modules thread, the points in groups of about 100 strokes.
- [ ] **JavaScript gets a short list:** every item of the tone's layer that has a tag of any kind or is a shape, with number, layer, type, tag, pen, colour, width, and its points. It also gets three counts for the whole page: all items, those tagged `tf1` and those tagged `tone-fill`.
- [ ] **The rule stays in JavaScript.** `toneElementsToRemove`, `replaceRule`, `withListedPoints` and `markCopyOf` decide as they do now, from the short list. Kotlin removes nothing and decides nothing.
- [ ] **The same marks are removed.** A jest test gives one page to both ways and compares the numbers. The page holds tone as pen strokes, straight lines and polygons, the old tag `tone-fill`, another plugin's tag, untagged shapes, handwriting on the tone's layer and tone on another layer. It runs under both rules, 'tagged' and 'all'.
- [ ] **Handwriting stays.** An untagged pen stroke is never on the list of marks to remove, tested under both rules.
- [ ] **A partly erased piece of tone** has no points but an outline in `contoursSrc` (supernote-plugins-common REF-0016, "What the eraser leaves"). It is treated as now: listed without points, counted as "without points" in the log, and left on the page. Tested.
- [ ] **The fall-back.** When Kotlin fails, or its counts do not match the length of its list, JavaScript reads the page as before and the log says why. When the list holds no tag at all although the layer has pen strokes or shapes, JavaScript reads the page once more, because tags that do not come back would mean the wrong identity. Tested in jest.
- [ ] **Everything read is released** after Replace has used it, on both ways. Today the page's elements are never released.
- [ ] **The progress bar moves** while the points are read.
- [ ] **The log** gives the time of the call, the time in Kotlin and the time to unpack in JavaScript. The line `replace: rule …` keeps its counts.
- [ ] Packing the list is a plain Kotlin object with JUnit tests, and a fixture shared with jest shows that JavaScript unpacks the same values.
- [ ] The module's version goes up on both sides.
- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint` and `cd android && sh ./gradlew :app:testDebugUnitTest` pass, and [[TST-0001-Unit-Tests]] has the run.

## Notes
- **The time of the call is not the note app's alone.** The library reads the note app's answer from a file and builds a map per element before Kotlin gets it (`readElementArrayFromFile`).
- **An item without a type** counts as a shape in `toneElementsToRemove`. Pass "no type" on as it is.
- The points come back as whole numbers, so they pack into 4 bytes each.
- When `getElements` stays in JavaScript, Kotlin takes the ids (`uuid`) of the strokes and answers their points. The rest of the boxes hold.
- Set aside: reading the note file ([[FEAT-0014-Fill-Is-Much-Faster]], "Set aside").
- **Why an edge fill with Replace is slower than a shape fill** (tablet, 1.0.20, 2026-12-23 13:16): it drew 1,095 strokes in 28.0 s. A shape fill of 2,190 strokes took 20.3 s on 1.0.19. The lasso's rectangle round the band also held 1,310 strokes of tone that stay, against 18 for the shape fill. They were read, copied and written to the sticker again. Copying them took about 3.9 s in JavaScript. Their share of the reading (5.7 s) and of the sticker (7.6 s), by count, is about 3.0 s and 4.1 s. Together that is about 11 s.
- **An idea to try, not tested:** put the strokes the lasso handed over straight into the sticker, with their layer set to 0, instead of making copies. That could save the 3.9 s of copying. Making the copies in Kotlin would save only about 1 s, at 2.1 ms a stroke. A trial must show that the sticker accepts them, that their tags, pens and points stay the same, and that undo still works.

## Cancelled, 2026-12-28
Edwin finds Replace fast enough ("Replace is fast enough", 2026-12-24), so the question of the goal in [[FEAT-0014-Fill-Is-Much-Faster]] is answered and no more time is spent on reading the old tone through Kotlin.
