---
type: "[[task]]"
id: TASK-0085
title: "Replace reads only what the lasso holds, not the whole page"
status: doing
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-23
source: ["Edwin, 2026-12-23, asked whether Fill, and not only the preview, should be faster: \"yes, Fill itself should be faster too ... can we not read the page with kotlin as well?\"", "The trial on the tablet with 1.0.11, 2026-12-23: getElements takes 3.2 to 3.4 s for 3,314 items through Kotlin as well as through JavaScript"]
parent: "[[FEAT-0014-Fill-Is-Much-Faster]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0083-Time-The-Faster-Fill-On-The-Tablet]]"]
related: ["[[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]", "[[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]]", "[[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]", "[[TASK-0081-Kotlin-Reads-The-Page-And-The-Old-Tone]]", "[[TASK-0082-The-Lasso-Check-Reads-Through-Kotlin]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0012-Faster-Fill-On-Device]]", "[[TST-0008-Undo-A-Fill-On-Device]]"]
---

# Replace reads only what the lasso holds, not the whole page

A fill with Replace reads every item on the page before it does anything else, and then the points of every stroke of tone. On a page of 3,837 items that took 5.7 s and 3.8 s of a fill of 26.4 s. A small fill of 52 lines on the same page took 12.5 s, of which 8.9 s went into that reading, and it found no old tone. After this task the plugin selects the area with a lasso and reads only what the lasso holds. The first fill should then take about 19 s and the small one about 4 s (estimates).

## Why this is safe
- The rectangle of the lasso is made so that every mark Replace may remove lies inside it (`lassoRectForArea`), and `lassoElements` also takes what lies only partly in it. So the lasso holds all the old tone, and perhaps more.
- What protects handwriting is the check of what the lasso holds. That check stays: when it holds anything but old tone and nearby tone, nothing is deleted with the lasso.
- **One thing is given up.** Today the page listing also shows when the lasso missed an old mark. Without the listing such a mark would stay on the page under the new tone. It was never seen on the tablet: in every Replace in the logs the lasso held all the marks expected.

## Definition of Done
- [x] On the sticker way, a Replace makes the strokes, writes the sticker, opens the tone's layer, selects the area, and reads what the lasso holds with the points of its tone strokes. It does not call `getElements`.
- [x] **The same rule decides.** `toneElementsToRemove` and `replaceRule` name the old tone among the held items, unchanged. Everything else that is held must be Tone Fill's own tone on the same layer (nearby tone, which goes back in the sticker). Anything else held means nothing is deleted with the lasso.
- [x] **No old tone in the area:** the selection is closed, nothing is deleted, and the new tone goes on the page. This holds too when the outline itself lies on the tone's layer and is in the lasso.
- [x] **The page is read as before** when the lasso cannot decide: the lasso or its reading is refused, a held item has no page number, the points of a tagged stroke cannot be read, or the lasso holds old tone together with something that is not Tone Fill's. Then today's way runs from its start, with today's checks and today's messages. The log says why.
- [x] **When the sticker way itself fails,** the way through the note's file reads the page first, because it needs the numbers of the old marks. The old tone is never left under the new tone without a message.
- [x] A lasso that finds nothing at all counts as "no old tone" only when the tablet's answer says so plainly. Any other refusal goes to today's way.
- [x] **Handwriting is never removed.** A jest test puts an untagged pen stroke, another plugin's line and a mark on another layer in the lasso, one at a time, under both rules. Taking the test for untagged strokes out of the code makes a test fail. Tried once, put back, and written in Notes.
- [x] **The same marks go as before.** A jest test runs one page through both ways and compares what is deleted and what goes back in the sticker: tone as pen strokes, lines and polygons, the old tag, nearby tone, untagged shapes, under both rules.
- [x] The comparison uses a lookup set, not a search through a list for each number (the box of [[TASK-0082-The-Lasso-Check-Reads-Through-Kotlin]]).
- [x] What the lasso held is released after its points and copies are read. When the page is read, its elements are released too.
- [x] The progress bar and the step names on the screen still fit the order of the work.
- [x] The log says `replace: from the lasso, …` with the items held, tagged, to remove and nearby, or `replace: from the page, because …`.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and [[TST-0001-Unit-Tests]] has the run.
- [ ] On the tablet: a Replace over a large fill, a Replace with nearby tone, a Replace with the outline on the tone's layer and a fill without old tone all give the right page, undo brings the old tone back, and the times are in Notes.

