---
type: "[[task]]"
id: TASK-0080
title: "Kotlin makes the strokes and writes the sticker"
status: done
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-24
source: ["Edwin, 2026-12-23, asked whether Fill, and not only the preview, should be faster: \"yes, Fill itself should be faster too ... can we not read the page with kotlin as well?\""]
parent: "[[FEAT-0014-Fill-Is-Much-Faster]]"
effort: "L"
due: ""
depends: ["[[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]]"]
blocks: ["[[TASK-0081-Kotlin-Reads-The-Page-And-The-Old-Tone]]", "[[TASK-0083-Time-The-Faster-Fill-On-The-Tablet]]"]
related: ["[[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]]", "[[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]]", "[[FEAT-0013-Tone-Drawn-As-Pen-Strokes]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0012-Faster-Fill-On-Device]]"]
---

# Kotlin makes the strokes and writes the sticker

Making 2,005 strokes takes 10.6 s today, and writing them to the sticker file 4.8 s. After this task the plugin's Kotlin does both, in an estimated 4 s together. When Kotlin cannot do it, JavaScript does, in less time than now. The rules for calling the library from Kotlin are in [[FEAT-0014-Fill-Is-Much-Faster]], "How Kotlin calls the Supernote".

## Definition of Done
### Step 1: JavaScript makes strokes side by side
- [x] `makeElements` works on about 25 strokes at the same time, as `readStrokePoints` does, and the three `setRange` calls of one stroke do not wait for each other. `makeCopies` does the same for pen strokes.
- [x] The elements come out in the order of the marks, also when a later stroke is ready first. A jest test answers the calls out of order.
- [x] When one stroke is refused, the fill waits for the calls still running and then releases every element made. The error still says how many marks were made. Tested in jest.

### Step 2: the trial, before anything else is built on it
- [x] Kotlin gets the library's module from its React context and makes the strokes of fills of at most 100 marks. Larger fills go through JavaScript.
- [x] Every call to the library runs on React's native modules thread. No `Thread` or executor of our own calls it.
- [x] In the trial build, the first Replace after the plugin starts also times `getElements` and `getLassoElements` through Kotlin, once each, and releases what they gave. The log has "the call" and "in Kotlin" for each, beside the time the same call took through JavaScript.
- [x] A new version is built with `npm run build:plugin` and installed, and Edwin is told its version and what to do: one small fill, undo, redo, then a Replace over it.
- [x] On the tablet, the strokes made through Kotlin come back with their `tf1` tag, and the Replace finds and removes them. The log has no "treat as host identity". The whole log is searched for that text, not only the `TFTIME` lines.
- [x] The result, and which row of the table in `plan/PLAN.md`, "What the trial decides", applies, is written in Notes. If the trial fails, step 3 is not built and the Kotlin way is taken out.

### Step 3: every fill
The trial's numbers settle how this is built. See Notes, "How step 3 is built".

- [x] **Groups.** JavaScript sends the strokes in groups of about 100 and waits for each answer, so the thread is free between groups and the progress bar moves.
- [x] **The same strokes as JavaScript makes:** points, order, tag, pen, colour, width, layer, page, pressures, `flagDraw` and the box in `recognizeResult`. A jest test gives the same fill to both ways and compares what each asks for. It includes a background, a bent line and a dot.
- [x] **Kotlin writes the sticker** with `convertElement2Sticker` from the elements it keeps, in the order of the marks. Copies of nearby tone ([[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]]) go in after them. A copy that is a shape is made by JavaScript and handed over with the call, or the whole sticker is made by JavaScript.
- [x] **Nothing is left behind.** Kotlin releases its elements (`recycleElement`) after the last write, after a refusal, and when a new fill starts.
- [x] **The fall-back.** When the module is missing or has another version, a group fails, or the sticker is refused, JavaScript makes the strokes, and only after that come shapes. The log gives the reason. jest covers each case, also a refusal in the third group.
- [x] **The page is untouched by a failure here,** because the sticker file is still written before any old tone goes.
- [x] **The log** says `made <n> pen strokes through Kotlin in <a> ms (library calls <b> ms, in Kotlin <c> ms)`, and the same for the sticker.
- [x] What needs no Android class (unpacking the groups, the box of a stroke) is a plain Kotlin object with JUnit tests.
- [x] The module's version goes up on both sides (`ToneFillNative.VERSION`, `NATIVE_VERSION`), and `docs/ARCHITECTURE.md` says that one Kotlin file calls the library.
- [x] `npm test`, `npx tsc --noEmit`, `npm run lint` and `cd android && sh ./gradlew :app:testDebugUnitTest` pass, and [[TST-0001-Unit-Tests]] has the run.

