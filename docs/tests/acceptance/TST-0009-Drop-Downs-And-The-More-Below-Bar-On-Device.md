---
type: "[[test]]"
id: TST-0009
title: "Drop-downs and the More below bar on a Supernote"
status: active
owner: user:edwin
created: 2026-12-19
updated: 2026-12-28
source: ["Edwin, 2026-12-19: \"Read /Users/Edwin/Dev/repos/supernote-plugins-common/docs/reference/REF-0009-Screen-Sizes-And-The-Supernote-Models.md (\"More below\") and REF-0008-Screens-Shared-By-The-Plugins.md (\"The drop-down\") in the same folder. Give the \"More below\" bar its top line, then copy src/DropDown.tsx and its test from supernote-composition-guides and use it for Preset, Pattern, Angle and Reach.\"","supernote-plugins-common REF-0009 Screen sizes and the Supernote models, \"The rule: on a smaller screen a page may scroll\" (/Users/Edwin/Dev/repos/supernote-plugins-common/docs/reference/REF-0009-Screen-Sizes-And-The-Supernote-Models.md)","supernote-plugins-common REF-0008 Screens shared by the plugins, \"The drop-down: one value from a list, picked in place\" (/Users/Edwin/Dev/repos/supernote-plugins-common/docs/reference/REF-0008-Screens-Shared-By-The-Plugins.md)"]
scope: feature
level: acceptance
entrypoint: "Shape tone and Edge tone lasso buttons, then the Tone and Shading pages"
command: ""
last_verified: ""
covers: ["[[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]]"]
issues: []
tasks: ["[[TASK-0065-A-Black-Line-Along-The-Top-Of-The-More-Below-Bar]]", "[[TASK-0066-Drop-Downs-For-Preset-Pattern-Angle-And-Reach]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0003-Line-Styles-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]", "[[TST-0005-Shadows-And-The-Light-On-Device]]"]
area: "The screen"
after: ["[[TST-0002-Tone-Fill-On-Device]]"]
---

# Drop-downs and the More below bar on a Supernote

## Purpose
Shows on the tablet that Preset, Pattern, Angle and Reach open a list in place and pick from it, and that the "▼ More below" bar has a black line along its top across the whole screen. It checks [[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]]: steps 1 to 9 check [[TASK-0066-Drop-Downs-For-Preset-Pattern-Angle-And-Reach]], and steps 10 to 13 check [[TASK-0065-A-Black-Line-Along-The-Top-Of-The-More-Below-Bar]].

## Setup
The first build with [[TASK-0065-A-Black-Line-Along-The-Top-Of-The-More-Below-Bar]] and [[TASK-0066-Drop-Downs-For-Preset-Pattern-Angle-And-Reach]] in it (1.0.3 or later) is in `MyStyle` and installed under Settings → Apps → Plugins. A note is open. On one page draw a closed outline about a third of the page wide and, away from it, an open curved line. The Supernote is on USB, so screenshots can be taken with `adb exec-out screencap -p > shot.png`.

Steps 10 to 13 need a list that runs past the bottom of the screen, and on the A5 X2 most Tone Fill pages fitted before the Sample row grew to two squares ([[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]]). A page that scrolls on the A5 X2 by itself can serve. Otherwise they make the screen the Nomad's size for a while with `adb shell wm size 1404x1872`, and put it back with `adb shell wm size reset`. Run them only if Edwin agrees to that change on his tablet ([[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]], open question 2); otherwise record them as not run.

