---
type: "[[change]]"
id: CHG-20261214-Edge-Tone-Background-And-The-Hold-Seen-Working
title: "Edge tone's Tone page has a Background row, and the tablet's keep-awake was seen working"
status: merged
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
source: ["Edwin, 2026-12-14: \"The background fills the whole shape is this correct, it probably is for the shape fill (although it might be a nice option, shade only) but don't we need a background option for the edge fill as well? Btw. the fix seems to work. Can you read the logs and update the other plugins with the same fix?\""]
commit: "4ace334"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0036-A-Background-Under-The-Band-Of-Edge-Tone]]", "[[TASK-0035-A-Fill-Keeps-The-Tablet-Awake]]", "[[TASK-0034-A-Background-Colour-Under-The-Marks]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]", "[[CHG-20261214-A-Fill-Asks-The-Tablet-To-Stay-Awake]]", "[[CHG-20261214-Sleep-Notice-And-Background]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# Edge tone's Tone page has a Background row, and the tablet's keep-awake was seen working

## Summary
If you used build 0.1.15, Edge tone's Tone page in build 0.1.16 has a Background row, and a fill draws the band solid in that colour before the pattern's marks. Separately, Edwin's three fills in build 0.1.15 showed that the keep-awake works on the tablet. Nothing of build 0.1.16 has run on the Supernote: it is copied to `MyStyle` and waits to be tried. The code is in commit 4ace334 (TASK-0036); the commit field names it. The version raise (0.1.15 to 0.1.16) is committed with this note.

## What you see in 0.1.16
- **Edge tone's Tone page** shows Background under Shade, with the same five squares as Shape tone (None, White, Light grey, Dark grey, Black), starting on None. Shape tone and Edge tone share the setting, as they share Shade.
- **A fill with a colour chosen** first draws the band (the strip along the lassoed line that Edge tone shades) solid in that colour, over its full width, then the pattern's marks over it. White marks on a grey band, or light marks on a dark band, now take one fill, not two.
- **Where the band lies** follows Width, the side and the light's rules for form and cast shadows. Where the light leaves no band, there is no background. Density, Size, Hand, Angle and the fade do not thin the background out.
- **With Solid** and Strokes off, the row is greyed out, as in Shape tone. With Strokes on, the row works.
- **The texts.** The line above Fill counts the background's marks apart (for the sample's ball and bent line, "69 marks, 59 of them the background, about 16 seconds"). The main screen's Tone row names the background. The sample draws it under the marks.
- **Replace** removes the background's marks with the rest of the old tone.
- **The ink.** A White background stops at the line's ink, like White marks; other colours reach one cell under it.

Looking at the picture, two things may surprise you. The background's edge toward the light is a staircase of cells, where the pattern fades out softly. With the light at the top left, the pattern fades out well before the band's edge, so a strip of plain background lies on the lit side with no marks on it.

Not built: a choice in Shape tone to put the background under the shaded part only ("shade only"). It is an open question for Edwin: see the handoff of [[TASK-0004-Run-The-First-Build-On-A-Supernote]].

## The keep-awake of 0.1.15, seen working
Edwin ran three fills in build 0.1.15 with the USB cable out and "No Load Shutdown" on. The device log and the power service show:
- The vibration service's wake lock was held for each fill (117, 105 and 84 s).
- The kernel suspended only between the fills and 20 s after the last one, never during a fill.
- The last fill drew 1,097 lines in 83.7 s, and its last "fill:" line ends in "asleep 0 ms". That is 67.6 ms a line.
- The first insert call, of 50 marks, took 108.2 ms a mark; the second, of 1,047 marks, took 65.6 ms a mark. So a small group of marks is not cheaper per mark, and sending marks in small groups to make the progress bar more exact would cost time.

Edwin: "Btw. the fix seems to work." The same fix went into three other plugins of Edwin the same evening: perspective guides TASK-0070 (build 1.1.15 on the tablet), layer tools TASK-0007 (build 0.1.4 on the tablet) and figure guides TASK-0056 (committed, not built). None of the three has run on the tablet with it.

## Not yet tried
- Edge tone's background on the tablet: an Edge tone fill with a grey background and white marks, then Replace on it (steps 49 and 50 of [[TST-0002-Tone-Fill-On-Device]]). That the background's marks go in first and the pattern's marks are drawn over them is unproven ([[RISK-0002-Device-Calls-Not-Yet-Run]]).
- The keep-awake with the switch off, and on a wall charger: only the cable-out, switch-on case was run.
- The keep-awake in the other three plugins.

## Pictures

Made on the Mac by the plugin's own code, not on the Supernote ([[TASK-0036-A-Background-Under-The-Band-Of-Edge-Tone]]). Lines, Dots and Strokes in Shade Black and White over the five backgrounds, with the light at the top left and at Front.

![Edge tone's band with Lines, Dots and Strokes in Black and in White over each of the five backgrounds, with the light at the top left and at Front](../images/edge-background.png)

## Impact
- Edge tone's Tone page: a Background row under Shade, with five squares. The plugin has no `SUR-*` surface notes.
- Edge tone's main screen: the line above Fill counts the background's marks, and the Tone row names the background.
- Edge tone's sample draws the background under its marks.
- No new dependency, permission, environment variable or path. Risk scan: none of the triggers applies; a background adds marks to a fill, which [[RISK-0001-A-Fill-May-Take-Too-Long]] covers through the cost line.

## Verification
- `npx jest --runInBand`: 528 tests passed, 0 failed (519 before). `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` clean. Recorded on [[TST-0001-Unit-Tests]].
- Build 0.1.16 (versionCode 16) was made with `npm run build:plugin` and copied to `MyStyle` with `npm run install:device` (md5 c4739d706be4e599274c536ae2f7eb0c on both sides).

## Not proven
Nothing of build 0.1.16 has run on the Supernote, so [[TASK-0036-A-Background-Under-The-Band-Of-Edge-Tone]] stays `doing`. [[TASK-0035-A-Fill-Keeps-The-Tablet-Awake]] has its device box met, but stays `doing` because [[TST-0002-Tone-Fill-On-Device]] as a whole is not settled.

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
- [ ] Edwin tries build 0.1.16 from `MyStyle` (steps 49 and 50), and the coordinator reads the device log over USB afterwards.
- [ ] Edwin answers whether Shape tone should get a "shade only" choice.
