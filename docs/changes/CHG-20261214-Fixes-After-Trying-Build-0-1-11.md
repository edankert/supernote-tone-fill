---
type: "[[change]]"
id: CHG-20261214-Fixes-After-Trying-Build-0-1-11
title: "After build 0.1.11: presets stay chosen, each lasso item has its own picture, Repeat tone is gone, the samples show the light, a tap shows at once"
status: merged
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
source: ["Edwin, 2026-12-14, after trying build 0.1.11 on the Supernote: \"The logic is unclear now: we have style which (apart from plain which seems to work as intended) gets unset when you select different patterns\"", "Edwin, 2026-12-14: \"The sample does not look representative, when I change the light it does not change the sample direction. Review and suggest how to make this better\"", "Edwin, 2026-12-14: \"it takes significant amounts of time changing an option.\"", "Edwin, 2026-12-14: \"I don't think the shadow options are saved between opening of the page\"", "Edwin, 2026-12-14: \"Repeat icon also needs to be different (what does it repeat, edge or shape or both??) ... probably needs to be removed.\""]
commit: "bae8bfe"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]]", "[[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]", "[[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]", "[[TASK-0028-A-Tap-Answers-At-Once]]", "[[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# After build 0.1.11: presets stay chosen, each lasso item has its own picture, Repeat tone is gone, the samples show the light, a tap shows at once

## Summary
If you used build 0.1.11, five things look different in build 0.1.12. A preset stays chosen when you change the pattern. "Tone fill" and "Edge tone" each have their own picture in the lasso menu, and "Repeat tone" is gone. The sample boxes show a small scene that turns with the light. A tapped choice turns black at once. The device log says more. Nothing of build 0.1.12 has run on the Supernote yet: it is copied to `MyStyle` and waits to be tried. The code is in five commits (a963b26, c057818, 32e01f0, bcbe1c0 and bae8bfe); the commit field names the last.

What is not fixed is listed first below, because Edwin should not look for it:

- **Settings are still lost when the Supernote restarts the plugin.** The plugin API has no call that writes or reads a text of the plugin's own, so the settings live in memory only. [[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]] searched the docs and the library and built nothing. The new log lines will show whether the Supernote loaded the code again between two openings, which would explain what Edwin saw.
- **The fill itself is as slow as the device makes it.** The one fill in the device log took 36 s for 316 marks on a page of 5,931 elements, and 23 s of that was the Supernote inserting the marks. Nothing here changes it. Only the time shown on the screen is now closer: it says about 36 s for that fill, where build 0.1.11 said about 24 s.
- **The Fade page is unchanged.** Edwin's questions about the Shape list and the light wait for his answer to a suggestion (a Shading row with None, Flat and Form, and the light always available). It is on [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]], "Waiting for Edwin: the Fade page".

## What changed, in the order Edwin reported it

### A preset stays chosen when the pattern changes (Edge tone, Tone fill)
Edwin: "I think these presets are fine as long as they are identified as such and do not get cleared when the pattern changes." The first row of the Tone page is now named "Preset" on both screens. A tap on Plain, Clean lines, Etching or Loose pen sets Pattern, Hand and "Toward the light" as before, and the preset stays black while you change Pattern, Angle, Density, Size, Shade or anything on the Fade and Shadow pages. It goes only when you change Hand or "Toward the light" yourself. A tap on the value Hand already has changes nothing, so it keeps the preset. Both screens show the same preset. [[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]].

### The samples show the light (Edge tone, Tone fill)
Edwin: "The sample does not look representative, when I change the light it does not change the sample direction." The old Edge tone sample always drew tone under a level line, whatever the light, so it could not match the fill. Both samples are now drawn by the same code that draws the fill. See "Pictures" below.
- **Edge tone**: the outline of a ball and a short bent line, with tone on the side away from the light. A small sun mark sits on the side the light comes from. Turning the light, or changing Shadow, Width, Boundary or Core, changes the tone.
- **Tone fill**: a ball and a flat rectangle, each shaded by itself with the tone and its fade. The sun mark shows only when the fade is Lit.

[[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]].

### The end result matched the choices; the sample did not
Edwin: "the end result looks different to what was selected (can you recheck that the actual drawing uses the options selected?)" Fill draws the marks worked out from the options on the screen. It was the old Edge tone sample that ignored the light, so the result looked different from the sample. A unit test now checks that changing the light, Shadow, Width, Boundary or Core in Edge tone, and the light, Boundary, Reach or Core in Tone fill with Lit, changes the marks Fill draws. It also checks that the marks equal what the fill's own functions give.

### A picture for each lasso item, and Repeat tone is gone (both)
Edwin: "it needs its own distinct icon", and "Repeat icon also needs to be different ... probably needs to be removed." The lasso menu shows two items of this plugin. "Tone fill" has a circle with four slanted lines in it. "Edge tone" has an open line that bends, with short strokes along the inside of the bend. "Repeat tone" is removed, with its page and the code only it used, because nothing on the menu said whether it repeated Tone fill or Edge tone. The plugin's own icon is unchanged. Because a Supernote might still hold the old button from build 0.1.11, the plugin asks it to drop button 101 each time its code loads and writes the answer to the log. [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]].

### A tap shows at once (both)
Edwin: "it takes significant amounts of time changing an option." Before, every tap worked out the whole fill before the screen could show the tapped choice. Now the tap only changes the setting, and the choice turns black in that draw. The tone maths runs afterwards, one piece at a time, and only the pieces the shown page needs. The Tone, Fade and Shadow pages work out only the sample. Fill stays off, with the line "Working out the tone…", until the marks match the settings on the screen, so it cannot draw old marks. A tap on Boundary or Core in Edge tone no longer finds the band again: on the Mac that took 29 ms before and 1.6 ms now. The Supernote's times are not measured. [[TASK-0028-A-Tap-Answers-At-Once]].

### The device log tells more
Lines start with `TFTIME`. One line when the plugin's code loads, with an id. One line at each opening, with the same id, how long ago the code loaded and all 23 settings. One line for each piece of work after a tap, and one "tap to result" line. Read them over USB with `adb logcat -d -s ReactNativeJS | grep TFTIME`. If the id differs between two openings, the Supernote loaded the code again and the settings started from the defaults.

## Pictures

Both are made on the Mac by the plugin's own code or from its own files, not on the Supernote.

### The samples at several lights and settings
Build 0.1.11's samples beside the new ones, at several lights and settings, made by the real code ([[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]).

![Both samples at several lights and settings, beside build 0.1.11's](../images/samples-after-device-run.png)

### The two lasso pictures
"Tone fill" first, then "Edge tone", at 144 px (the 3x size; the menu uses 48 px). Copies of `assets/icon-tone-fill@3x.png` and `assets/icon-edge-tone@3x.png`.

![The Tone fill lasso picture: a circle with four slanted lines](../images/lasso-icon-tone-fill.png)

![The Edge tone lasso picture: a bent line with short strokes along its inside](../images/lasso-icon-edge-tone.png)

## Impact
- Both screens' Tone page: the first row is "Preset" and a tapped preset stays chosen. The plugin has no `SUR-*` surface notes.
- Edge tone's and Tone fill's main screens and their sample boxes: a small scene with a sun mark replaces the old sample. A tapped choice turns black at once, and Fill waits with "Working out the tone…" until the marks are ready. The Tone, Fade and Shadow pages tell you the fill's size is worked out on going back.
- The lasso menu: two items, each with its own picture. "Repeat tone" is gone, and the Repeat page with it.
- The time shown above Fill uses the fill of 2026-12-14 (11 s plus 0.0784 s a mark).
- No new device call for drawing. `index.js` calls `unregisterButton(101)` once at load.
- Risk scan: no new dependency, permission, environment variable or path; [[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]] added no storage. [[RISK-0001-A-Fill-May-Take-Too-Long]] got the measured fill of 2026-12-14 and the new cost figures; [[RISK-0002-Device-Calls-Not-Yet-Run]] got what the device calls did.

## Verification
- `npm test`: 4 suites, 473 tests, 0 failed (451 before the feature; 462 after TASK-0025, 448 after TASK-0026 when 18 Repeat tone tests went and 4 came, 460 after TASK-0027, 473 after TASK-0028, 473 after TASK-0029). `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0. Recorded on [[TST-0001-Unit-Tests]].
- Build 0.1.12 (versionCode 12) was made with `npm run build:plugin`. The package holds the two new pictures in its three drawable folders. It was copied to `MyStyle` on the Supernote on 2026-12-14 with `npm run install:device` (md5 047646848af851480decf74f4f586edf on both sides) and replaces build 0.1.11 there.

## Not proven
Nothing of build 0.1.12 has run on the Supernote, so the five tasks and [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]] stay `doing`. Open on the device: that the Preset row stays black while Pattern changes; that both samples turn with the light and look clear; that the two pictures are easy to tell apart at 48 px in the lasso menu and that button 101 is gone; that a tap shows at once; and what the log lines say about reloads. The steps are in [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]], [[TST-0004-Edge-Tone-On-Device]] and [[TST-0005-Shadows-And-The-Light-On-Device]], not run.

## Documentation Coverage (All Types Considered)
- features: updated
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
- [ ] Edwin tries build 0.1.12 from `MyStyle`, and the coordinator reads the device log over USB afterwards (lines starting `TFTIME`).
- [ ] Open questions for Edwin, none blocking: (a) the Fade page suggestion; (b) Repeat tone was removed on his "probably needs to be removed"; (c) the samples were built from the coordinator's suggestion without his go; (d) should "Tone fill" be renamed "Shape tone", his word for it.
