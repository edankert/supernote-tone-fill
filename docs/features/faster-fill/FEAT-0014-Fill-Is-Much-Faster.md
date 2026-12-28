---
type: "[[feature]]"
id: FEAT-0014
title: "Fill is much faster: Kotlin makes the strokes, and Replace no longer reads the page"
status: done
phase:
owner: user:edwin
created: 2026-12-23
updated: 2026-12-23
source: ["Edwin, 2026-12-23, asked whether Fill, and not only the preview, should be faster: \"yes, Fill itself should be faster too ... can we not read the page with kotlin as well?\"", "Edwin, 2026-12-23, handwritten on the test page: \"The only thing outstanding is making more of the shape visible on the page and allowing scrolling. But this needs to be made significantly faster.\""]
goal: "A fill with Replace that took 35 seconds is on the page in about 20 seconds, looks the same, never removes handwriting, and can still be undone."
requirements: []
tasks: ["[[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]", "[[TASK-0081-Kotlin-Reads-The-Page-And-The-Old-Tone]]", "[[TASK-0082-The-Lasso-Check-Reads-Through-Kotlin]]", "[[TASK-0083-Time-The-Faster-Fill-On-The-Tablet]]", "[[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]]", "[[TASK-0088-Refilling-A-Shape-On-The-Tone-Layer-Is-Faster]]", "[[TASK-0089-Replace-Looks-At-The-Old-Tone-First]]", "[[TASK-0091-Nearby-Tone-Goes-Back-Without-Being-Copied]]", "[[TASK-0099-A-New-Shape-Fills-Without-Reading-The-Page]]", "[[TASK-0105-The-Findings-Of-The-Faster-Fill-Review]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: "model:claude-opus-5-6 (round 1: two reviewers)"
review_date: "2026-12-28"
review_verdict: "approved"
review_round: 1
related: ["[[FEAT-0009-Undo-A-Fill-With-One-Tap]]", "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]", "[[FEAT-0013-Tone-Drawn-As-Pen-Strokes]]", "[[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]]", "[[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]", "[[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]]", "[[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]", "[[TST-0012-Faster-Fill-On-Device]]"]
---

# Fill is much faster: Kotlin makes the strokes, and Replace no longer reads the page

## Goal
A fill that takes 35 seconds today should be on the page in about 15 seconds or less. That number was an estimate, and it was not met: such a fill takes about 20 seconds, which Edwin found fast enough on 2026-12-24. The tone looks the same, handwriting stays, and undo still takes the fill away. Today the plugin's JavaScript makes thousands of small calls to the Supernote during a fill. The plugin's own Kotlin code will make those calls instead.

> [!quote] As requested (Edwin, 2026-12-23)
> yes, Fill itself should be faster too ... can we not read the page with kotlin as well?

He was asked whether Fill, and not only the preview, should be faster. On the test page he wrote the same day: "The only thing outstanding is making more of the shape visible on the page and allowing scrolling. But this needs to be made significantly faster." This feature covers the speed of Fill. The speed of the preview is [[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]], and what the preview shows is [[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]. Edwin said later that day that the movable frame of 1.0.10 "covers exactly that, the text was for a previous version".

## Where the time goes
One fill on build 1.0.10, 2026-12-23 07:47: Dots with Replace, 2,005 new strokes, 2,713 old ones removed, 4,022 items on the page. More fills are in [[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]], Handoff. The last column is a guess that the tablet has to confirm.

| Step | Today | Hoped for |
| --- | --- | --- |
| Reading the whole page (`getElements`) | 5.6 s | 3 s |
| Reading the points of the 3,832 strokes of tone (`readStrokePoints`) | 3.8 s | 0.3 s |
| Making the strokes (`makeElements`), 5.3 ms each | 10.6 s | 1 s |
| Writing the sticker file (`convertElement2Sticker`), 2.4 ms a stroke | 4.8 s | 3 s |
| Selecting the old tone (`lassoElements`) | 0.5 s | 0.5 s |
| Reading what the lasso holds (`getLassoElements`) | 3.6 s | 2 s |
| Comparing it with the old tone | 0.9 s | 0.2 s |
| Deleting the old tone | 0.3 s | 0.3 s |
| Opening the layer, with a fixed wait of 1 s | 1.4 s | 1.4 s |
| Placing the sticker, with a fixed wait of 1.5 s | 2.3 s | 2.3 s |
| Saving | 0.6 s | 0.6 s |
| Sum of the steps (the whole fill took 35.0 s) | 34.4 s | 14.6 s |

**The trial of 1.0.11 (2026-12-23) gave the answer for two rows:** `getElements` and `getLassoElements` are almost wholly the Supernote's own time. So the first two rows can only shrink by not reading the page.

If the Supernote itself turns out to need all of the time of `getElements`, `convertElement2Sticker` and `getLassoElements`, the same fill takes about 20 s. The goal is then out of reach this way, and the tablet run says so.

## Scope
In scope:
1. **Kotlin makes the strokes and writes the sticker file** ([[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]). JavaScript stays as the fall-back, and makes its strokes side by side, which is a gain by itself. The task starts with a small trial on the tablet, and nothing else is built before that trial has passed.
2. **Dropped: Kotlin reads the page and the points of the old tone** ([[TASK-0081-Kotlin-Reads-The-Page-And-The-Old-Tone]], cancelled on 2026-12-28). JavaScript gets only what Replace needs.
3. **Dropped: Kotlin reads what the lasso holds** ([[TASK-0082-The-Lasso-Check-Reads-Through-Kotlin]], cancelled on 2026-12-28). The rule that decides whether it may be deleted stays in JavaScript, unchanged.
4. **A tablet run with times** ([[TASK-0083-Time-The-Faster-Fill-On-The-Tablet]], check [[TST-0012-Faster-Fill-On-Device]]), which also corrects the seconds the screen shows before a fill.
5. **Replace no longer reads the whole page** ([[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]]). Added on 2026-12-23, after the trial showed that reading the page takes as long through Kotlin as through JavaScript.

Out of scope:
- Any change to how the tone looks, to what Replace removes, or to the way onto the page (sticker, then the old way as fall-back).
- The preview and the two pictures on the screen.
- Shapes (straight lines and polygons). They are only drawn when the Supernote refuses pen strokes, and JavaScript keeps making them.

## How Kotlin calls the Supernote
The library `sn-plugin-lib` has a module that JavaScript calls for everything on the page. Its Java class is `CommAPIModule`, and React Native knows it as `NativePluginAPI`. The plugin's Kotlin asks its React context for that same module object and calls its public methods, with a `Promise` (the object an answer comes back in) of its own.

Rules for every task:
- **Only through that module.** The plugin never calls `HostCommonAPI` or the host's PluginManager or AIDL classes (the host's private way to the note app). The host's permission checks stay in force (supernote-plugins-common REF-0013, "What native code cannot speed up").
- **Only on React's native modules thread** (`runOnNativeModulesQueueThread`), where the calls from JavaScript arrive too. Never from a `Thread` or executor of our own. The Supernote stores a tag under the id of the plugin that wrote it, and hands a plugin only its own tags. The host's program holds the texts "capture pluginId failed; treat as host identity" and "IdentifiedRunnable{pluginId=" (REF-0003, "A plugin is handed only its own tags"). How it works out the id is not known. From a thread of our own, a call could count as the host's own. Tags could then come back empty, and Replace would no longer find its tone.
- **An answer may arrive on another thread.** Kotlin goes back to the native modules thread before its next call to the library. Work that calls nothing, such as packing an answer, may run elsewhere.
- **The thread is not held for long.** Strokes are made and read in groups of about 100. Other calls and screen updates get their turn between two groups.
- **JavaScript is the fall-back for each step,** and the log gives the reason.
- **When the trial or a later log shows the host's identity, or a tag does not come back,** the Kotlin way is switched off and JavaScript does the work.

## What stays as it is
- **The sticker.** `insertElements` with `reloadFile` destroys the hidden originals of strokes the user partly erased, and empties the undo list (REF-0016, "Which calls keep the hidden originals"; REF-0004, "Undo").
- **The wait of 1 s after opening the layer** (`LAYER_LOAD_MS`). A sticker sent too early is dropped while the call still answers success (REF-0004, "Undo").
- **What happens between the delete and the sticker.** REF-0016 advises about 1.5 s there. The code has no such wait. It looks for the sticker's box for about 2 s and sends the sticker once more when none comes. The wait of 1.5 s in the code (`SETTLE_MS`) comes after the sticker is placed, for the undo list. This feature shortens none of these.
- **The check of the lasso.** `lassoElements` also takes items that lie only partly in its rectangle (REF-0004, "The lasso"), while a lasso drawn by hand takes a pen stroke only when it lies wholly inside (REF-0015, "What is different"). So the check cannot be loosened.

## Acceptance
- On the Supernote, a large fill with Replace takes about 20 s in place of 35 s. The first goal was 15 s. It was not met, the measured split is in [[TASK-0083-Time-The-Faster-Fill-On-The-Tablet]], and Edwin said on 2026-12-24: "Replace is fast enough".
- The strokes have the same points, order, tags, colours, widths and layers as with JavaScript alone.
- Strokes made through Kotlin come back with their `tf1` tag, and the next fill with Replace finds and removes them.
- Replace never removes handwriting.
- One tap on undo takes the new tone away. After a Replace, the next tap brings the old tone back. When the outline is on another layer than the tone, a tap that only takes back the change of layer comes first. Undo is empty when the fill went by way of the note's file ([[FEAT-0009-Undo-A-Fill-With-One-Tap]]).
- The progress bar moves while the strokes are made.
- For each step done through Kotlin, the log gives the time of the library call and the time in Kotlin apart.
- When the module is missing, or any call through Kotlin fails, the fill is drawn through JavaScript and the log says why.
- `npm test`, `npx tsc --noEmit`, `npm run lint` and the JUnit tests pass.

## Verification
`npm test` on 2026-12-28, on the code of 5725529 (build 1.0.30): 22 suites and 1088 tests passed, 0 failed. `npx tsc --noEmit` and `npm run lint` were clean. The Kotlin tests (`./gradlew :app:testDebugUnitTest` in `android/`) passed: 43 tests in 8 classes.

After the fixes of the review ([[TASK-0105-The-Findings-Of-The-Faster-Fill-Review]]), the same day: 1089 tests in 22 suites and 46 Kotlin tests passed, 0 failed. Build 1.0.31 has these fixes. On the tablet, the same day, a fill of 201 lines took 8.5 s and a Replace of them by 1,557 dots took 13.3 s, both with "undo works" in the log.

The device check is [[TST-0012-Faster-Fill-On-Device]], walked on 1.0.27 on 2026-12-24. Its step 6 ran on fewer strokes than it asks for; the times of large fills with Replace are in [[TASK-0083-Time-The-Faster-Fill-On-The-Tablet]], Notes. The way back to JavaScript, for when the Kotlin code fails, was tried against the stand-in Supernote only.

## Findings
- **The bridge is the largest cost.** The bridge is the crossing between JavaScript and native code. A stroke needs four calls, one after the other, at about 1.3 ms a call. `readStrokePoints` runs 25 strokes at once and needs about 0.5 ms a call. So side by side, making 2,005 strokes in JavaScript should take about 4 s in place of 10.6 s (an estimate).
- **The three `setRange` calls of a stroke need not wait for each other** (REF-0015, "What the code of the SDK and the Supernote does with the lists"; used in supernote-perspective-guides FEAT-0020, not tried on a tablet there when REF-0015 was written). The same section says that points are cut to whole pixels, that an empty list needs no `size()`, and that a refused sticker does not use the elements up.
- **Three parties share the time of a read, not two.** For `getElements` and `getLassoElements` the answer comes to the library as the path of a file. The library then reads that file and builds one map per element (`readElementArrayFromFile`) before the answer is given. Kotlin cannot see that border. So the log can only tell "the call" (note app and library together) from "in Kotlin".
- **Comparing the lasso is slow because of how it searches.** `lassoVerdict` looks each number up in a plain list, so 2,713 marks cost millions of steps. A lookup set mends that in JavaScript, with the rule unchanged.
- **The page read by Replace is never released.** `drawToneTimed` releases the elements it makes and those the lasso holds, but not those `getElements` gave. The library refuses new elements when its cache is full (`TRAIL_CACHE_OUT_MEMORY`). The library's own cache class states a limit of 30 MB; whether the host uses that class is not known.
- **The library's cache is one more reason for one thread.** That class (`DataCacheUtils.getTrail`) remembers the last element asked for in two fields without a lock. Two threads at once could get each other's element.
- **Not proven:** that the React context hands the module to Kotlin, that the library's classes come from the host (REF-0013 says `com.ratta.supernote.plugin*` does), that a Promise made in Kotlin works there, and that the tag stays ours. The trial in [[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]] answers all four.

## Set aside
- **Reading the note file in Kotlin.** It is not known where a tag sits in the file, and Replace cannot do without the tag (REF-0017, "Does a stroke's record hold its tag and the plugin's id? Not settled", which also describes the test that would settle it). The format is private too, and a firmware update may change it. Look at it again only when the note app's own share turns out to be most of the time of `getElements`.
- **Writing the note file ourselves.** A mistake there can damage a note.
- **Writing the sticker file ourselves.** It has not been tried, and what is missing is in REF-0004, "The sticker file".
- **`batchUpdatePageElements` in place of the sticker.** It wrote 400 strokes in 1.71 s against 6.54 s for the sticker way (REF-0016, "Two ways to write the rebuilt strokes"), and exactly in place. But it switches undo off, and undo is what [[FEAT-0009-Undo-A-Fill-With-One-Tap]] is for. Only Edwin can reopen this.
- **The box in `recognizeResult` in place of the old strokes' points.** The Supernote does not correct that box when a stroke moves ([[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]]).
- **Leaving out `pressures` and `flagDraw`.** That would save two of the four calls. Whether a pen without pressure needs them is not known (REF-0015, "Not known"). It may be tried only as a separate test on a scratch page, looked at and read back. The plan does not count on it.

## Spec-ambiguity check (2026-12-23)
- **Terms.** "Fill itself" is everything between the tap on Fill and the tone on the page. "Read the page" is `getElements` with the points of the old tone.
- **Observable and verifiable.** [[TST-0012-Faster-Fill-On-Device]] measures the seconds and checks undo and handwriting.
- **Bounded.** The look, the rules of Replace and the preview do not change.
- **Reading chosen.** "Significantly faster" is read as about 15 s for the measured fill. Edwin did not name a number.
- **Sibling search.** No issue about the time of a fill (searched `docs/issues/` for "fill", "slow", "Kotlin"). ISS-0001 and ISS-0002 are about the screen. The time of a fill is [[RISK-0001-A-Fill-May-Take-Too-Long]].

## Impact (2026-12-23)
Checked: [[FEAT-0009-Undo-A-Fill-With-One-Tap]], [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]], [[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]], [[FEAT-0013-Tone-Drawn-As-Pen-Strokes]], [[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]], [[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]], [[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]], the three risks below, `docs/ARCHITECTURE.md` and `CLAUDE.md`. The project has no `REQ-*` or `ADR-*` notes and no active phase. No conflict needs a decision before the work starts. Four points of contact:
- **[[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]] changes the same files** (`src/supernote.ts`, `ToneFillGridModule.kt`, the module's version). It lands first.
- **[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]] says that native code cannot speed up a fill.** That was true for shapes, where the Supernote's writing took nearly all the time. With pen strokes about half the time is calls and reading.
- **"Every device call lives in `src/supernote.ts`"** (`CLAUDE.md`, `docs/ARCHITECTURE.md`). Kotlin will now make device calls too. They all go in one Kotlin file, and only `src/supernote.ts` starts them. [[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]] updates `docs/ARCHITECTURE.md`. The sentence in `CLAUDE.md` is Edwin's to change.
- **Undo and Replace are touched,** so [[TST-0008-Undo-A-Fill-On-Device]] and [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]] have to be walked on a build with this feature.

