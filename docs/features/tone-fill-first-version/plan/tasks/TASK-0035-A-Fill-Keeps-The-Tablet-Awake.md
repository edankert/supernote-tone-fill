---
type: "[[task]]"
id: TASK-0035
title: "A fill keeps the tablet awake, through the tablet's vibration service"
status: done
phase: 
owner: user:edwin
created: 2026-12-14
updated: "2026-12-17"
source: ["Edwin, 2026-12-14, on the sleep notice of build 0.1.14: \"I don't like that fix ... can you review this fully again and make sure there is no way around this (is there a setting I can use to stop the supernote to go to sleep after x number of secs?)\"", "Edwin, 2026-12-14: \"how would a vibration pattern work? does the device vibrate now and again, that would not be a solution.\"", "Edwin, 2026-12-14: \"Is there a system setting for the 20seconds\"", "Edwin, 2026-12-14: \"we can tell people to turn this off or make them aware that this can cause the plugin to go to sleep?\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "S"
due: ""
depends: ["[[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]]"]
blocks: []
related: ["[[CHG-20261214-A-Fill-Asks-The-Tablet-To-Stay-Awake]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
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
- **The tablet's Settings has a switch for it: "No Load Shutdown", on the Battery page.** Found on 2026-12-14 in the code of the tablet's Settings app (`com.ratta.settings`, class `BatterySettings`). The switch's own text: "If there is no activity for 20 seconds, the system will be in the "No load shutdown" state. In this state, if the device is woken up by pendown and the pendown speed is fast, there will be a slight delay barely noticeable in the first handwriting." Switched on, the app sets `persist.sys.idle-delay` to 20000; switched off, to 0. The power service reads the value again at every touch and starts no sleep timer at 0 or less (`PowerManagerService.resetIdle`). Only a touch resets the timer; a screen update does not. Read from code, not seen: that the page is called "Battery" on screen, and that a fill runs through with the switch off. The same value can be set over USB with `adb shell setprop persist.sys.idle-delay <ms>` (tested: 20000 to 20001 and back).
- **On the cable the tablet did not sleep.** From 20:00:55, when the cable went in, the device log shows no sleep in over an hour, against four in the seven minutes before. Seen on the Mac's cable only.
- **What the vibration service's code says** (`com.android.server.VibratorService`, read on 2026-12-14): a pattern holds the wake lock for its whole length, a long silent first step included; a single duration holds none; any later vibration, also one of the system's, replaces the pattern and lets the lock go. The host lists React Native's main package, which carries the vibration module.

## The behaviour
1. **Asking.** When a fill starts, before its first device call, the plugin calls `Vibration.vibrate([holdMs, 1])`. `holdMs` is twice the time the fill is expected to take plus 30 s, at least `HOLD_MIN_MS` (60 s) and at most `HOLD_MAX_MS` (10 min).
2. **Asking again.** The fill's clock (TASK-0033) asks again with a fresh pattern when less than `HOLD_REARM_MS` (30 s) of the pattern is left, so a fill longer than expected stays covered.
3. **Giving back.** When the fill ends, in every ending, the plugin calls `Vibration.cancel()`. If the plugin's code dies in mid-fill, the pattern ends by itself after at most 10 min.
4. **The log.** "TFTIME awake: asked the vibration service to hold the tablet awake for <n> s", "TFTIME awake: asking failed: <message>" and "TFTIME awake: released". A failed call never fails the fill.
5. **The notice.** When the asking succeeded, the notice of TASK-0033 ("The tablet goes to sleep when it is not touched...") is not shown. If the fill's clock notices a sleep all the same, the notice shows from then on, and for every later fill until the plugin's code is loaded again. The line after a fill ("The tablet slept for...") stays as it is.
6. **The texts name the switch.** Edwin, 2026-12-14: "we can tell people to turn this off or make them aware that this can cause the plugin to go to sleep?" The notice during a fill reads: 'The tablet goes to sleep when it is not touched for 20 seconds, and the fill waits while it sleeps. Keep the pen near the screen, or switch off "No Load Shutdown" in the tablet's Settings, under Battery.' The line after a fill the tablet slept through gets a second sentence: 'To stop that, switch off "No Load Shutdown" in the tablet's Settings, under Battery.' The README explains the switch and what it costs: with it off the tablet stays awake between touches and uses more battery.
7. **Where the code lives.** The rules (how long to ask for, when to ask again, when the notice shows) are pure functions in `src/plan.ts` with unit tests. The two calls are in `src/supernote.ts`.

Files: `src/plan.ts`, `__tests__/plan.test.ts`, `src/supernote.ts`, `App.tsx`, the README where it speaks of the tablet's sleep, [[TST-0002-Tone-Fill-On-Device]] (new steps), and the Outcome of [[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]] gets one line pointing here.

Constraints: only the coordinator builds, with `npm run build:plugin`, copies the build with `npm run install:device` and tells Edwin the version. Other plugins and artists are named only in notes under `docs/`. Never write "shape tool". No temporary scripts in the repo. `App.tsx` has no automated test: the logic goes in `src/plan.ts` with tests, and each changed path in `App.tsx` is read twice.

## Risk scan for this task
- No new npm dependency: `Vibration` is part of `react-native`. No new plugin permission: the host holds VIBRATE.
- It leans on two things no document promises: that Android's vibration service holds a wake lock while a pattern plays, and that the host carries React Native's vibration module. A Supernote update can remove either. The plugin then logs "asking failed" or notices a sleep, and shows the notice again (step 5).
- Battery: the tablet stays awake only while a fill runs, and at most 10 min after the plugin's code dies.
- A Supernote with a vibration motor would give one pulse of 1 ms if a pattern ever ran to its end. No Supernote model is known to have one.

## Definition of Done
- [x] The rules of steps 1, 2 and 5 are pure functions in `src/plan.ts` with unit tests. Evidence: `holdMs`, `holdPattern`, `asksAgain` and `sleepNoticeShown` in `src/plan.ts`; `__tests__/plan.test.ts`, "keeping the tablet awake during a fill (TASK-0035)".
- [x] A fill asks before its first device call, asks again when the pattern runs short, and gives back in every ending (steps 1 to 3); the three log lines are written (step 4). Evidence: `askToStayAwake`, `letTabletSleep` and `startFillClock` in `src/supernote.ts`; the clock starts in `drawTone` before `ensurePermission`, and `drawTone` stops it in its `catch` and its `finally`. The log texts are tested (`awakeAskedLine`, `awakeFailedLine`, `AWAKE_RELEASED_LINE`).
- [x] The notice follows step 5. Evidence: `sleepNoticeShown(awake)` around `SLEEP_NOTICE` in `App.tsx`; `sleptWhileHeld` in `src/supernote.ts` is set once and never cleared; tested in "shows the sleep notice when asking failed, or when the tablet slept during a hold".
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. Evidence: 2026-12-14, `npx jest --runInBand` 518 passed, 0 failed (513 before); tsc and eslint exit 0 with no output.
- [x] On the Supernote, with the cable out: a fill of several hundred marks is started and the tablet is left alone. The line after the fill names no sleep. The device log, read afterwards, has the "awake" lines and no "sleep" line, and the power service's log shows the wake lock of the vibration service for the length of the fill. [[TST-0002-Tone-Fill-On-Device]] has the steps. Met on 2026-12-14 with build 0.1.15: Edwin ran three fills with the cable out and "No Load Shutdown" on (`persist.sys.idle-delay` read as 20000 afterwards). The power service's log shows the vibration service's wake lock held from 21:24:53 to 21:26:49, 21:28:46 to 21:30:31 and 21:34:13 to 21:35:37; the vibration service's history shows patterns of 302 s, 265 s and 224 s of silence from the plugin host. The kernel log shows suspends at 21:27:56, 21:31:35, 21:32:20, 21:32:41 and 21:35:57: between the fills and 20 s after the last, none during a hold. The last fill drew 1,097 lines in 83.7 s, "asleep 0 ms", and logged "awake: released"; the lines of the two earlier fills and the "awake: asked" lines had left the log buffer. Edwin: "Btw. the fix seems to work."

## Outcome

Built on 2026-12-14; not yet run on the Supernote (the last box above).

### What was built
- **The rules, in `src/plan.ts`.** `holdMs(count)` gives the length of the hold: twice `fillSeconds(count)` plus 30 s, between `HOLD_MIN_MS` (60 s) and `HOLD_MAX_MS` (10 min), rounded to whole milliseconds. A fill of 1,823 lines gets 337,846 ms; the most marks one fill may draw (3,000) get 522,400 ms, so the ten-minute cap is never reached by a fill the plugin allows. `holdPattern(ms)` is `[ms, 1]`. `asksAgain(heldUntilMs, nowMs)` is true when less than `HOLD_REARM_MS` (30 s) is left. `sleepNoticeShown({asked, sleptWhileHeld})` is true when asking failed or a sleep was noticed during a hold.
- **The two calls, in `src/supernote.ts`.** `askToStayAwake(ms)` calls `Vibration.vibrate(holdPattern(ms))` and `letTabletSleep()` calls `Vibration.cancel()`. Each is wrapped in try/catch, writes its log line and never throws.
- **The fill's clock does the holding.** `startFillClock(holdForMs)` asks when it starts. On each tick, when less than 30 s of the pattern is left, it asks again with a fresh pattern of the same length. Its `stop()` stops the pattern when any asking succeeded during the fill, and a second `stop()` does nothing more, so "released" is written once.
- **Before the first device call.** `drawTone` now works out the count and starts the clock before `ensurePermission`, the fill's first device call. The clock is stopped in the `catch` and the `finally` of `drawTone`, so every ending gives the hold back: a refused permission, an error in any step, and a normal end.
- **README.** The paragraph on the tablet's sleep now says that a fill asks the vibration service to keep the tablet awake, and when the notice still shows. It also says 20 seconds where it said "a few seconds".

### The device log lines
Each starts with "TFTIME".
- When the vibration service took the request: "TFTIME awake: asked the vibration service to hold the tablet awake for 338 s". The same line is written each time the clock asks again.
- When the call threw: "TFTIME awake: asking failed: TurboModuleRegistry.getEnforcing(...): 'Vibration' could not be found. ..." (the message the host gives when it does not carry the module).
- At the end of the fill: "TFTIME awake: released". It comes before the last "fill: ..." line, or before "fill: stopped by an error ...".
- When `Vibration.cancel()` threw: "TFTIME awake: release failed: <message>".

### How the screen learns of the asking and of a sleep
A second listener, `setAwakeListener` in `src/supernote.ts`, beside the progress listener. `App.tsx` sets it in its own `useEffect` and keeps what it hears in the state `awake` (`{asked, sleptWhileHeld}`). The clock sends the news after each asking, and once when it first notices a sleep while a hold is in force. `sleptWhileHeld` is a variable of `src/supernote.ts`, so it lasts until the plugin's code is loaded again and is sent with every later asking. The first asking happens before the first `await` of `drawTone`, in the same tap handler that sets `busy`, so React draws both together and the notice does not flash at the start of a fill.

### What `Vibration.vibrate` does with the pattern on Android
Read in `node_modules/react-native/Libraries/Vibration/Vibration.js` and `ReactAndroid/.../modules/vibration/VibrationModule.kt`:
- On Android, `vibrate(array)` calls the native `vibrateByPattern(pattern, -1)` straight away: -1 means the pattern plays once. The JavaScript scheduler with `setTimeout` is the iOS path only, so nothing in the plugin's code has to keep running for the pattern to play.
- The native module turns each number into a long with `getInt` and calls `Vibrator.vibrate(VibrationEffect.createWaveform(timings, -1))` (Android 8 and later; `vibrate(long[], -1)` before). The first value is the wait before the vibrator turns on, the second how long it stays on. So `[holdMs, 1]` waits `holdMs` and then vibrates 1 ms, once. `getInt` is why `holdMs` gives whole milliseconds.
- `cancel()` calls `Vibrator.cancel()` on Android.
- `Vibration` is a lazy getter of `react-native` that loads the module with `TurboModuleRegistry.getEnforcing('Vibration')`. When the host does not carry the module, the first use throws inside the try, and the log says "asking failed".
- When the native module finds no vibrator service, it returns without an error. The asking then counts as a success although nothing holds the tablet. The clock will notice the sleep, and the notice shows from then on.

### The texts name the switch (step 6)
- **During a fill.** `SLEEP_NOTICE` in `src/plan.ts` now reads exactly as step 6: 'The tablet goes to sleep when it is not touched for 20 seconds, and the fill waits while it sleeps. Keep the pen near the screen, or switch off "No Load Shutdown" in the tablet's Settings, under Battery.'
- **After a fill the tablet slept through.** `sleptSentence` adds the new constant `SWITCH_OFF_SENTENCE`: "The tablet slept for 6 min 46 s of the 12 min 53 s. To stop that, switch off "No Load Shutdown" in the tablet's Settings, under Battery." `sleptSentence` is used only for the screen (`fillMessage`), so the device log lines are unchanged. Tests: the two `fillMessage` tests that pin the line, the `sleptSentence` and `SLEEP_NOTICE` tests, and a new one, "names the Settings switch that stops the sleep after a fill the tablet slept through".
- **README.** The paragraphs on the tablet's sleep now say: the tablet sleeps 20 seconds after the last touch and a fill waits while it sleeps; the plugin asks the tablet to stay awake during a fill by itself; the notice appears when that did not work. A new paragraph says where "No Load Shutdown" is (Settings, Battery page), what it does, that switching it off for a long fill stops the sleep, and that with it off the tablet stays awake between touches and uses more battery.
- **The comment on `SLEEP_TICK_MS`** says "on the tablet it was read from" instead of naming a person, and its lines are wrapped to the file's line length again: the first edit of this task had left one line too long.
- **[[TST-0002-Tone-Fill-On-Device]]** has step 47 (find the switch on the Battery page and read its text) and step 48 (a fill of several hundred marks with the switch off and the cable out; the line after the fill names no sleep).
- **Tests.** 2026-12-14, `npx jest --runInBand` 519 passed, 0 failed.

### Readings and departures
- **The asking comes before the permission check.** Step 1 says "before its first device call", and `ensurePermission` is one. So the clock and `started` moved before it. A refused permission now also writes "fill: stopped by an error ..." and "awake: released", and `totalMs` includes the permission check, which takes milliseconds when the permission is held.
- **No asking again after a failure.** When the asking fails, the clock does not try again on later ticks; it would write a failed line every second. When a later asking (step 2) fails, the fill counts as not held from then on, and the notice shows.
- **One more log line.** "awake: release failed: <message>" when `Vibration.cancel()` throws; the note lists three lines.
- **A fresh pattern has the same length.** Step 2 does not say how long a fresh pattern is; it gets the same `holdMs` as the first.
- **Comments and README.** The comment on `SLEEP_TICK_MS` said the tablet sleeps "about five seconds" after the last touch; it now says about 20 seconds, from the second look above. An orphaned comment in `App.tsx` ("The elements the running fill draws ...", with no code under it) gave its place to the new state.
