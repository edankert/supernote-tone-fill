---
type: "[[task]]"
id: TASK-0091
title: "Nearby tone goes back without being copied"
status: doing
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-23
source: ["Edwin, 2026-12-23: \"the edge fill feels slower then the shape fill, could this be the case?\"; earlier the same day: \"yes, Fill itself should be faster too\""]
parent: "[[FEAT-0014-Fill-Is-Much-Faster]]"
effort: "S"
due: ""
depends: ["[[TASK-0089-Replace-Looks-At-The-Old-Tone-First]]"]
blocks: []
related: ["[[TASK-0081-Kotlin-Reads-The-Page-And-The-Old-Tone]]", "[[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0012-Faster-Fill-On-Device]]"]
---

# Nearby tone goes back without being copied

An edge fill with Replace should take about 3 to 4 seconds less when much other tone lies inside the lasso's rectangle. That tone is removed with the old tone and goes back in the sticker (the file the new strokes are placed from). Today the plugin makes a new element for each of those strokes first. On the tablet, 1.0.21, 2026-12-23 13:59, an edge fill of 1,371 strokes took 29.2 s, and about 3.4 s of it went into copying 1,310 nearby strokes. The plugin already holds those strokes, because the lasso handed them over. After this task it puts the held strokes in the sticker.

## Definition of Done
- [ ] The nearby pen strokes the lasso handed over go into the sticker as they are, with the layer set to 0 (`STICKER_LAYER`) and the page number set. No `createElement` and no `setRange` runs for them. The element the plugin keeps for its own checks is not changed; the sticker gets a changed copy of the outer object with the same `uuid`.
- [ ] Only pen strokes that `markCopyOf` accepts go this way. Nearby straight lines and polygons (type 700) are copied as before. A mark that cannot be copied still sends the whole Replace through the note's file, as before.
- [ ] The held strokes are released only after the last use: the sticker file is written, or the copies have been made.
- [ ] **The fall-back.** When the sticker is refused with held strokes in it, the plugin makes the copies and writes it once more, in the same fill, before anything is deleted. The log says why. A later step that needs the copies (`putNeighboursBack`) still makes them from `MarkCopy`.
- [ ] **Nothing is deleted before a sticker file is written**, as [[TASK-0089-Replace-Looks-At-The-Old-Tone-First]] has it. A test proves the order.
- [ ] **The next Replace checks the strokes for free.** After a fill the plugin remembers the points, pen, colour, width and tag of the nearby strokes that went back this way. The next Replace on the same page, which reads the points anyway, logs how many it finds unchanged, how many are missing among what the lasso held, and how many differ. It makes no device call of its own and never stops a fill.
- [ ] The log names the way: how many nearby strokes went back as held, how many were copied, and the time.
- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint` and `validate-docs.sh` pass, and [[TST-0001-Unit-Tests]] has the run.
- [ ] On the tablet: an edge fill with Replace on the big shape is about 3 s faster, the nearby tone looks the same, undo brings the old tone back, and the next Replace finds the nearby strokes unchanged.

## Notes
- **Not known until the tablet shows it:** whether `convertElement2Sticker` takes an element that came from `getLassoElements`. The library names the element's lists by its `uuid`, and the held elements are in its cache.
- Set aside: making the copies in Kotlin. At 2.1 ms a stroke it would save only about 1 s.
