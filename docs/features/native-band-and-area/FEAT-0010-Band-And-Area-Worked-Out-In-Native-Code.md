---
type: "[[feature]]"
id: FEAT-0010
title: "Edge tone's band and Shape tone's closed area worked out in native code, about 6 to 20 times faster on the tablet"
status: done
phase:
owner: user:edwin
created: 2026-12-18
updated: 2026-12-28
source: ["Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\"", "Edwin, 2026-12-18: \"we have done the probe in the persepective project write up the implementation feature instead\"", "Edwin, 2026-12-18 (16:57, in this session): asked how much faster native code would be; the answer is in ISS-0001, Next Actions, handoff 2026-12-18 (16:57)"]
goal: "On the Supernote, Edge tone finds the tone beside a page-long line in about 1.5 to 5 seconds instead of 29.5, and Shape tone's Close gaps and Inner shapes answer a tap in well under a second, because a small Kotlin module in the plugin does the grid work that JavaScript does slowly on the tablet."
requirements: []
tasks: ["[[TASK-0051-A-Small-Native-Package-In-The-Build]]", "[[TASK-0052-The-Closed-Area-Search-In-Kotlin]]", "[[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]", "[[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]", "[[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]]", "[[TASK-0056-Use-The-Tablets-Four-Cores-Optional]]", "[[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]]", "[[TASK-0090-Kotlin-Works-Out-The-Lines-Of-Edge-Tone]]", "[[TASK-0106-The-Findings-Of-The-Native-Code-Review]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: "model:claude-opus-5-6 (round 1: two reviewers; round 2: one)"
review_date: "2026-12-28"
review_verdict: "approved"
review_round: 2
related: ["[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]", "[[FEAT-0008-Tone-Fill-1-0-1]]", "[[FEAT-0003-Edge-Tone]]", "[[TASK-0028-A-Tap-Answers-At-Once]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]"]
---

# Edge tone's band and Shape tone's closed area worked out in native code

## Goal
On the Supernote, Edge tone should find the tone beside a page-long line in about 1.5 to 5 seconds instead of 29.5. Shape tone's Close gaps and Inner shapes should answer a tap in well under a second instead of 1.6 to 2.7 seconds. A small Kotlin module inside the plugin does the grid work, and JavaScript draws the marks. It also keeps the rules for them as the fall-back ([[TASK-0090-Kotlin-Works-Out-The-Lines-Of-Edge-Tone]]). If the module is missing or fails, the plugin works as today, only slower, and the device log says which way it went.

> [!quote] As requested (Edwin, 2026-12-18)
> we have done the probe in the persepective project write up the implementation feature instead

"The probe" is the native module that Perspective Guides built and ran on a Supernote on 2026-12-18 (its CHG-20261218-Native-Template-Decode). "Instead" answers the question asked in [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]] at 17:01: whether to file a probe task under [[FEAT-0008-Tone-Fill-1-0-1]]. Since the route is proven on the tablet, this feature plans the real work, not a probe.

On 2026-12-18 Edwin asked for it to be built: "Implement FEAT-0008, 0009 0010 and all the issues." It ships in 1.0.1, in one build with [[FEAT-0008-Tone-Fill-1-0-1]] and [[FEAT-0009-Undo-A-Fill-With-One-Tap]]. The order of all their tasks is in FEAT-0008's `plan/PLAN.md`, "Implementation order".

## Context: where the time goes
These figures were measured on 2026-12-18, unless another date is given. The "band" is the strip of 2 px cells beside a lassoed line that gets Edge tone. The "closed area" is the inside of an outline that Shape tone fills.

- **The tablet runs JavaScript without a JIT.** The plugin host (`com.ratta.supernote.pluginhost`, `/system_ext/app/PluginHost/PluginHost.apk`) runs the plugin's JavaScript on Hermes. The APK ships `libhermestooling.so`, and Hermes has no JIT compiler (a JIT turns hot loops into machine code while they run).
- **The band of a page-long line** (1594 points, 1134 × 1949 px; `edgeBandOf` in `src/plan.ts`, which calls `findEdgeGround` in `src/tone.ts`):

