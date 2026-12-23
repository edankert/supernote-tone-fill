---
type: "[[task]]"
id: TASK-0080
title: "Kotlin makes the strokes and writes the sticker"
status: doing
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-23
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
- [ ] Kotlin gets the library's module from its React context and makes the strokes of fills of at most 100 marks. Larger fills go through JavaScript.
- [x] Every call to the library runs on React's native modules thread. No `Thread` or executor of our own calls it.
- [ ] In the trial build, the first Replace after the plugin starts also times `getElements` and `getLassoElements` through Kotlin, once each, and releases what they gave. The log has "the call" and "in Kotlin" for each, beside the time the same call took through JavaScript.
- [ ] A new version is built with `npm run build:plugin` and installed, and Edwin is told its version and what to do: one small fill, undo, redo, then a Replace over it.
- [ ] On the tablet, the strokes made through Kotlin come back with their `tf1` tag, and the Replace finds and removes them. The log has no "treat as host identity". The whole log is searched for that text, not only the `TFTIME` lines.
- [ ] The result, and which row of the table in `plan/PLAN.md`, "What the trial decides", applies, is written in Notes. If the trial fails, step 3 is not built and the Kotlin way is taken out.

### Step 3: every fill
- [ ] **Groups.** JavaScript sends the strokes in groups of about 100 and waits for each answer, so the thread is free between groups and the progress bar moves.
- [ ] **The same strokes as JavaScript makes:** points, order, tag, pen, colour, width, layer, page, pressures, `flagDraw` and the box in `recognizeResult`. A jest test gives the same fill to both ways and compares what each asks for. It includes a background, a bent line and a dot.
- [ ] **Kotlin writes the sticker** with `convertElement2Sticker` from the elements it keeps, in the order of the marks. Copies of nearby tone ([[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]]) go in after them. A copy that is a shape is made by JavaScript and handed over with the call, or the whole sticker is made by JavaScript.
- [ ] **Nothing is left behind.** Kotlin releases its elements (`recycleElement`) after the last write, after a refusal, and when a new fill starts.
- [ ] **The fall-back.** When the module is missing or has another version, a group fails, or the sticker is refused, JavaScript makes the strokes, and only after that come shapes. The log gives the reason. jest covers each case, also a refusal in the third group.
- [ ] **The page is untouched by a failure here,** because the sticker file is still written before any old tone goes.
- [ ] **The log** says `made <n> pen strokes through Kotlin in <a> ms (library calls <b> ms, in Kotlin <c> ms)`, and the same for the sticker.
- [ ] What needs no Android class (unpacking the groups, the box of a stroke) is a plain Kotlin object with JUnit tests.
- [ ] The module's version goes up on both sides (`ToneFillNative.VERSION`, `NATIVE_VERSION`), and `docs/ARCHITECTURE.md` says that one Kotlin file calls the library.
- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint` and `cd android && sh ./gradlew :app:testDebugUnitTest` pass, and [[TST-0001-Unit-Tests]] has the run.

## Outcome
Steps 1 and 2 are written and pass on the Mac (2026-12-23). No build was made and nothing has run on the tablet. So whether Kotlin may call the library at all is still unknown. Step 3 is not started.

## Notes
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

**2026-12-23, 08:25. Steps 1 and 2 are written, read by the main session and checked on the Mac.** 885 jest tests, 34 JUnit tests, tsc and lint all pass. Step 3 waits for the trial on the tablet.

- **Built:** 1.0.11 (versionCode 30), 2026-12-23, 08:24, and copied to `MyStyle` on the tablet. Edwin still has to install it there.
- **Next:** Edwin walks one session on 1.0.11: "Loose pen" on two shapes, whether the main page fits, a small fill of at most 100 marks, undo, redo, a Replace over it, and one large fill.
- **Then read the log:** the `TFTIME trial:` lines and `made … through Kotlin`, and search the whole log for "treat as host identity". The table "What the trial decides" in the [plan](../PLAN.md) says what follows.
- **Watch the undo.** The trial reads the page's last element right after the small fill (`getLastElement`). If undo fails on that fill and works on the large one, that reading is the first suspect.
- **Never commit with this task:** the changed files under `.claude/`, `.project-os-sync`, `tools/adapters/claude-code/ADAPTER.md`, `tools/scripts/generate-adapters.py` and `tools/scripts/test-handover.sh`. They were there before.
- **Set aside:** see [[FEAT-0014-Fill-Is-Much-Faster]], "Set aside".
- **Edwin's words, 2026-12-23:** "yes, Fill itself should be faster too ... can we not read the page with kotlin as well?" and "Make sure to consult the common plugin docs for more information which has been gathered over the last couple of days."