## Steps
1. Lasso the outline, tap "Shape tone" and open the Tone page. Look at the Preset, Pattern and Angle rows.
2. Tap the Pattern box. Look at where the list opens and at the tick. Take a screenshot.
3. Tap Dots.
4. Tap the Pattern box again, then tap the sample, outside the list.
5. Tap the Angle box. While its list is open, tap the Pattern box.
6. Pick Solid from Pattern. Tap the Angle box.
7. Pick Etching from Preset. Then set Hand to Loose with its button and look at the Preset box. Tap the Preset box and look at the list.
8. Go back and open the Shading page. Set Shading to Flat. Tap the Reach box and pick All. Then set Shading to None and tap the Reach box.
9. Close the screen. Lasso the curved line, tap "Edge tone" and open the Tone page. Pick Etching from Preset, then tap the Pattern box and pick Strokes.
10. Only with Edwin's agreement: run `adb shell wm size 1404x1872`. Open Edge tone's Tone page again and pick Lines from Pattern, so Angle is not greyed out. Take a screenshot while "▼ More below" shows.
11. Scroll the list slowly to its end and stop.
12. Scroll back so the Angle row sits just above the bar, and tap the Angle box.
13. Run `adb shell wm size reset` and check that the Supernote's own screens look as before.

## Expect
1. Each of the three rows shows one box at the right with the chosen value's name and ▾, in place of buttons: Preset "Plain", Pattern "Lines" and Angle "45°" at the defaults, or what was last chosen. The rows may need scrolling under the Sample row, with "▼ More below".
2. The list opens over the page, under the Pattern box, right-aligned with it, with six patterns: Lines, Crossed, Dots, Solid, Along, Layered. The current one has a round black tick. The rows under it are hidden behind the list, not pushed down.
3. The list closes, the box reads "Dots", and the sample shows dots.
4. The list opens and closes again, and Pattern still reads "Dots". Nothing else on the page changed.
5. The Angle list closes and nothing changes. The Pattern list does not open with that tap: only one list is ever open.
6. Angle is greyed out and its box opens nothing.
7. After Etching, Pattern reads "Layered". After Hand Loose the Preset box shows no name, and its list shows Plain, Clean lines, Etching and Loose pen with no tick.
8. Reach reads "All" and the sample changes with it. With Shading None, Reach is greyed out and its box opens nothing.
9. Pattern's list shows seven patterns, Strokes last. After Strokes, Preset still reads "Etching".
10. "▼ More below" sits in a white bar at the foot of the list. A black line runs along the bar's top from the left edge of the screen to the right edge. The rows' own lines stop short of both edges. No row's text shows through the bar.
11. At the end the bar is gone, a strip of empty room lies under the last row, and the last row is wholly in view.
12. The Angle list opens above the box, since there is no room for four choices below it. Its lowest choice is just above the box.
13. The Supernote's own screens are back at full size.

## Not this check
- What each pattern, preset or reach draws: [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]], [[TST-0004-Edge-Tone-On-Device]] and [[TST-0005-Shadows-And-The-Light-On-Device]].
- Where the list goes for each size of screen and each place of the box, and that a pick or a tap outside closes it: the copied unit test `__tests__/dropDown.test.tsx`.
- That the bar shows only while a row is hidden by more than 4 px: [[TST-0002-Tone-Fill-On-Device]], step 53.

## Evidence (fill after running)
- Step 4 as written, 2026-12-28, build 1.0.29 (versionCode 48), Edwin's tablet. Asked whether the open Pattern list closed when he tapped on the sample, with nothing else changing, Edwin: "yes".
- Steps 10 to 13 will not be run. Asked on 2026-12-28 whether the tablet may be set to the Nomad's screen size for a few minutes to check the line above "More below", Edwin: "no". The line has not been looked at on any tablet.
- Steps 1 to 9, 2026-12-24, 13:35 to 14:13, build 1.0.27 (versionCode 46), Edwin's tablet (1920 × 2560), the one walk of [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]], Edwin's answers with the recorded log. **Steps 1 to 9 held.** Edwin on walk step 4 (the lists, Etching and Hand Loose, Solid and Angle, Shading None and Reach): "yes, yes, yes, shading: yes". On walk step 11: "yes" four times. No screenshot was taken.
  - Steps 10 to 13 were not run. They set the tablet to the Nomad's screen size, which needs Edwin's word first.
