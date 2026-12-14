---
type: "[[change]]"
id: CHG-20261214-A-Fill-Asks-The-Tablet-To-Stay-Awake
title: "A fill asks the tablet to stay awake, and the texts name the switch \"No Load Shutdown\""
status: merged
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
source: ["Edwin, 2026-12-14: \"I don't like that fix ... can you review this fully again and make sure there is no way around this (is there a setting I can use to stop the supernote to go to sleep after x number of secs?)\"", "Edwin, 2026-12-14: \"how would a vibration pattern work? does the device vibrate now and again, that would not be a solution.\"", "Edwin, 2026-12-14: \"we can tell people to turn this off or make them aware that this can cause the plugin to go to sleep?\""]
commit: "1f2103c"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0035-A-Fill-Keeps-The-Tablet-Awake]]", "[[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]", "[[CHG-20261214-Sleep-Notice-And-Background]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# A fill asks the tablet to stay awake, and the texts name the switch "No Load Shutdown"

## Summary
If you used build 0.1.14, a fill in build 0.1.15 asks the tablet to stay awake, so a fill nobody touches should no longer stop when the tablet would have slept. The notice and the line after a fill now name the tablet's own switch for the sleep. Nothing of build 0.1.15 has run on the Supernote: it is copied to `MyStyle` and waits to be tried. The code is in commit 1f2103c; the commit field names it.

## What you see in 0.1.15
- **During a fill**, the plugin asks the tablet's vibration service to play one silent pattern as long as the fill should take (twice the expected time plus 30 s, between 60 s and 10 min). The tablet has no motor, so nothing is felt or heard. The service keeps the tablet awake while a pattern plays. The plugin asks again when less than 30 s of the pattern is left, and cancels the pattern when the fill ends, however it ends.
- **The sleep notice** now shows only when asking failed, or when the tablet slept during a fill all the same. Once it has slept during a fill, the notice shows for every later fill until the plugin's code is loaded again.
- **The notice reads**: "The tablet goes to sleep when it is not touched for 20 seconds, and the fill waits while it sleeps. Keep the pen near the screen, or switch off "No Load Shutdown" in the tablet's Settings, under Battery."
- **After a fill the tablet slept through**, the result line gets a second sentence: "To stop that, switch off "No Load Shutdown" in the tablet's Settings, under Battery."
- **The README** explains the switch and its cost: with it off the tablet stays awake between touches and uses more battery.
- **The device log** has "TFTIME awake: asked the vibration service to hold the tablet awake for <n> s", "TFTIME awake: asking failed: <message>", "TFTIME awake: released" and "TFTIME awake: release failed: <message>". A failed call never fails the fill.

## What is proven and what is not
Proven, by reading the tablet's code and its log on 2026-12-14:
- The sleep comes 20 s after the last touch, not about five as [[CHG-20261214-Sleep-Notice-And-Background]] says. The system value `persist.sys.idle-delay` is 20000, and only a touch resets the timer; a screen update does not.
- The switch "No Load Shutdown" sets that value to 20000 (on) or 0 (off), and at 0 no sleep timer starts. Edwin found the switch in the tablet's Settings himself.
- The vibration service holds a wake lock for the length of a pattern: the power service logged "ACQ *vibrator* (partial)" and "REL *vibrator*" around a 640 ms pattern, and the tablet has no motor ("vibratorOn command failed").
- 519 unit tests pass; `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.

Not proven:
- That the plugin host offers React Native's vibration module to a plugin, that the service accepts a pattern from the host, and that the wake lock keeps the tablet awake through a whole fill. A test from the USB shell was refused, which says nothing about the host.
- That the text "Battery" is what the page is called on the screen, and that a fill runs through with the switch off. Both are read from code.
- On the Mac's cable the tablet did not sleep at all in over an hour, so a fill with the cable in proves nothing. A wall charger is untried.

## How to test it
1. Switch "No Load Shutdown" on (Settings, Battery), the cable out. Run a fill of several hundred marks in 0.1.15 and leave the tablet alone. The line after the fill names no sleep.
2. If it names a sleep, switch the switch off and run the same fill again, cable out, tablet untouched. The line should name no sleep.
3. Plug the tablet in and read the log: `adb logcat -d -s ReactNativeJS | grep TFTIME`. Look for the "awake" lines and for any "sleep" line.

## Impact
- The notice under the bar of squares during a fill: new text, shown only when the hold failed or the tablet slept. The plugin has no `SUR-*` surface notes.
- The result line after a fill the tablet slept through: a second sentence names the switch.
- No new dependency or permission: `Vibration` is part of `react-native`, and the host holds the VIBRATE permission.
- Risk scan: the hold leans on two undocumented things and is unproven; [[RISK-0001-A-Fill-May-Take-Too-Long]] has the corrected sleep time and [[RISK-0002-Device-Calls-Not-Yet-Run]] has the new line. Battery cost is the hold's length at most, and 10 min after a crash.

## Verification
- `npx jest --runInBand`: 519 tests, 0 failed (513 before). Recorded on [[TST-0001-Unit-Tests]].
- Build 0.1.15 (versionCode 15) was made with `npm run build:plugin` and copied with `npm run install:device` (md5 677856114aa700cdb468a9c6c21033fe on both sides).

## Documentation Coverage (All Types Considered)
- features: not-applicable
- requirements: not-applicable
- tasks: updated
- issues: not-applicable
- tests: updated
- workflows: not-applicable
- decisions: not-applicable
- risks: updated
- changes: new
- snapshot: updated

## Follow-ups
- [ ] Edwin tries build 0.1.15 as in "How to test it"; [[TASK-0035-A-Fill-Keeps-The-Tablet-Awake]] stays `doing` until then.