## Outcome
Steps 1 and 2 are done, and the trial passed on the tablet with 1.0.11 (2026-12-23). Step 3 is built and tested on the Mac (2026-12-23): Kotlin makes the strokes of a fill of any size in groups of 100, keeps them and writes the sticker. It works on the tablet with 1.0.18: a stroke now costs about 3.4 to 4.0 ms from start to sticker, where JavaScript needed 6.2 ms.

## Notes
### How step 3 is built (2026-12-23, after the trial)
- **What there is to gain, 1.0.16, 09:57, 1,904 strokes:** making took 5.7 s (3.0 ms a stroke) and the sticker 6.2 s (3.2 ms a stroke). Through Kotlin a small fill of 58 strokes took 177 ms: 63 ms in the library, 84 ms in our Kotlin and the rest in the bridge. So making 1,904 strokes should take about 3 s (estimate). What the sticker gains is not known, because most of it may be the Supernote's own time.
- **Kotlin goes on in the same task when the library has answered at once.** Today each call is a task of its own on the thread, and that is most of the 84 ms. It has to be a loop and not a call inside a call: 100 strokes are 400 calls deep. When an answer comes later or on another thread, Kotlin goes back to the native modules thread first, as now.
- **Kotlin keeps the elements of the fill it is making** and gives JavaScript only a count and the times. So the elements do not cross the bridge twice, once back and once for the sticker.
- **`strokeSpec` stays the one place that says what a stroke is.** The pressures and the `flagDraw` list are the same value for every point. Kotlin may fill them in from one value and the number of points, when a JUnit test shows that the lists come out the same.
- **Copies of nearby tone are made by JavaScript,** as now, and handed over with the call that writes the sticker. There are few of them.
- **The count of the trial stays:** a Replace still logs how many strokes of the last fill made through Kotlin it finds by their tag. For a large fill that is the proof that the tags come back.

### Step 3 on the tablet, 1.0.18, 2026-12-23, 10:41 to 10:44
| Fill | Making | Sticker | Together, a stroke |
| --- | --- | --- | --- |
| 1,904 strokes, 4,447 points, through JavaScript (1.0.16) | 5.7 s | 6.2 s | 6.2 ms |
| 2,190 strokes, 9,149 points, through Kotlin | 4.4 s | 4.4 s | 4.0 ms |
| 1,551 strokes, 3,102 points, through Kotlin | 2.9 s | 2.3 s | 3.4 ms |

