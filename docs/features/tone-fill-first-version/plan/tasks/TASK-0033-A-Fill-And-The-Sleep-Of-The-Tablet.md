---
type: "[[task]]"
id: TASK-0033
title: "A fill says when the tablet's sleep holds it up, and keeps the tablet awake if it can"
status: done
phase: 
owner: user:edwin
created: 2026-12-14
updated: "2026-12-17"
source: ["Edwin, 2026-12-14, after trying build 0.1.13: \"I noticed that the screen (or at least the progress doesn't refresh unless you tocuh it with a finger or the stylus)\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "M"
due: ""
depends: []
blocks: []
related: ["[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[TASK-0028-A-Tap-Answers-At-Once]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# A fill says when the tablet's sleep holds it up, and keeps the tablet awake if it can

While a fill runs and nobody touches the Supernote, the tablet goes to sleep and the fill stops until a touch wakes it. After this task the screen says so during a fill, the progress bar counts only the time the tablet was awake, the device log shows every sleep, and the plugin keeps the tablet awake during a fill if the plugin host offers a way to do that.

Edwin's words are in `source`. He saw the progress bar stand still until he touched the screen. The device log read over USB on 2026-12-14 shows why.

## What the device log showed

One fill with build 0.1.13, started at 19:53 on 2026-12-14: 1,823 straight lines, with 845 old marks removed first.

- The whole fill took 773 s (12 min 53 s). The screen's estimate for it was about 2 min 35 s.
- `insertElements` took 549.9 s. The device log is silent for 406 s of that, in 22 stretches. The longest is 299 s, from 19:55:21 to 20:00:21.
- At 19:55:21 the kernel log shows the tablet going to sleep: "Disabling non-boot CPUs", then nothing. The last pen event before it is at 19:55:16, five seconds earlier. At 20:00:21 the first line is a pen event ("wacom-pendet" woke it).
- So the tablet sleeps about five seconds after the last touch, with the screen still showing the plugin, and nothing runs while it sleeps: not the plugin's code, not its clock, not the note app's work on the marks.
- Awake, the insert took about 144 s, which is 79 ms per line. That is close to the 72.7 ms per line measured with build 0.1.11, so the cost per mark has not changed.
- `reloadFile` took 212.8 s, of which the log is silent for 193 s. The USB cable was plugged in at 20:00:55. The tablet still slept after that, in stretches of 10 to 24 s.
- The log lines about opening the screen and about taps were no longer in the device's log, so this run says nothing on quick taps or on whether the plugin's code is loaded again between openings.

The full log is not kept in the repo. The numbers are also on [[RISK-0001-A-Fill-May-Take-Too-Long]].

## What the code does today
- `drawTone` in `src/supernote.ts` inserts all marks in one `insertElements` call and writes "TFTIME fill: ..." lines with the time of each device call.
- While that call runs, `App.tsx` moves the progress bar with a clock that ticks every second (`setInterval`, `drawMs`) and `drawShareAfter` in `src/plan.ts`, which expects `DRAW_SECONDS_PER_MARK` per mark. The clock cannot tick while the tablet sleeps, and when the tablet wakes the bar jumps by the whole time that passed, sleep included.
- Nothing in the plugin knows that the tablet slept, and nothing tries to keep it awake.

## The behaviour

### The plugin knows when the tablet slept
1. During a fill a clock ticks every second. When two ticks are more than `SLEEP_GAP_MS` (3,000 ms) apart, the tablet slept between them, and the time asleep is the gap minus one second. The rule is a pure function in `src/plan.ts` with unit tests. It runs for the whole fill, not only while the marks are drawn, because the reload slept too.
2. The progress bar of the draw step moves by the time awake: the time passed minus the time asleep.
3. Each sleep writes one device log line, "TFTIME sleep: <n> s asleep during <step>". The fill's last log line also gives the total, "asleep <n> ms".

### The screen says so
4. While a fill runs, one line near the progress bar says that the tablet sleeps when it is not touched, that the fill waits while it sleeps, and that keeping the pen near the screen keeps it going. If step 7 finds a way to keep the tablet awake and the call succeeded for this fill, the line is not shown.
5. When the fill has ended and the tablet slept during it, the result line says how long: for example "The tablet slept for 6 min 46 s of the 12 min 53 s."

### One measurement for a later task
6. When a fill has more than `INSERT_PROBE_MIN` (200) marks, the first `INSERT_PROBE` (50) marks go to the device in an `insertElements` call of their own, and the rest in a second call. Both calls write their time and the time per mark to the device log, as today. The reason: it is not known whether a call costs time of its own beside the time per mark. If it costs little, a later task can send the marks in small groups, so the progress bar shows marks really drawn. The report of the fill and the fallback for refused polygons keep working: when the first call is refused and the marks hold polygons, all marks are made again as straight pieces, as today; when the second call fails, the report says how many marks went in.

### Keeping the tablet awake: first, find out
7. Find out whether a plugin can keep the tablet awake during a fill. Look at:
   - the plugin API docs (https://docs.supernote.com/llms.txt). A quick search on 2026-12-14 found no wake lock, no "keep screen on" and nothing on sleep; `setFullAuto`, `invalidatePluginView` and `fillRegionByPoint` are in `node_modules/sn-plugin-lib/src` but not in the docs;
   - `node_modules/sn-plugin-lib` (`src/` and `android/`);
   - the plugin host's own code, to see what its calls do. A copy of the host app from Edwin's tablet was unpacked in a local working folder and was not kept; it is not in the repository. Its text holds `newWakeLock`, `acquireWakeLockNow`, `wakeLockHashMap` and `WakeLockTag`, and `setFullAuto`. Whether any call a plugin can make reaches them is not known. `apkanalyzer` is on the Mac; the Android build tools are under `~/Library/Android/sdk/build-tools`;
   - the React Native modules the host already carries.
8. A way counts only if the plugin's JavaScript can call it through `sn-plugin-lib` or a React Native module the host already has, with no new npm dependency and no new permission.
9. If a way exists: the plugin asks for it when a fill starts and gives it back when the fill ends, also when the fill fails. One device log line says which way was used and whether the call succeeded. A failed call never fails the fill. The call lives in `src/supernote.ts`.
10. If no way exists: nothing is built for it. The Outcome lists what was looked at and what each place showed, and holds the text of a short report for Supernote that Edwin can send if he wants: what a plugin does, what the log shows, and what the host could do (hold the tablet awake while a plugin's call runs).

Files: `src/plan.ts`, `__tests__/plan.test.ts`, `src/supernote.ts`, `App.tsx`, the README where it speaks of how long a fill takes, [[TST-0002-Tone-Fill-On-Device]] (new steps).

Constraints: only the coordinator builds, with `npm run build:plugin`, copies the build with `npm run install:device` and tells Edwin the version. Other plugins and artists are named only in notes under `docs/`. Never write "shape tool". No temporary scripts in the repo. `App.tsx` has no automated test: the logic goes in `src/plan.ts` with tests, and each changed path in `App.tsx` is read twice.

## Risk scan for this task
- No new dependency, permission, env var or path is allowed by step 8.
- New hazard: a call that keeps the tablet awake and is never given back would drain the battery. Step 9 gives it back in every ending of a fill; the Outcome says how that was checked.
- The probe call of step 6 adds one device call to a fill. If a call costs seconds of its own, a fill gets that much slower; the log will show it, and the probe is then removed.

## Definition of Done
- [x] The sleep rule is a pure function in `src/plan.ts` with unit tests (steps 1 and 2). Evidence: `asleepBetween`, `tickSleepClock` and `awakeSince` in `src/plan.ts`; `__tests__/plan.test.ts`, "the tablet's sleep during a fill".
- [x] Each sleep and the total are in the device log lines (step 3). Evidence: `sleepLine` (tested) and `startFillClock` and the last "fill:" line in `drawTone`, `src/supernote.ts`.
- [x] The line during a fill and the line after it are on the screen, with their texts tested (steps 4 and 5). Evidence: `SLEEP_NOTICE` under the progress row in `App.tsx`; `sleptSentence` in `fillMessage`; tests "says during a fill ..." and "stays open after a fill the tablet slept through ...".
- [x] The first 50 marks of a large fill go in a call of their own, and both calls are logged (step 6). Evidence: `insertCalls` (tested) and the "fill: insert call" lines in `drawTone`; test "says how many marks went in when the second insert call fails".
- [x] What was looked at for keeping the tablet awake is in the Outcome; a way that counts is built, or the report text for Supernote is in the Outcome (steps 7 to 10). Evidence: Outcome, "Keeping the tablet awake" and "A report for Supernote". No way counts, so nothing was built.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. Evidence: 2026-12-14, `npm test` 502 passed, 0 failed (492 before), and `npx jest --runInBand` the same; tsc and eslint exit 0 with no output. Two later `npm test` runs, with the Mac's load average near 20, each failed one different "well under a second" time limit in `__tests__/tone.test.ts`, code this task did not touch.
- [x] On the Supernote: a fill of several hundred marks is started and the tablet is left alone. The device log shows whether it slept, and the screen's lines match the log. [[TST-0002-Tone-Fill-On-Device]] has the steps. Met on 2026-12-14 by [[TST-0002-Tone-Fill-On-Device]] step 46 (build 0.1.15, cable out): the wake lock was held for each fill and the last "fill:" line ends in "asleep 0 ms", with no sleep line under the bar. The screen's sleep notice itself was not shown, because the hold worked; its text is covered by unit tests.

## Outcome

Built on 2026-12-14; not yet run on the Supernote (the last box above).

Correction, 2026-12-14, by [[TASK-0035-A-Fill-Keeps-The-Tablet-Awake]]: this task found no way to keep the tablet awake and put the sleep about five seconds after the last touch. Both are wrong. The sleep comes 20 s after the last touch (`persist.sys.idle-delay` is 20000), the switch "No Load Shutdown" in the tablet's Settings stops it, and the vibration service can hold the tablet awake. The text below is left as written.

A second look found a way to keep the tablet awake after all: [[TASK-0035-A-Fill-Keeps-The-Tablet-Awake]] asks the tablet's vibration service to hold it awake during a fill, and the notice now shows only when that fails.

### What was built
- **The fill's clock.** `drawTone` in `src/supernote.ts` starts a clock (`startFillClock`) when a fill starts and stops it when the fill ends, also when it throws. The clock ticks every second. Two ticks more than `SLEEP_GAP_MS` (3,000 ms) apart count as a sleep of the gap minus one second (`asleepBetween` and `tickSleepClock` in `src/plan.ts`). The clock also ticks at every change of step, so a sleep is put down to the step it happened in. The steps it names are `save`, `remove`, `layer`, `make`, `draw` and `reload`.
- **The progress bar.** While the marks are drawn, each tick sends the share of the drawing step to the screen, worked out from the time awake (`awakeSince`, then `drawShareAfter`). `App.tsx` no longer has a clock of its own: the bar takes the share `drawTone` sends. The bar keeps moving through the reload of the note, as it did before.
- **The screen.** While a fill runs, a line under the bar of squares says that the tablet sleeps. A fill the tablet slept through no longer closes the screen by itself (`closesAfterFill`), so the result line can say how long it slept.
- **The two insert calls.** A fill of more than 200 marks sends its first 50 marks in one `insertElements` call and the rest in a second (`insertCalls`). When the first call is refused and the marks hold polygons, all marks are made again as straight pieces, as before. When the second call fails, the report counts the 50 marks that went in, and the screen says so.
- **README.** The fill steps and the paragraph under the bar of squares now say that the tablet sleeps, what the screen shows, and that the plugin cannot keep the tablet awake.

### The screen texts
- During a fill, under the bar: "The tablet goes to sleep when it is not touched, and the fill waits while it sleeps. Keep the pen near the screen to keep it going." It is always shown, because no way to keep the tablet awake was found.
- After a fill the tablet slept through: "Drew 1823 lines on the layer "Tone". The tablet slept for 6 min 46 s of the 12 min 53 s."
- After a failed fill the tablet slept through: "The tone was not drawn. insertElements failed: busy (code 7) The tablet slept for 6 min 46 s of the 12 min 53 s."
- When the second insert call fails: "Drew 50 of 400 dots on the layer "Tone"; the rest were not drawn. insertElements failed: busy (code 7)"

### The device log lines
Each starts with "TFTIME".
- One line per sleep: "TFTIME sleep: 298.9 s asleep during draw".
- One line per insert call when a fill makes two: "TFTIME fill: insert call 1 of 2: 50 straight lines in 4012 ms, 80.2 ms per element, asleep 0 ms" and "TFTIME fill: insert call 2 of 2: 1773 straight lines in 140000 ms, 79.0 ms per element, asleep 0 ms". The "asleep" part tells whether a sleep spoiled the measurement. The lines "fill: insertElements 50 &lt;ms&gt; ms" and "fill: inserted ..." are kept as before.
- The last line of a fill now ends in the total asleep: "TFTIME fill: 1823 of 1823 marks on "Tone", 845 old marks removed, make 10400 ms, insert 549900 ms, total 773000 ms, asleep 406000 ms".
- A fill that stops with an error writes: "TFTIME fill: stopped by an error after 1234 ms, asleep 0 ms: getLayers failed: no response (code ?)".

The numbers in these examples are made up to show the form.

### Keeping the tablet awake
About 15 tool calls went into this; no way counts under step 8, so nothing was built for it. What each place showed:
- **The plugin API docs.** Not searched again; the search of 2026-12-14 found no wake lock, no "keep screen on" and nothing on sleep.
- **`node_modules/sn-plugin-lib/src`.** No word for wake, sleep, power or screen-on. `setFullAuto(enable)` and `invalidatePluginView()` are declared in `src/module/NativePluginManager.ts`.
- **`node_modules/sn-plugin-lib/android`.** In `PluginModule.java`, `setFullAuto` has an empty body with the comment "TODO Unify handling". `invalidatePluginView` asks the host to redraw the plugin's view. Nothing in the Java code takes a wake lock.
- **The host app's `PluginModule.setFullAuto`.** In the host's own copy (`classes2.dex`, read with `dexdump -d`), the method is a single `return-void`. A call does nothing. The host's `HandWriteClient.setFullAuto` switches an e-ink refresh mode ("enableFullUiAuto"), not sleep, and nothing from a plugin reaches it.
- **The host's wake locks.** `SystemUtils.setSystemDormancyState(context, on, tag)` holds a `PowerManager` wake lock for each tag, with a time-out of 300,000 ms (`addTimeOutForSystemDormancy`). Its callers: `PluginInstallManager`, which holds the tablet awake while a plugin installs (tag "Plugin Install"); four helpers in `SystemUtils` (`setRecognitionWake`, `setConvertWake`, `setAutoRecognitionWake`, `setStatusBarAndSlideBarAndSleepState`); and `HostCommImpl.setSystemDormancyState`, the host's version of the plugin library's `HostCommonAPI`. No code in either dex file calls the four helpers or `HostCommImpl.setSystemDormancyState`. The host's plugin modules call `HostCommonAPI` only for stickers and the lasso box. So no call a plugin's JavaScript can make reaches these wake locks.
- **Other wake locks in the host.** `acquireWakeLockNow` and the other `newWakeLock` calls belong to React Native's `HeadlessJsTaskService` (background tasks the host app starts itself) and to androidx's `WakefulBroadcastReceiver`. A plugin cannot start either.
- **Keeping the screen on.** The host's three `Window.addFlags` calls all set `FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS`, none `FLAG_KEEP_SCREEN_ON`; nothing calls `setKeepScreenOn`.
- **React Native modules the host carries.** React Native itself has no keep-awake module, and neither dex file has a class named like one.

### A report for Supernote
Superseded in part by [[TASK-0035-A-Fill-Keeps-The-Tablet-Awake]]: the sleep comes 20 s after the last touch, not about five seconds, and the tablet has a switch for it ("No Load Shutdown").

Edwin can send this if he wants:

> A plugin that writes many elements to a note stops when the tablet goes to sleep. Our plugin inserts about 1,800 straight lines into the open note with `PluginFileAPI.insertElements` and then calls `PluginCommAPI.reloadFile`. On a Supernote with nobody touching it, the tablet went to sleep about five seconds after the last pen event, with the plugin's screen still showing. The kernel log shows "Disabling non-boot CPUs" at that moment. Nothing ran while it slept, so `insertElements` took 550 s instead of about 144 s, and `reloadFile` 213 s instead of about 20 s. The whole fill took almost 13 minutes instead of about 2½. Only a touch or the pen woke the tablet.
>
> The plugin has no way to prevent this. `setFullAuto` does nothing in the plugin host, and no plugin call reaches the host's `setSystemDormancyState`, which already holds the tablet awake while a plugin installs. Could the host hold the tablet awake while a plugin's `insertElements`, `deleteElements` or `reloadFile` call runs? Or could the plugin API offer a call to hold the tablet awake and let it go again, with a time-out?

The battery hazard of the risk scan does not arise: nothing holds the tablet awake.

### Readings and departures
- **The screen stays open after a fill the tablet slept through.** Step 5 asks for a result line, but a clean fill closes the screen by itself. So `closesAfterFill` now keeps it open when the tablet slept; otherwise Edwin would never see the line.
- **One clock, in `drawTone`.** The clock that finds sleeps also moves the drawing step's bar. The clock in `App.tsx` (`drawMs`) is gone.
- **More than the note asked.** Each "insert call" line also gives the time asleep during that call, so a sleep does not spoil the measurement of step 6. A fill that throws writes a "stopped by an error" line with the time asleep. A sleep line gives seconds to one decimal.
- **The pen near the screen.** The line during a fill says the pen keeps the fill going, as step 4 asks. That a hovering pen keeps the tablet awake is not yet seen on the device; the device's log shows only that a pen event woke it.