## Notes
- **Where the time went, 1.0.11, 2026-12-23** (Dots, 1,537 new strokes, 2,005 old ones, 3,837 items): `getElements` 5.7 s, points of 3,647 strokes 3.8 s, making 4.8 s, sticker 3.5 s, opening the layer and its wait 1.1 s, `lassoElements` 0.5 s, `getLassoElements` 1.8 s, comparing 0.6 s, delete 0.3 s, placing 2.3 s, saving 0.8 s. The whole fill took 26.4 s.
- **The waits stay:** 1 s after opening the layer and what comes after placing the sticker ([[FEAT-0014-Fill-Is-Much-Faster]], "What stays as it is").
- **The trial in the same code** ([[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]) counts the last Kotlin-made fill's marks by their tag when Replace reads the page. That count has to work from the lasso's items too. The two timed reads through Kotlin have given their answer and can go.

### Decisions where this note said nothing
- **A refused delete, or a sticker that cannot be written again with the nearby marks,** does not try the lasso a second time. The fill goes straight through the note's file, which reads the page first. Trying again could place a sticker that already holds copies of marks that are still on the page.
- **A held item without a layer number, the same page number twice, and a shape that may be old tone but gives no points** also send Replace to the page. So does a mark drawn as a shape without Tone Fill's tag under the rule that takes untagged lines.
- **No plain "nothing selected" answer exists** in the library's error list (`node_modules/sn-plugin-lib/src`). So every refusal of `lassoElements` goes to today's way. Only an empty list from `getLassoElements` counts as no old tone without reading the page.
- **The progress bar** now gives making 5 to 40 percent and removing 40 to 50 percent. In a Replace the sticker is written under "Making", and "Drawing" starts after the old tone is gone, so the bar does not go back. When the page is needed after a failed sticker, the bar can still go back to "Making", as it did before.
- **Version 7** of the Kotlin module. The trial's timed reads, the timed sticker and the read of the last element are gone. The count of the last Kotlin-made fill's marks stays, and its log line says whether it counted the lasso's items or the whole page.

### Checked on the Mac, 2026-12-23
- `npx jest --silent` ran 15 suites and 915 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean. `cd android && sh ./gradlew :app:testDebugUnitTest` ran 34 tests, 0 failed.
- **Tried once and put back:** taking the line that refuses an untagged pen stroke out of `lassoVerdict` made 2 tests fail (`says other for an untagged pen stroke …`, both rules). Reading the points of every pen stroke and dropping the tag test in `toneElementsToRemove` made 5 tests fail, among them `never removes an untagged pen stroke` under the rule that takes untagged lines.

### What only the tablet can show
- What `lassoElements` answers when the rectangle holds nothing. If it refuses, a fill without old tone on an empty spot still reads the whole page and is no faster. The log line `replace: from the page, because lassoElements: …` shows it.
- That the held items carry `numInPage`, `layerNum`, `userData` and the points of the tone strokes. When one is missing, the log says `replace: from the page, because …` and the fill takes longer.
- That the lasso holds every old mark. A missed one stays under the new tone without a message.
- That closing a selection in which nothing was deleted adds no undo step. Before this task the plugin only selected when there was old tone.
- The times, and that undo brings the old tone back.
- With the outline on the tone's layer and old tone in the area, the fill now selects twice (about 2 s more) and still empties the undo list ([[ISS-0005-Replace-Empties-Undo-When-The-Outline-Is-On-The-Tone-Layer]]).

## Outcome

Built on the Mac, not run on the tablet yet. A Replace on the sticker way now judges the old tone from what the lasso holds (`heldVerdict` in `src/plan.ts`) and reads the page only when that cannot decide or the fill goes through the note's file.

## Handoff

**2026-12-23, 09:05. Built and checked on the Mac; the tablet box is open.** The main session read every path that deletes and ran jest, tsc, lint and JUnit again.

- **Next, here:** build 1.0.12 with `npm run build:plugin` and copy it to the tablet.
- **Next, Edwin, on 1.0.12:** a Replace over the large fill with the outline on Main Layer, then undo twice; and a new fill where there is no tone yet. Then the log is read for `replace: from the lasso` or `replace: from the page, because`.
- **Done on 1.0.11:** Edwin's Replace over the small fill at 08:56. All 52 strokes made through Kotlin came back with their tag, so the trial has passed ([[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]).
- **Found by that Replace:** it emptied the undo list, because the outline lay on the tone's own layer. That is [[ISS-0005-Replace-Empties-Undo-When-The-Outline-Is-On-The-Tone-Layer]]. This task does not change it: old tone together with the outline in the lasso still goes through the note's file.
- **Waiting for Edwin:** whether the lost undo is the problem he meant, and whether he opened the layer "Tone" himself or undoing a fill opened it. Also still open: whether undo worked on the large fill, and whether the smaller boxes are big enough ([[TASK-0084-The-Two-Preview-Boxes-Are-A-Little-Smaller]]).
- **Set aside:** reading the page through Kotlin, because it takes as long as through JavaScript. The rest is in [[FEAT-0014-Fill-Is-Much-Faster]], "Set aside".
- **Never commit with this task:** the changed files under `.claude/`, `.project-os-sync`, `tools/adapters/claude-code/ADAPTER.md`, `tools/scripts/generate-adapters.py` and `tools/scripts/test-handover.sh`. They were there before.
- **Edwin's words, 2026-12-23:** "yes, Fill itself should be faster too ... can we not read the page with kotlin as well?" And after the small Replace: "there was an issue with the latest draw, please check".
