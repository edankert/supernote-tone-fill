---
type: "[[feature]]"
id: FEAT-0011
title: "Drop-downs for Preset, Pattern, Angle and Reach, and a line over More below"
status: done
phase:
owner: user:edwin
created: 2026-12-19
updated: 2026-12-28
source: ["Edwin, 2026-12-19: \"Read /Users/Edwin/Dev/repos/supernote-plugins-common/docs/reference/REF-0009-Screen-Sizes-And-The-Supernote-Models.md (\"More below\") and REF-0008-Screens-Shared-By-The-Plugins.md (\"The drop-down\") in the same folder. Give the \"More below\" bar its top line, then copy src/DropDown.tsx and its test from supernote-composition-guides and use it for Preset, Pattern, Angle and Reach.\"","supernote-plugins-common REF-0009 Screen sizes and the Supernote models, \"The rule: on a smaller screen a page may scroll\" (/Users/Edwin/Dev/repos/supernote-plugins-common/docs/reference/REF-0009-Screen-Sizes-And-The-Supernote-Models.md)","supernote-plugins-common REF-0008 Screens shared by the plugins, \"The drop-down: one value from a list, picked in place\" (/Users/Edwin/Dev/repos/supernote-plugins-common/docs/reference/REF-0008-Screens-Shared-By-The-Plugins.md)"]
goal: "Preset, Pattern, Angle and Reach each show their value in one box that opens a list, as in Edwin's other plugins, and the \"▼ More below\" bar has a black line along its top, so it no longer reads as a label lying on a row."
requirements: []
tasks: ["[[TASK-0065-A-Black-Line-Along-The-Top-Of-The-More-Below-Bar]]", "[[TASK-0066-Drop-Downs-For-Preset-Pattern-Angle-And-Reach]]", "[[TASK-0108-The-Findings-Of-The-Drop-Down-Review]]", "[[TASK-0116-The-More-Below-Bar-Has-Bold-Text-In-The-Middle]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: "model:claude-opus-5-6 (round 1: two reviewers; round 2: one)"
review_date: "2026-12-28"
review_verdict: "approved"
review_round: 2
related: ["[[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]]", "[[TASK-0038-Background-Covers-On-The-Shading-Page-And-A-List-That-Scrolls-To-Its-End]]", "[[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]]", "[[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]", "[[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0003-Line-Styles-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]"]
---

# Drop-downs for Preset, Pattern, Angle and Reach, and a line over More below

## Goal
Four rows of Tone Fill's pages stop being rows of buttons and become drop-downs: a box that shows the chosen value with ▾, and a tap opens the list of choices. They are Preset, Pattern and Angle on the Tone page and Reach on the Shading page. Separately, the "▼ More below" bar at the foot of a long list gets a black line along its top, across the whole screen.

Both changes bring Tone Fill in line with two rules Edwin set for all his plugins on 2026-12-19. They are written down in another repository, supernote-plugins-common: REF-0009 "Screen sizes and the Supernote models" holds the bar rule, and REF-0008 "Screens shared by the plugins" holds the drop-down rule. The paths are in `source`.

> [!quote] As asked (Edwin, 2026-12-19)
> Read /Users/Edwin/Dev/repos/supernote-plugins-common/docs/reference/REF-0009-Screen-Sizes-And-The-Supernote-Models.md ("More below") and REF-0008-Screens-Shared-By-The-Plugins.md ("The drop-down") in the same folder. Give the "More below" bar its top line, then copy src/DropDown.tsx and its test from supernote-composition-guides and use it for Preset, Pattern, Angle and Reach.

## Scope
In scope:
- **The line over "▼ More below"** ([[TASK-0065-A-Black-Line-Along-The-Top-Of-The-More-Below-Bar]]). Tone Fill already has the bar's 40 px of empty room under the last row, the 4 px tolerance and the position reads at the end of a scroll, all since [[TASK-0038-Background-Covers-On-The-Shading-Page-And-A-List-That-Scrolls-To-Its-End]]. Only the line is missing.
- **The drop-down** ([[TASK-0066-Drop-Downs-For-Preset-Pattern-Angle-And-Reach]]). Copy the shared file `src/DropDown.tsx` and its test unchanged from the Composition Guides repository, and use it for the Preset, Pattern, Angle and Reach rows, on both screens (Shape tone and Edge tone) where the row exists.
- **The tablet check** [[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]], walked in the sitting of the next build after both tasks land.

Out of scope:
- Rows of two or three buttons (Size, Hand, Toward the light, Shading, Boundary, Core, Close gaps, Inner shapes, Old tone, Shadow, Width). REF-0008 keeps them as buttons, because a drop-down costs two taps where a button costs one.
- The colour squares of Shade and Background, the Light pad, and the Layer page. REF-0008 keeps squares as squares and a page that does more than pick one value as a page.
- Any change to `src/DropDown.tsx` itself. A change to that file is made in Composition Guides first and copied back (REF-0008, "The file").
- A build. The main session builds; this change rides in the next build after it lands (1.0.3 if that build comes after both tasks; [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]] plans 1.0.3 as the build without the native comparison).