| Where | Time |
| --- | --- |
| Mac, Node with its JIT | 0.18 s |
| Mac, Node with `--jitless` | 1.43 s |
| Mac, Hermes | 1.03 s |
| Mac, Hermes with bytecode compiled ahead of time (`hermesc -O`) | 1.03 s |
| Tablet (A5 X2, RK3566, four Cortex-A55 cores), build 1.0.0 | 29.5 s |
| Tablet, the band worked out twice, once for the marks and once for the background | 58.7 s |

- So the tablet's processor costs about 29 times the Mac's on the same engine, and the missing JIT about 6 times. Compiling the JavaScript ahead of time gains nothing.
- **Where the band's time goes** (measured on the Mac, 2026-12-15, ISS-0001 "Measured on the Mac"): the grid has 602,276 cells of 2 px. About half the time goes into the sweeps that find each cell's nearest piece of line, about 12 million steps. A fifth goes into `findInside`, the closed-area search. A seventh goes into each cell's share, the amount of tone at the cell's centre.
- **After the band,** the step called "band's share" in the device log took 4,029 ms on the tablet (2026-12-15). It works out the band for one Boundary and Core (`bandFor` inside `findEdgeGround`), again cell by cell.
- **Shape tone's closed area** (`findInside`, logged as `screen: area`) took 1.6 to 2.7 s per tap on Close gaps or Inner shapes, on an outline of 872 points a third of the page wide (ISS-0002, 2026-12-17).
- **The estimate.** Native code should make the band about 6 to 20 times faster on the tablet: 29.5 s down to about 1.5 to 5 s. The 6 times is what the Mac shows between Hermes and Node with its JIT (1.03 s against 0.18 s). The tablet may gain more, because an interpreter loses more on the tablet's simple cores than on the Mac's. Only a run on the tablet decides it.
- **The route is proven.** Perspective Guides ships a Kotlin module as `app.npk` inside its plugin package since build 1.2.1. On a Supernote it cut the first template read from 25.3 s in JavaScript to 0.57 s, with the same result, "differ 0". Build 1.2.5 ships an `app.npk` of 0.68 MB instead of 7.0 MB, and the host loads it. Sources, in supernote-perspective-guides: `docs/changes/CHG-20261218-Native-Template-Decode.md`; `docs/features/panel-found-in-about-a-second/` (FEAT-0016, its PLAN.md, TASK-0097 to TASK-0103); `docs/tests/acceptance/TST-0015-Panel-Found-In-About-A-Second-On-Device.md`; `docs/risks/RISK-0004-Png-Decoding-Dependency.md`; and `android/app/src/main/java/com/perspectiveguides/`. The general lessons are in supernote-plugins-common `docs/reference/REF-0013-Native-Code-In-A-Plugin.md`. Edwin's own plugins may be reused; the Palette code may not ("do not use any of the Palette code!").

