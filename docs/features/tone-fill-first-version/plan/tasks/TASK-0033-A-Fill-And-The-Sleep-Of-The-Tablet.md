---
type: "[[task]]"
id: TASK-0033
title: "A fill says when the tablet's sleep holds it up, and keeps the tablet awake if it can"
status: backlog
phase: 
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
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
   - the plugin host's own code, to see what its calls do. A copy of the host app from Edwin's tablet is at `/private/tmp/claude-502/s/967009398445/scratchpad/host-apk/host.apk`, with its two `classes*.dex` files unpacked beside it. Its text holds `newWakeLock`, `acquireWakeLockNow`, `wakeLockHashMap` and `WakeLockTag`, and `setFullAuto`. Whether any call a plugin can make reaches them is not known. `apkanalyzer` is on the Mac; the Android build tools are under `~/Library/Android/sdk/build-tools`;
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
- [ ] The sleep rule is a pure function in `src/plan.ts` with unit tests (steps 1 and 2).
- [ ] Each sleep and the total are in the device log lines (step 3).
- [ ] The line during a fill and the line after it are on the screen, with their texts tested (steps 4 and 5).
- [ ] The first 50 marks of a large fill go in a call of their own, and both calls are logged (step 6).
- [ ] What was looked at for keeping the tablet awake is in the Outcome; a way that counts is built, or the report text for Supernote is in the Outcome (steps 7 to 10).
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [ ] On the Supernote: a fill of several hundred marks is started and the tablet is left alone. The device log shows whether it slept, and the screen's lines match the log. [[TST-0002-Tone-Fill-On-Device]] has the steps.

## Outcome