## Risks
- [[RISK-0001-A-Fill-May-Take-Too-Long]]: this feature is a mitigation.
- [[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]: gains the calls from Kotlin into the library, the thread they run on and the plugin's identity.
- [[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]: gains the reading of the lasso through Kotlin.
- **Risk scan, 2026-12-23.** One trigger applies: a new dependency, on a class of the library that is not documented for plugins (`NativePluginAPISpec`, `sn-plugin-lib` 0.2.5). The host has its own copy, which may be of another version. Not applying: no new package, setting, environment variable, permission or path, and no longer build. The run time should fall.

## Open questions
None blocks the start.
1. **Is the goal reachable?** The trial in [[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]] gives the time of the calls themselves. When the calls take nearly all of a step's time, that step stays in JavaScript.

## Review
**Round 1, 2026-12-28, on 3966083: no claim refuted.** By two reviewers in a clean context (`model:claude-opus-5-6`), each with their own copy of the code. One approved. That reviewer took three guards out of the code, and the tests failed each time (2, 3 and 9 failures). The other read the code only: the document-first hook blocked edits in that copy, and the call limit came before another way was tried. That reviewer refuted nothing and withheld approval because the review was incomplete. What one left unchecked and the other found to hold counts as holding.

Not checked by either: whether the three manual tablet checks would notice a fault, whether the trial came before the rest of the work, and the tablet times themselves, which rest on the recorded logs.

| Finding | What follows |
| --- | --- |
| A lasso refused without a reason counts as "no old tone", so the old tone stays under the new | [[TASK-0105-The-Findings-Of-The-Faster-Fill-Review]] |
| No automated test notices when Kotlin stops putting the tag on a stroke | the same task |
| An element can be left behind when Kotlin fails halfway through making it | the same task |
| A late write of the sticker by Kotlin and the write by JavaScript use the same file | the same task |
| Replace cannot see an old mark that the lasso missed | Given up knowingly in TASK-0085, recorded in [[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]] |
| [[TST-0012-Faster-Fill-On-Device]] asks for Kotlin times of reading the page and the lasso, which was dropped | Corrected there |

## Links
- Plan: `plan/PLAN.md`
- Tasks: [[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]], [[TASK-0081-Kotlin-Reads-The-Page-And-The-Old-Tone]], [[TASK-0082-The-Lasso-Check-Reads-Through-Kotlin]], [[TASK-0083-Time-The-Faster-Fill-On-The-Tablet]], [[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]], [[TASK-0088-Refilling-A-Shape-On-The-Tone-Layer-Is-Faster]], [[TASK-0089-Replace-Looks-At-The-Old-Tone-First]], [[TASK-0091-Nearby-Tone-Goes-Back-Without-Being-Copied]], [[TASK-0099-A-New-Shape-Fills-Without-Reading-The-Page]], [[TASK-0105-The-Findings-Of-The-Faster-Fill-Review]]
- Tests: [[TST-0012-Faster-Fill-On-Device]], [[TST-0001-Unit-Tests]]
- Code: `src/supernote.ts` (`makeElements`, `makePenStroke`, `readStrokePoints`, `makeCopies`, `writeSticker`, `drawToneTimed`), `src/plan.ts` (`toneElementsToRemove`, `lassoVerdict`, `MARK_SECONDS`, `FILL_FIXED_SECONDS`), `android/app/src/main/java/com/tonefill/`