## Acceptance
- When a list is longer than its window and part of a row is hidden, "▼ More below" shows in a white bar with a black line along its top, running from the left edge of the screen to the right edge. The rows' own lines stop short of both edges. The sizes come from the shared look of [[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]] since build 1.0.23: the bar is 40 layout units high, the line 1 (about 2 px on the A5 X2), and the rows' lines stop 30 from each side. This feature first built them as 40, 2 and 28.
- At the end of a list the bar is gone, and nothing of the last row lies under where it was.
- Preset, Pattern and Angle on the Tone page, and Reach on the Shading page, each show one box with the chosen value's name and ▾, in the row's control column at the right. Shape tone's Pattern box offers six patterns; Edge tone's offers seven, with Strokes last.
- A tap on a box opens its list over the page, with a round tick on the current value. The list opens below the box, or above it when there is not enough room below.
- A tap on a choice sets it, closes the list, and changes the page as the button did before: a preset still sets Pattern, Hand and Toward the light; Edge tone's Pattern still keeps Strokes apart from Shape tone's pattern.
- A tap anywhere outside an open list closes it and changes nothing. Only one list is open at a time.
- A greyed-out row stays greyed out with its box, and a tap on that box opens nothing.
- After Hand or "Toward the light" is changed by hand, the Preset box shows no name, and its open list shows no tick (as the row of buttons showed no button black).
- `src/DropDown.tsx` and `__tests__/dropDown.test.tsx` are byte-identical to the shared copies (`cmp` prints nothing). The shared copy was in Composition Guides when this was built. Since 2026-12-22 it is in Perspective Guides, and `__tests__/shared-files.test.ts` fails when the copy here changes. No code, comment, README line or screen text names another plugin.
- `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Verification
The tablet check is [[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]].

- **The drop-downs:** steps 1 to 9 held on 2026-12-24 with build 1.0.27, and step 4 as written on 2026-12-28 with build 1.0.29.
- **The line over "▼ More below" was not looked at on a tablet** (steps 10 to 13). No page of Tone Fill is known to run past the bottom of the A5 X2, and on 2026-12-28 Edwin said "no" to setting the tablet to the Nomad's screen size for it. The line is drawn by `src/ListWindow.tsx`, the file the other plugins use too.

The full run of 2026-12-28 is the last line of [[TST-0001-Unit-Tests]]: 22 suites and 1106 tests, 0 failed, with `npx tsc --noEmit` and `npm run lint` clean.

## Review
**Round 1, 2026-12-28, on c624ef3: changes requested.** By two reviewers in a clean context (`model:claude-opus-5-6`), each with their own copy of the code. Both pressed the real rows on both screens and found no fault in what the user sees. Both refuted the same claim.

| Claim | Verdict | What follows |
| --- | --- | --- |
| [[TST-0001-Unit-Tests]] fails when the four rows are wired wrongly | refuted: with picks doing nothing or setting the wrong thing, and greyed rows taking taps, every behaviour test passed | Tests on the real pages, [[TASK-0108-The-Findings-Of-The-Drop-Down-Review]] |
| The same for the "▼ More below" bar | holds only because the shared file's hash changes; no test looked at the bar | Tests in the same task |
| The line over "▼ More below", and a list that opens upward | hold in the code and in a test that opened the real pages; not seen on a tablet | Edwin said "no" to the smaller screen size |
| Every other criterion and scope line | holds | |

Not followed up, all in the files shared with the other plugins:
- A tap on the white bar goes through to a control under it.
- A list cut short on a low screen does not show that more choices follow.
- The list keeps its place when a message above it grows by a line while it is open.

**Round 2, 2026-12-28, on c94f22a: approved.** One reviewer in a clean context (`model:claude-opus-5-6`) broke the rows, the greying and the bar in 20 ways. Each time at least one of the new tests failed.

## Findings
- **Impact analysis, 2026-12-19.** The project has no requirement notes, so the check read the features and acceptance checks that describe these rows. No rule conflicts with this feature. Checked: [[FEAT-0001-Tone-Fill-First-Version]] ([[TASK-0038-Background-Covers-On-The-Shading-Page-And-A-List-That-Scrolls-To-Its-End]], the bar), [[FEAT-0002-Line-Styles]] and [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]] ([[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]], when no preset is chosen), [[FEAT-0003-Edge-Tone]] ([[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]], seven patterns four to a row), [[FEAT-0004-Shadows-And-The-Light]] ([[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]], Reach), and [[FEAT-0008-Tone-Fill-1-0-1]] ([[TASK-0060-A-Back-Button-As-Big-As-Close]] also edits `App.tsx`, in the title bar, not these rows). What does change: four acceptance checks describe these rows as buttons, and two unit test names describe the Pattern buttons' layout. [[TASK-0066-Drop-Downs-For-Preset-Pattern-Angle-And-Reach]] rewrites them; the list is in its Steps.
- **Risk scan, 2026-12-19: no trigger applies.** No new package: `src/DropDown.tsx` imports only `react` and `react-native`, and its test imports `fs`, `path` and `react-test-renderer`, which is already a dev dependency at 19.0.0. No new setting, environment variable or build output path, and nothing runs longer. The one new hazard is two copies of a file drifting apart; REF-0008's `cmp` rule covers it.
- **Phase:** none. The project's current work has no phase, and this feature needs nothing from a later one.
- **No unit test rendered `App.tsx` on 2026-12-19.** (Since [[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]], `__tests__/screens.test.tsx` does.) The existing tests press no Preset, Pattern, Angle or Reach button by its name, so none needs rewriting to open a list first. The drop-down's own behaviour is tested by the copied `__tests__/dropDown.test.tsx`.

## Open questions
1. **What the Preset box says when no preset is chosen.** The shared drop-down shows an empty box when its value is not one of its choices. Default chosen: the empty box, with no tick in the open list. It matches the row of buttons, which showed no button black. A word such as "Own" in the box would need a change to `src/DropDown.tsx` in Composition Guides first (a text for "nothing chosen"), then the copy here.
2. **How to see the bar and a list opening upward on Edwin's tablet.** On the A5 X2 every Tone Fill page fits the screen ([[TST-0005-Shadows-And-The-Light-On-Device]], step 16), so "▼ More below" never shows, and no drop-down sits low enough to open upward. Default chosen: [[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]] makes those steps optional. They shrink the tablet's screen to the Nomad's size over USB with `adb shell wm size 1404x1872`, and put it back with `adb shell wm size reset`. They run only if Edwin agrees to that change on his tablet. **Edwin, 2026-12-28:** "no".

## Links
- Tasks: [[TASK-0065-A-Black-Line-Along-The-Top-Of-The-More-Below-Bar]], [[TASK-0066-Drop-Downs-For-Preset-Pattern-Angle-And-Reach]]
- Tablet check: [[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]]
- Plan: `plan/PLAN.md`
- Code: `App.tsx` (the Tone and Shading pages), `src/ListWindow.tsx` (the bar), `src/DropDown.tsx` (new), `__tests__/dropDown.test.tsx` (new), `src/plan.ts` (`choicesPerRow`, `EDGE_PATTERN_PER_ROW`)
