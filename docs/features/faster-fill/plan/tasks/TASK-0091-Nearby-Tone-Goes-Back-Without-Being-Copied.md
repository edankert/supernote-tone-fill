---
type: "[[task]]"
id: TASK-0091
title: "Nearby tone goes back without being copied"
status: done
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-24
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
- [x] The nearby pen strokes the lasso handed over go into the sticker as they are, with the layer set to 0 (`STICKER_LAYER`) and the page number set. No `createElement` and no `setRange` runs for them. The element the plugin keeps for its own checks is not changed; the sticker gets a changed copy of the outer object with the same `uuid`.
- [x] Only pen strokes that `markCopyOf` accepts go this way. Nearby straight lines and polygons (type 700) are copied as before. A mark that cannot be copied still sends the whole Replace through the note's file, as before.
- [x] The held strokes are released only after the last use: the sticker file is written, or the copies have been made.
- [x] **The fall-back.** When the sticker is refused with held strokes in it, the plugin makes the copies and writes it once more, in the same fill, before anything is deleted. The log says why. A later step that needs the copies (`putNeighboursBack`) still makes them from `MarkCopy`.
- [x] **Nothing is deleted before a sticker file is written**, as [[TASK-0089-Replace-Looks-At-The-Old-Tone-First]] has it. A test proves the order.
- [x] **The next Replace checks the strokes for free.** After a fill the plugin remembers the points, pen, colour, width and tag of the nearby strokes that went back this way. The next Replace on the same page, which reads the points anyway, logs how many it finds unchanged, how many are missing among what the lasso held, and how many differ. It makes no device call of its own and never stops a fill.
- [x] The log names the way: how many nearby strokes went back as held, how many were copied, and the time.
- [x] `npm test`, `npx tsc --noEmit`, `npm run lint` and `validate-docs.sh` pass, and [[TST-0001-Unit-Tests]] has the run.
- [x] On the tablet: an edge fill with Replace on the big shape is about 3 s faster, the nearby tone looks the same, undo brings the old tone back, and the next Replace finds the nearby strokes unchanged.

## Notes
- **Not known until the tablet shows it:** whether `convertElement2Sticker` takes an element that came from `getLassoElements`. The library names the element's lists by its `uuid`, and the held elements are in its cache.
- Set aside: making the copies in Kotlin. At 2.1 ms a stroke it would save only about 1 s.

### Decisions where this note said nothing
- **Held strokes go only into a sticker written before the delete.** When the sticker is sent again after the delete (the Supernote refused `insertSticker`, so the marks are made another way), the nearby strokes are copied from their `MarkCopy`. Whether a held stroke's lists still read after `deleteLassoElements` is not known, and an empty stroke would lose tone without a message.
- **The fall-back copies for the rest of the fill.** After one refused write with held strokes, every later write of that fill uses copies. So a fill makes at most one write more than before.
- **The fall-back runs after any failed write with held strokes in it,** also when Kotlin rejected the call. Kotlin then has released its strokes, so the second write is refused by Kotlin at once and JavaScript makes the fill's strokes, as for any rejected write.
- **A held stroke without a `uuid` is copied,** because the Supernote finds its lists by the `uuid`.
- **The held element's lists are sent as they are,** with the points that were read still in their cache. Only `strokePoints` is left off. `numInPage` stays the old number.
- **"Unchanged" means** the same tag, pen, colour, width and number of points, with every point within 2 px (`UNCHANGED_PX`). "Different" means a stroke with the same tag starts within 2 px of the same place and is not the same. Anything else is "missing".
- **Only a fill that ended with `undo works` is remembered,** and only until the plugin is started again.
- **The log's time** for nearby tone is the time to get the nearby marks ready, which is the copying. The write of the sticker has its own line.
- **`jest.config.js` lets Babel translate `sn-plugin-lib`,** so `__tests__/held-element.test.ts` can run the library's own check of an element.

## Outcome
The nearby pen strokes the lasso hands over now go into the sticker without being made again. All of it is in `drawToneTimed` (`src/supernote.ts`): `holdStrokes` keeps them, `writeStickerWith` writes them and falls back to copies, and `releaseHeld` releases them once. The comparison for the next Replace is `compareStrokes` (`src/plan.ts`). No Kotlin changed. The tablet line stays open; no build was made.

### Checked on the Mac, 2026-12-23
- `npx jest --silent` ran 17 suites and 991 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean.
- **The library's own check** passes a lassoed pen stroke with its unused fields null (`__tests__/held-element.test.ts`). It takes the null fields that it names off the object it is given, which is why the sticker gets its own copy of the element and of `stroke`.

## Handoff (2026-12-23)
Build 1.0.22 (versionCode 41) holds this and is in `MyStyle` on the tablet. Edwin ran it at 14:22; the results are in the next section. The code is finished. The task stays `doing` until [[TST-0012-Faster-Fill-On-Device]] is walked, like the other tasks of this feature. The library's Java source in `node_modules/sn-plugin-lib` does not show whether a held stroke is accepted: `convertElement2Sticker` only passes the elements on to the Supernote's own app.

## On the tablet, 1.0.22 (2026-12-23, 14:22 to 14:23)
Edwin drew two edge fills with Replace on the big shape, and was asked to look at the nearby tone and to tap undo. Their answer: "Done, all looks good".

| | 1.0.21, 13:59 | 1.0.22, 14:22 | 1.0.22, 14:23 |
|---|---|---|---|
| New strokes | 1,371 | 1,371 | 1,489 |
| Old strokes removed | 1,095 | 1,371 | 1,371 |
| Nearby strokes | 1,310 | 1,310 | 1,310 |
| Getting the nearby strokes ready | about 3.4 s | 0.09 s | 0.09 s |
| Writing the sticker | 8.2 s | 6.2 s | 5.7 s |
| Whole fill | 29.2 s | 23.8 s | 23.1 s |

- **The Supernote takes strokes from `getLassoElements` in a sticker.** No write was refused and no copy was made.
- **They come back unchanged.** The second fill logged "of the 1310 nearby strokes that went back as held, 1310 unchanged, 0 missing, 0 different".
- **The sticker was also written faster,** by about 2 s. The reason is not known.
- **What is left of the 23.1 s:** the sticker 5.7 s, reading the selection 3.6 s, placing 2.8 s, reading the points 2.6 s, making the new strokes 2.6 s, opening the layer 1.3 s, saving the note 1.2 s, selecting 0.9 s, and about 2.4 s of smaller steps. [[TASK-0081-Kotlin-Reads-The-Page-And-The-Old-Tone]] could take off part of the reading of the points.

## Close-out, 2026-12-24
[[TST-0012-Faster-Fill-On-Device]] was walked on 2026-12-24 (step 6 on 128 lines, not about 2,000). The nearby strokes had come back unchanged on 1.0.22.
