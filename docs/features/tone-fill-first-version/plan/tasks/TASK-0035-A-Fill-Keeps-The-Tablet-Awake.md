---
type: "[[task]]"
id: TASK-0035
title: "A fill keeps the tablet awake, through the tablet's vibration service"
status: backlog
phase: 
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
source: ["Edwin, 2026-12-14, on the sleep notice of build 0.1.14: \"I don't like that fix ... can you review this fully again and make sure there is no way around this (is there a setting I can use to stop the supernote to go to sleep after x number of secs?)\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "S"
due: ""
depends: ["[[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]]"]
blocks: []
related: ["[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# A fill keeps the tablet awake, through the tablet's vibration service

While a fill runs, the plugin asks the tablet's vibration service to play a pattern that is silent for the length of the fill. The service keeps the tablet awake for as long as a pattern plays, so the fill no longer stops when nobody touches the screen. The Supernote has no vibration motor, so nothing is felt or heard. This is unproven on the tablet until a fill has run with it.

Edwin's words are in `source`. [[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]] found no way to keep the tablet awake and built a notice instead. A second look on 2026-12-14, with the tablet on USB, found the way below.

## What the second look found

- **What decides the sleep.** The system's power service puts the tablet to sleep, with the screen still showing, when no app holds a wake lock (a request to keep the processor running). Each sleep in the device log follows the lines "mWakeLockSuspendBlocker currentCount = 0" and "autosuspend_idle screen_on 1". The system value `persist.sys.idle-delay` is 20000 on Edwin's tablet, and two of the four sleeps in the log came 20 s after the last input line. TASK-0033 said "about five seconds"; that was read from a log line that is not an input.
- **The vibration service holds a wake lock while a pattern plays.** At 20:00:55 the system played a touch pattern of 640 ms. The power service's own log shows "ACQ *vibrator* (partial)" at 20:00:55.973 and "REL *vibrator*" at 20:00:56.617: a wake lock held for the pattern's length. The device log says "vibratorOn command failed" for it, so the tablet has no motor to move.
- **The plugin host can call that service.** The host app runs as the system user (uid 1000) and holds the VIBRATE permission. Its code carries React Native's own `VibrationModule`, which the plugin's JavaScript reaches as `Vibration` from `react-native`. On Android, `Vibration.vibrate([wait, on])` plays a pattern that waits `wait` ms and then vibrates `on` ms, and `Vibration.cancel()` stops it.
- **Not proven.** Whether the host really offers the module to a plugin, whether the service accepts a pattern from the host, and whether the wake lock keeps the tablet from sleeping. A test from the USB shell was refused ("vibrate from uid 2000"), which says nothing about the host. And while the USB log capture runs, the tablet does not sleep at all, so the proof needs a fill with the cable out.
- **A setting exists, over USB only.** `adb shell setprop persist.sys.idle-delay <ms>` is accepted from the USB shell (tested: 20000 to 20001 and back). Whether the power service reads a changed value at once or at the next start is not known yet. It is not in the tablet's Settings. A longer delay would cost battery in every app, because the tablet naps less.

## The behaviour
1. **Asking.** When a fill starts, before its first device call, the plugin calls `Vibration.vibrate([holdMs, 1])`. `holdMs` is twice the time the fill is expected to take plus 30 s, at least `HOLD_MIN_MS` (60 s) and at most `HOLD_MAX_MS` (10 min).
2. **Asking again.** The fill's clock (TASK-0033) asks again with a fresh pattern when less than `HOLD_REARM_MS` (30 s) of the pattern is left, so a fill longer than expected stays covered.
3. **Giving back.** When the fill ends, in every ending, the plugin calls `Vibration.cancel()`. If the plugin's code dies in mid-fill, the pattern ends by itself after at most 10 min.
4. **The log.** "TFTIME awake: asked the vibration service to hold the tablet awake for <n> s", "TFTIME awake: asking failed: <message>" and "TFTIME awake: released". A failed call never fails the fill.
5. **The notice.** When the asking succeeded, the notice of TASK-0033 ("The tablet goes to sleep when it is not touched...") is not shown. If the fill's clock notices a sleep all the same, the notice shows from then on, and for every later fill until the plugin's code is loaded again. The line after a fill ("The tablet slept for...") stays as it is.
6. **Where the code lives.** The rules (how long to ask for, when to ask again, when the notice shows) are pure functions in `src/plan.ts` with unit tests. The two calls are in `src/supernote.ts`.

Files: `src/plan.ts`, `__tests__/plan.test.ts`, `src/supernote.ts`, `App.tsx`, the README where it speaks of the tablet's sleep, [[TST-0002-Tone-Fill-On-Device]] (new steps), and the Outcome of [[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]] gets one line pointing here.

Constraints: only the coordinator builds, with `npm run build:plugin`, copies the build with `npm run install:device` and tells Edwin the version. Other plugins and artists are named only in notes under `docs/`. Never write "shape tool". No temporary scripts in the repo. `App.tsx` has no automated test: the logic goes in `src/plan.ts` with tests, and each changed path in `App.tsx` is read twice.

## Risk scan for this task
- No new npm dependency: `Vibration` is part of `react-native`. No new plugin permission: the host holds VIBRATE.
- It leans on two things no document promises: that Android's vibration service holds a wake lock while a pattern plays, and that the host carries React Native's vibration module. A Supernote update can remove either. The plugin then logs "asking failed" or notices a sleep, and shows the notice again (step 5).
- Battery: the tablet stays awake only while a fill runs, and at most 10 min after the plugin's code dies.
- A Supernote with a vibration motor would give one pulse of 1 ms if a pattern ever ran to its end. No Supernote model is known to have one.

## Definition of Done
- [ ] The rules of steps 1, 2 and 5 are pure functions in `src/plan.ts` with unit tests.
- [ ] A fill asks before its first device call, asks again when the pattern runs short, and gives back in every ending (steps 1 to 3); the three log lines are written (step 4).
- [ ] The notice follows step 5.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [ ] On the Supernote, with the cable out: a fill of several hundred marks is started and the tablet is left alone. The line after the fill names no sleep. The device log, read afterwards, has the "awake" lines and no "sleep" line, and the power service's log shows the wake lock of the vibration service for the length of the fill. [[TST-0002-Tone-Fill-On-Device]] has the steps.

## Outcome