- **The sticker from Kotlin's elements lands in its place,** and its box fits the shape. How the tone looks is for Edwin to say.
- **Replace finds the strokes Kotlin made:** "finds 2190 of the 2190 marks of fill 6fh32p, made through Kotlin, by their tag".
- **No host identity.** The whole log, saved at 10:43, has neither "treat as host identity" nor "capture pluginId".
- **Undo and redo work.** Edwin took eight steps back and then redid all eight (note app's log, 10:44:04 to 10:44:30).
- **The sticker is now almost only the Supernote's own time:** 4.1 of 4.4 s. Of the making, 1.2 s are the library, 2.0 s our Kotlin and 1.2 s the bridge.
- **Found by this run:** with nearby tone in the lasso the sticker is written twice. [[TASK-0089-Replace-Looks-At-The-Old-Tone-First]] mends that.

### Step 3 on the Mac (2026-12-23)
- **Checks.** `npx jest --silent` ran 15 suites and 940 tests, 0 failed. `sh ./gradlew :app:testDebugUnitTest --rerun-tasks` ran 42 tests, 0 failed (34 before; 8 new in `ToneFillChainTest`). `npx tsc --noEmit` and `npm run lint` are clean.
- **The release was taken out once, on each side.** With nothing released in `KeptElements`, 3 JUnit tests failed. With JavaScript not asking for the release, 7 jest tests failed. Both were put back.
- **What the Mac does not test.** `ToneFillHostLibrary.kt` only compiles here: it needs React Native's maps and the Supernote's library. jest runs against a stand-in for it. The loop and the keeping are in `ToneFillChain.kt`, which JUnit runs.
- **The box "plain Kotlin object".** JavaScript still works out the box of a stroke and sends the three lists, so there is nothing to unpack. The plain Kotlin that JUnit runs is the loop over the calls and the keeping of elements.
- **What Kotlin sends to `convertElement2Sticker`.** The library's JavaScript adds eight list objects to a new element (`createElement`), and each goes over the bridge as `{uuid, type, _size: -1, cache: {}, cacheRanges: [], dataType}`. It raises `numInPage` below 1 to 1. It drops some fields that are null (`verifyParams`). Kotlin does the same three things. The trial's sticker on the page was converted by JavaScript, so a sticker from Kotlin's maps has not been looked at on the tablet.
- **A sticker refused on its second write,** the one with the copies of nearby tone: JavaScript makes the strokes and writes the sticker once more, before anything is deleted. So undo is kept. The note did not say what happens here.
- **Time limit of the sticker:** 30 s and 30 ms for each element, about ten times what was measured. If Kotlin gave up while the Supernote was still writing the file, JavaScript would write the same file.
- **Kotlin releases the elements when it rejects a call,** also the sticker. JavaScript also asks for the release after the last write, after a refusal and when the fill fails.
- **Pressures and `flagDraw`** are still sent as lists from `strokeSpec`. Filling them in Kotlin was not needed.
- **The log lines:** `made <n> pen strokes through Kotlin in …`, `made the sticker of <n> marks through Kotlin in …`, and at the next Replace `replace: finds <n> of the <m> marks of fill <id>, made through Kotlin, …`. The word "trial" is gone from all of them.

### The trial and before
- **The trial on the tablet, 1.0.11, 2026-12-23 08:39 to 08:57: passed.** Kotlin may make the strokes. The third and fourth rows of the table in the [plan](../PLAN.md) apply.
  - **The tag comes back.** At 08:56:18 a Replace found "52 of the 52 marks of fill 0ksr86, made through Kotlin, by their tag" and removed all 52. It removed them through the note's file, because the outline lay on the tone's layer ([[ISS-0005-Replace-Empties-Undo-When-The-Outline-Is-On-The-Tone-Layer]]).
  - **Not seen:** whether undo and redo work on the small fill. The log does not show it.
  - **Kotlin reaches the library.** It made 52 pen strokes in 137 ms (library calls 49 ms, in Kotlin 73 ms). The sticker took them, and they are on the page.
  - **No host identity.** The tablet's log was searched for "treat as host identity" and "capture pluginId" every 20 s from 08:41:31 to 08:56:54, and as a whole for both small fills. Neither text was there.
  - **`getElements`:** 3,415 ms through JavaScript, 3,188 ms for the call through Kotlin, for 3,314 items. The gain is under 1 s, so JavaScript keeps calling it.
  - **`getLassoElements`:** 1,776 ms through JavaScript, 1,331 ms for the call through Kotlin, for 1,119 items. The gain is under 1 s, so only the lookup set of [[TASK-0082-The-Lasso-Check-Reads-Through-Kotlin]] is left.
  - **`convertElement2Sticker`:** 286 ms through JavaScript, 236 ms for the call through Kotlin, for 52 strokes. Nearly all of it is the Supernote's own time.
  - **The tag check right after the fill read the wrong item.** It got a pen stroke without a tag. The page read 8 s earlier has Edwin's outline as its last item, also a pen stroke without a tag, and the note's file was last saved before the fill. So `getLastElement` most likely reads the saved file and gave the outline. The check says nothing about the tag.
- **Strokes side by side, on the tablet:** 1,642 strokes in 5,196 ms and 1,537 in 4,753 ms, about 3.1 ms each in place of 5.3 ms. For the 2,005 strokes of the fill of 35.0 s that saves about 4.4 s.
- **Kotlin makes strokes one call at a time now,** each call a task of its own on the thread. That costs 1.4 ms a stroke in Kotlin, more than the library's 0.9 ms. Step 3 only pays when Kotlin goes on in the same task when the library has answered at once, in groups of about 100.
- **Trial: where the code is.** `ToneFillHostLibrary.kt` holds every call from Kotlin into the library. `ToneFillPromise.kt` holds the plugin's own Promise, which takes one answer only. The module's version is 6.
- **Trial: what goes through Kotlin.** Only the elements of a fill of at most 100 pen strokes (`KOTLIN_TRIAL_MAX_MARKS`). The sticker, the copies of nearby tone and the old way stay in JavaScript.
- **One function says what a stroke is.** `strokeSpec` in `src/supernote.ts` gives the fields and the three lists for both ways. Kotlin copies them and passes the lists to the library as they came. So Kotlin works out no box and unpacks no numbers, and step 3's Kotlin object for that may have nothing to hold.
- **Time limits.** A call for a new element or one of its lists may take 3 s. A read or a sticker may take 30 s. After that JavaScript does the work, and a late answer is released.
- **A refusal of Kotlin's elements.** When the sticker file or `insertSticker` refuses them, JavaScript makes the same pen strokes again before shapes are tried.
- **The sticker's own time is measured too.** After the sticker is on the page, Kotlin converts the same elements into `tone-trial.sticker`, a second file that is never put on the page. The fill's `tone.sticker` is not touched. This makes the trial fill a little slower.
- **The tag right after the fill.** The plugin reads one element, the page's last (`getLastElement`), which changes and saves nothing. That this leaves undo alone, and that the last element is one of the fill's strokes, is not known before the tablet run. The count at the next Replace is the sure check.
- **The two timed reads favour Kotlin a little.** Each runs right after the same read through JavaScript, so the note app may answer faster the second time.
- **Releasing did nothing on the tablet before this task.** The elements that `createElement` and the lasso give are plain objects with no `recycle` of their own, so `recycleAll` skipped them all. It now releases them by uuid (`recycleElement`). This was found by reading the library's code, not on the tablet. The page read by Replace is still not released.
- **Refusals now ask for more strokes.** When pen strokes are refused, up to 25 have been asked for, not one.
- **The module.** Its name is `NativePluginAPI`. Ask for it by name and use it as the generated class `com.ratta.supernote.pluginlib.NativePluginAPISpec`, not `CommAPIModule`, so the build needs none of the library's inner classes. `slimNpk` ships only `com.tonefill` classes, so the host has to provide this one. The host's copy may be another version than ours: catch `Throwable`, since a missing method is an `Error`.
- **Points.** The library cuts them to whole pixels itself (`readIntXyFromReadable`). Send them as JavaScript does and do not round, or the tone moves from where it lies today ([[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]]).
- **A new list** is filled with places 0 to -1 and operation 5 (`REPLACE_POINT_AT_INDEX`), as `setRange(0, -1, …)` does.
- **The element sent to the sticker.** JavaScript sends the map `createElement` gave, with its fields changed. Kotlin does the same. The library's checks in JavaScript (`verifyParams`) are skipped on this way, so the comparison test has to cover the fields they check.
- **Maps.** A map of React Native's bridge can be used up when it is put into another one. Copy what is needed first.
- **The old way** (`drawThroughFile`) stays in JavaScript.
- Set aside: leaving out `pressures` and `flagDraw` ([[FEAT-0014-Fill-Is-Much-Faster]], "Set aside").

## Handoff

**2026-12-23, 10:50. Everything in the Definition of Done is met, on the tablet too.** Edwin still has to say whether the tone looks right. After that the task stays `doing` only because [[TST-0012-Faster-Fill-On-Device]] has not been walked.

- **Never commit with this task:** the changed files under `.claude/`, `.project-os-sync`, `tools/adapters/claude-code/ADAPTER.md`, `tools/scripts/generate-adapters.py` and `tools/scripts/test-handover.sh`. They were there before.
- **Set aside:** see [[FEAT-0014-Fill-Is-Much-Faster]], "Set aside".
- **Edwin's words, 2026-12-23:** "yes, Fill itself should be faster too ... can we not read the page with kotlin as well?" and "Make sure to consult the common plugin docs for more information which has been gathered over the last couple of days."

## Close-out, 2026-12-24
[[TST-0012-Faster-Fill-On-Device]] was walked on 2026-12-24 (steps 1 to 9; step 6 on 128 lines, not about 2,000), and Edwin found the tone right on 1.0.22 ("Done, all looks good").