## Scope
In scope:
1. **A Kotlin module with the grid work** ([[TASK-0052-The-Closed-Area-Search-In-Kotlin]], [[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]). It does the closed-area search (`findInside`) and the band's slow part (`findEdgeGround`): the ink grid, the nearest-piece sweeps, the free ends, the enclosed areas, the share at each cell's centre and the band's cells. It also does the per-cell loop of "band's share" (`bandFor`). It answers with compact arrays. Since [[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]] and [[TASK-0090-Kotlin-Works-Out-The-Lines-Of-Edge-Tone]] it also works out the marks of both screens. JavaScript keeps the same rules as the fall-back, and the drawing.
2. **The JavaScript stays as the fallback** ([[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]). When the module is missing or throws, the screen works the band or area out in JavaScript as today. The device log says which way ran and how long it took.
3. **The screen keeps answering taps while the module works.** The module runs on its own thread, so the screen's thread is free. A tap that changes a setting while the module works does not wait for it.
4. **The same results as the JavaScript.** Kotlin and JavaScript give the same cells, cell for cell. JUnit tests on the Mac check the Kotlin, and a fixture shared with `npm test` checks that both sides give the same answer ([[TASK-0052-The-Closed-Area-Search-In-Kotlin]], [[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]). One tablet build compares both ways once and logs how many cells differ ([[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]]).
5. **A small `app.npk`** with only the plugin's own classes, as Perspective Guides' TASK-0103 made it ([[TASK-0051-A-Small-Native-Package-In-The-Build]]).
6. **A tablet run** with targets ([[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]], [[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]]).
7. **Optional, later: using the tablet's four cores** ([[TASK-0056-Use-The-Tablets-Four-Cores-Optional]]). It was not built: the tablet run met its targets but for the first area after loading, which Edwin accepted. The task is cancelled.

Out of scope:
- **A fill's own time.** Most of a fill is the Supernote writing the marks into the note: for 1929 marks, `insertElements` took 121.6 s of 126.8 s, and making the marks 4.2 s. That work runs in the note app, a separate process, so native code in the plugin cannot speed it up (supernote-plugins-common REF-0013, "What native code cannot speed up"). That was measured with shapes. With pen strokes, making the marks is a large part of a fill, and Kotlin does it ([[FEAT-0014-Fill-Is-Much-Faster]]). [[RISK-0001-A-Fill-May-Take-Too-Long]] keeps that hazard.
- **The samples on the Tone, Shading and Shadow pages.** They stay in JavaScript. Making the marks (`edgeLines`, `toneLines`) was out of scope too until the tablet showed it to be slow; Kotlin now does it as well ([[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]], [[TASK-0090-Kotlin-Works-Out-The-Lines-Of-Edge-Tone]]).
- **ISS-0001's fix (3)**, working only on cells near the line, because it changes the band far from the line.
- **Any change to the rules.** The band, the area and the marks must come out the same as in build 1.0.0.

## How this feature relates to FEAT-0008 and ISS-0001's fixes
[[FEAT-0008-Tone-Fill-1-0-1]] holds two fixes from [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]], and fix (1) is dropped (Open questions, 1, answered).
- **Fix (2), one pass for the marks' band and the background's band:** [[TASK-0057-One-Pass-For-The-Marks-Band-And-The-Backgrounds-Band]] in FEAT-0008. It halves the 58.7 s case on either path. It lands before [[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]], so the Kotlin copies the one-pass version and the rule is not changed twice.
- **Fix (4), keep the bands and areas already worked out in this opening:** [[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]] in FEAT-0008, before [[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]. Going back to a choice already tried stays instant on either path. With the module, the kept band must still be able to ask Kotlin for a new Boundary and Core (Assumptions below).
- **Fix (1), work out the band in slices that let taps through:** this feature makes it unnecessary on the native path. The module runs on its own thread, so the screen answers taps while it works, which is what fix (1) was for. Slices would then help only on the fallback path, when the module is missing. They are not built (Open questions, 1).

## Assumptions
These are the readings the request most directly supports. The implementer builds them unless Edwin says otherwise.
- **The same marks, cell for cell.** "Identical" means the band's cells, the closed area's cells and the nearest piece of line at each cell are the same in Kotlin and JavaScript, and the shares differ by no more than 1e-9. Use `StrictMath` for `pow` and `hypot` in Kotlin; JavaScript engines use the same fdlibm code for them, so the last bit should agree. Any difference found is recorded, not hidden.
- **Kotlin keeps the full grids; JavaScript gets only what its rules read at a point.** The marks are placed by asking the share at points between cell centres. That reads the nearest piece of the cell and its eight neighbours, the free ends, the enclosed cells, the ink cells and, per line, the cells next to an enclosed area. Those go to JavaScript, packed as bitsets and runs. The band for another Boundary and Core is a second, short call to the module, which still holds the grids. Kotlin keeps the grids of the last few bands of this opening; if JavaScript asks for one it has dropped, the band is worked out again.
- **The size of the answer is measured first.** A full grid of 602,276 cells as 64-bit numbers is 4.8 MB, and the bridge between Kotlin and JavaScript sends text. Perspective Guides sent 51 KB. So [[TASK-0052-The-Closed-Area-Search-In-Kotlin]] measures how long JavaScript takes to unpack the answer, and the packing is chosen so that unpacking costs a small part of the time saved.
- **The JUnit tests run on the Mac, not on GitHub.** As in Perspective Guides, `cd android && ./gradlew :app:testDebugUnitTest` runs them on the Mac. The GitHub check (`.github/workflows/validate-docs.yml`) runs `npm test`, which includes the JavaScript side of the shared fixture, so a change to the JavaScript rules still fails on GitHub. That workflow sets up a JDK only when the repo root has `gradlew` and `.java-version`; this repo has neither, so it needs no change.
- **The comparison runs once, in the tablet-run build only.** Comparing both ways on the tablet costs one 29.5 s JavaScript band. It runs on the first band after the plugin starts, in the build for [[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]], and is switched off afterwards. The code stays, behind `COMPARE_NATIVE_WITH_JS` in `src/plan.ts`, so a later change to the Kotlin can be compared again. It has been off since 1.0.20.

## Acceptance
- On the Supernote, Edge tone on the page-long line of ISS-0001 (1594 points) logs "TFTIME screen: band native N ms" with N under 5000, not "native unavailable". On 1.0.27 a line of 2,005 points took 1.7 to 2.5 s.
- While that band is worked out, a tap on "Cancel" or on a setting answers within a second.
- On Shape tone, with the outline of ISS-0002 (872 points), each tap on a choice of Close gaps or Inner shapes not tried before logs "TFTIME screen: area native N ms" with N under 500 (a choice already tried logs "area kept"), and the tapped choice turns black within a second. The first area after the plugin is loaded may take about 0.7 s; Edwin accepted that on 2026-12-28.
- In a build with the comparison switched on, the log gives 0 differing cells for the band and for the area. On 2026-12-23 it did so for seven areas and two bands ([[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]], Notes).
- When the module is missing or throws, the screen still works the band and area out in JavaScript and logs "TFTIME screen: native unavailable: <reason>". A jest test drives this through a fake module.
- `cd android && ./gradlew :app:testDebugUnitTest` passes on the Mac, and the shared fixture is checked from both sides: `npm test` fails if the JavaScript answer changes, and a JUnit test fails if the Kotlin answer changes.
- `npm run build:plugin` makes a `.snplg` whose `app.npk` holds only the plugin's own classes, the manifest and the resources, and its `PluginConfig.json` has `"nativeCodePackage": "/app.npk"`. A build whose `app.npk` lacks the plugin's `ReactPackage` stops with an error.
- `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Verification
`npm test` on 2026-12-28, after the fixes of the review ([[TASK-0106-The-Findings-Of-The-Native-Code-Review]]): 22 suites and 1093 tests passed, 0 failed. `npx tsc --noEmit` and `npm run lint` were clean. The Kotlin tests (`./gradlew :app:testDebugUnitTest` in `android/`) passed: 46 tests. `npm run build:plugin` made 1.0.30, and Edwin ran it on the tablet.

The device check is [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]], walked on 1.0.27 on 2026-12-24. It held in part. The lines the plugin host logs while it loads the package were not recorded, and the comparison with JavaScript rests on the runs of 2026-12-23. Edge tone's lines and the lines of "Loose pen" were compared with JavaScript on the Mac only ([[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]).

## Spec-ambiguity check (2026-12-18)
- **Terms.** "The probe" is Perspective Guides' native template decode (CHG-20261218-Native-Template-Decode there). "The implementation feature" is this note: the work that moves Tone Fill's slow grid work into Kotlin. "The slow calculations" are the ones behind ISS-0001 and ISS-0002, named under Context.
- **Observable.** Each acceptance line names a log line, a time, a tap or a file in the package.
- **Bounded.** The rules and the marks do not change; the fill's own time is out of scope.
- **Verifiable.** [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]] is written, and the JUnit and jest checks are named.
- **Conflicts.** There are no `REQ-*` or `ADR-*` notes in this project. The overlap with FEAT-0008 is described above and left to Edwin.
- No requirement note is made, as in this project's other features: the acceptance lines are the criteria.
- **Sibling search.** No earlier issue about native code (searched `docs/issues/` for "native", "Kotlin", "app.npk", "slow"). The slow screens are ISS-0001 and ISS-0002, which this feature serves.

## Impact
Checked: [[FEAT-0008-Tone-Fill-1-0-1]] and [[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]], [[FEAT-0009-Undo-A-Fill-With-One-Tap]], [[FEAT-0003-Edge-Tone]], [[TASK-0028-A-Tap-Answers-At-Once]], [[RISK-0001-A-Fill-May-Take-Too-Long]], [[RISK-0002-Device-Calls-Not-Yet-Run]], `docs/ARCHITECTURE.md`, `buildPlugin.sh`, `android/app/build.gradle`, `.github/workflows/`. Tensions:
- **The screen's work becomes partly asynchronous.** Today every piece of the screen's work (`workOut` in `src/plan.ts`) returns at once, and `runInTurns` runs one piece per timer turn ([[TASK-0028-A-Tap-Answers-At-Once]]). The native area and band answer later, through a promise. [[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]] lets a piece finish later. An answer that arrives after the settings changed is kept under its own settings and is not shown. The "tap to result" log line must still measure from the tap to the screen's answer.
- **"Every device call lives in `src/supernote.ts`"** (`CLAUDE.md`, `docs/ARCHITECTURE.md`). The module is reached through React Native's `NativeModules`, which counts as a device call, so its wrapper lives in `src/supernote.ts`. The unpacking of the answer is pure and lives in `src/tone.ts`, with jest tests. `docs/ARCHITECTURE.md` says `android/` is unused unless native modules are added; it gets a line for the module.
- **FEAT-0008's fixes touch the same functions** (`findEdgeGround`, `findInside`, `runInTurns`). Fix (2) should land first (see above). TASK-0045 also edits `src/supernote.ts`, in other functions; whichever lands second rebases.
- **FEAT-0009 (undo a fill)** changes how a fill is written into the note, not how the band is found. No overlap.
- **Phases.** The project has no active phase; nothing here depends on parked work in PHASE-999.

## Risks
- [[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]] is the new risk: the plugin host must keep loading `app.npk`, the two copies of the rules must keep agreeing, and the module runs inside the host shared by every plugin.
- [[RISK-0001-A-Fill-May-Take-Too-Long]] is unchanged: the fill's time is the Supernote's writing of the marks.
- **Risk scan, 2026-12-18.** Every trigger applies:
  - *A new external dependency:* the build now needs the JDK, the Android SDK and gradle on the Mac. JUnit 4.13.2 is added for the Kotlin tests only (EPL-1.0) and is not shipped.
  - *A new configuration surface:* `FULL_NPK=1` builds the whole APK into `app.npk` again. The generated `PluginConfig.json` gains `nativeCodePackage` and `reactPackages`.
  - *An artifact path change:* the `.snplg` gains `app.npk`.
  - *A runtime increase:* `npm run build:plugin` runs gradle. In Perspective Guides the first build took 164 s, mostly downloading; later builds are shorter. Tone Fill has never run gradle, so its first build also downloads.
  - *Security or licence exposure:* the Kotlin code runs inside the plugin host, which every plugin shares, so a crash or running out of memory there can stop every plugin, not only Tone Fill. No new permission is needed. Tone Fill's grids hold about 600,000 cells each, so the module's memory is checked on the tablet.

## Open questions
1. **Answered 2026-12-18: fix (1) and the release.** The question was whether 1.0.1 waits for this feature and drops fix (1), the slices, or ships fixes (1), (2) and (4) in JavaScript first. Edwin did not answer it directly; his "Implement FEAT-0008, 0009 0010 and all the issues" is read as taking the recommendation. This feature ships in 1.0.1, with fixes (2) and (4) in FEAT-0008 and without fix (1). The assumption is recorded in [[FEAT-0008-Tone-Fill-1-0-1]], Findings.

## Review
**Round 1, 2026-12-28, on 17ec4af: changes requested.** By two reviewers in a clean context (`model:claude-opus-5-6`), each with their own copy of the code. Neither found a wrong cell or line. The one that broke the code on purpose ran out of calls before reading the results, so the author read them from that run's output.

| Claim | Verdict | What follows |
| --- | --- | --- |
| JavaScript keeps the marks themselves | refuted: Kotlin works out the marks of both screens | Scope 1 reworded |
| Each tap on Close gaps or Inner shapes logs "area native" | refuted as worded: a choice already tried logs "area kept" | Acceptance and [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]] reworded |
| A tap on "Cancel" answers within a second while the band is worked out | not checked: the walk did not ask for it | Read in the code only: Cancel closes the screen without waiting for the band |
| The comparison gives 0 differing cells | holds for the builds of 2026-12-23. The band's Kotlin was changed after that | On today's code, 300 random areas and 80 random bands gave the same answers in both languages on the Mac |
| A test fails when the Kotlin or the JavaScript changes its answer | holds, but leaving out the band's second sweep in Kotlin was not noticed | Two lines that need it are in the shared cases now; the Kotlin test then fails |
| The times on the tablet | hold on the recorded log. The outline of 872 points was not used; the one measured had 1,321 | |
| Every other criterion and scope line | holds or was left unchecked by both (the full test run, the first line of [[TST-0001-Unit-Tests]]) | |

Fixed in [[TASK-0106-The-Findings-Of-The-Native-Code-Review]], beside the above: an answer the user taps back to becomes the current one, and the build stops when the native part is missing or was not copied.

Not followed up:
- No test on the Mac runs `ToneFillGridModule.kt`, which passes the answers on to JavaScript. It needs the native app. The comparison on the tablet went through it.
- A module call that never answers has no time limit. Every call resolves or rejects, also on an error, so this needs a search that never ends.
- The module keeps its last bands and areas after the screen closes, about 15 to 20 MB a band ([[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]).

**Round 2, 2026-12-28, on d0108a5: approved.** One reviewer in a clean context (`model:claude-opus-5-6`) found every refuted claim fixed. With the old rule for the current answer back in, two tests failed; with the band's second sweep left out in Kotlin, `ToneFillBandTest` failed. The change to `buildPlugin.sh` was checked by reading.

**After the review:** the tap on "Cancel" while the band is worked out was tried on build 1.0.31 on 2026-12-28. The screen closed 0.09 s after it ([[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]).

## Links
- Plan: `plan/PLAN.md`. The order across all of 1.0.1 is in FEAT-0008's `plan/PLAN.md`.
- Tasks: [[TASK-0051-A-Small-Native-Package-In-The-Build]], [[TASK-0052-The-Closed-Area-Search-In-Kotlin]], [[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]], [[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]], [[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]], [[TASK-0056-Use-The-Tablets-Four-Cores-Optional]]
- Tests: [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]], [[TST-0001-Unit-Tests]]
- Risk: [[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]
- Issues: [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]], [[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]
- Code: `src/tone.ts` (`findInside`, `findEdgeGround`, `bandFor`), `src/plan.ts` (`edgeBandOf`, `edgeGroundOf`, `workOut`, `workReads`, `fillStateOf`, `runInTurns`), `App.tsx` (the screen's work effect), `src/supernote.ts` (`logLine`), `android/app/src/main/java/com/tonefill/MainApplication.kt`, `android/app/build.gradle`, `buildPlugin.sh`
