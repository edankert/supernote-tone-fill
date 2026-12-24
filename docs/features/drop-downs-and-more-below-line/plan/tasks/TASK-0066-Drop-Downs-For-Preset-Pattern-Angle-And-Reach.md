---
type: "[[task]]"
id: TASK-0066
title: "Drop-downs for Preset, Pattern, Angle and Reach"
status: done
phase:
owner: unassigned
created: 2026-12-19
updated: 2026-12-24
source: ["Edwin, 2026-12-19: \"Read /Users/Edwin/Dev/repos/supernote-plugins-common/docs/reference/REF-0009-Screen-Sizes-And-The-Supernote-Models.md (\"More below\") and REF-0008-Screens-Shared-By-The-Plugins.md (\"The drop-down\") in the same folder. Give the \"More below\" bar its top line, then copy src/DropDown.tsx and its test from supernote-composition-guides and use it for Preset, Pattern, Angle and Reach.\"","supernote-plugins-common REF-0008 Screens shared by the plugins, \"The drop-down: one value from a list, picked in place\" (/Users/Edwin/Dev/repos/supernote-plugins-common/docs/reference/REF-0008-Screens-Shared-By-The-Plugins.md)"]
parent: "[[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]]"
effort: "M"
due: ""
depends: []
blocks: []
related: ["[[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]]", "[[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]", "[[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0003-Line-Styles-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]]"]
---

# Drop-downs for Preset, Pattern, Angle and Reach

Four rows stop being rows of buttons. Preset, Pattern and Angle on the Tone page, and Reach on the Shading page, each show one box with the chosen value and ▾; a tap opens the list of choices over the page. The control is a shared file, `src/DropDown.tsx`, copied unchanged from the Composition Guides repository with its test.

The rule is supernote-plugins-common REF-0008, "The drop-down: one value from a list, picked in place" (path in `source`). It makes a row a drop-down when it has four or more buttons with words, of which one is chosen, and it names these four rows for Tone Fill.

## What the drop-down does
- A box with the chosen value's name and ▾. A tap opens the list over the page, with a round black tick on the current value.
- A tap on a choice picks it and closes the list. A tap anywhere else closes it and changes nothing. Only one list is open at a time.
- The list opens below the box, or above it when there is not enough room below, right-aligned with the box. It scrolls when it is taller than the space. Each choice is 64 high (`CHOICE_HEIGHT`).
- The list is drawn by `DropDownHost`, which must wrap the whole page. Without a host the list opens inside its row and pushes the rows below down.
- When `value` is not one of the `choices`, the box shows no name and the list shows no tick (`chosen` is -1 in `DropDown`).
- The control's `accessibilityLabel` is the row's `name`; each choice's is its label.

## Definition of Done
- [x] `src/DropDown.tsx` (193 lines) and `__tests__/dropDown.test.tsx` (194 lines) are copied from `/Users/Edwin/Dev/repos/supernote-composition-guides/`, unchanged. `cmp` against both originals prints nothing. Record the originals' SHA-1 here: on 2026-12-19 they were `2c6bc66db4a5d546a934fb1c9a582a0b00b8d451` (DropDown.tsx) and `6f75ce0905bc003d9346bdee26b6e930b844590a` (dropDown.test.tsx), uncommitted in that repository. If they differ when you copy, copy the current files and record the new SHA-1s. If the copy needs a change to work here, stop: the change is made in Composition Guides first (REF-0008, "The file"), which is outside this repository, so it goes to Edwin as a question.
- [x] The copied test passes here. Tone Fill has what it needs: `react-test-renderer` 19.0.0, the jest preset `react-native`, and `testPathIgnorePatterns` that skip only `/node_modules/` and `/tools/`. The test's last case checks that `src/DropDown.tsx` contains none of the words guide, panel or spiral; that stays true because the file is not changed.
- [x] The Tone page and the Shading page (`subPage === 'tone'`, about line 949, and `subPage === 'fade'`, about line 985 of `App.tsx`) are each wrapped in `DropDownHost`, outside their `styles.container` view, so the list can lie over the sample, the title bar and the footer. Wrapping the other pages too is allowed if it is simpler.
- [x] **Preset** (both screens). Today: `choiceRow('style', STYLE_CHOICES, settings.preset, …)`. Edge tone's pick runs inside `oneTap(tapScope.current, Date.now(), …)` and calls `pickPreset(v)` and `changeEdge({strokes: applyEdgeStyle({pattern, hand, towardLight}, edge.strokes, v).strokes})`; Shape tone's calls `pickPreset`. The drop-down's `onChange` does exactly the same. `settings.preset` can be null: no preset is shown as chosen after Hand or "Toward the light" was changed by hand ([[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]]). Pass the null through as `value`, so the box shows no name and the list no tick (the default of [[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]], open question 1). Do not add a choice for "none": it would become something a user can pick.
- [x] **Pattern.** Edge tone: today `choiceRow('pattern', EDGE_PATTERN_CHOICES, shownPattern, …)`, whose pick runs inside `oneTap` and calls `pickEdgePattern(v)`, then `change(picked.settings)` and `changeEdge({strokes: picked.strokes})`. Shape tone: `choiceRow('pattern', PATTERN_CHOICES, settings.pattern, v => change({pattern: v}))`. Keep both picks as they are. Edge tone's list shows seven patterns with Strokes last; Shape tone's shows six.
- [x] **Angle** (both screens). Today `choiceRow('angle', ANGLE_CHOICES, settings.angle, v => change({angle: v}))`; the labels are 0°, 45°, 90° and 135°.
- [x] **Reach** (Shading page). Today `fadePageRow('reach', choiceGroup(REACH_CHOICES, reach, v => change({reach: v})))`; the control becomes `<DropDown name={FADE_ROW_NAMES.reach} …>` inside the same `fadePageRow`, so it keeps its name, text and greying (`fadeRowApplies`).
- [x] Each of the four rows keeps its name, its description and its greying. For the Tone page rows that means a helper beside `choiceRow` (about line 735) that builds the same `SettingRow` (`name={ROW_NAMES[key]}`, `description={rowDescription(kind, key)}`, `dim={!rowApplies(kind, shownPattern, key, fadeShape, boundary)}`) with `DropDown name={ROW_NAMES[key]}` as its control. A greyed-out `SettingRow` already sets `pointerEvents="none"` and the faded look, so its box takes no tap; check that this still holds with the drop-down inside.
- [x] `DropDown`'s `choices` take each `value` and `label` from the existing lists in `src/plan.ts` (`STYLE_CHOICES`, `PATTERN_CHOICES`, `EDGE_PATTERN_CHOICES`, `ANGLE_CHOICES`, `REACH_CHOICES`). No choice, label or row text changes.
- [x] The Pattern row was the only row that needed buttons in two rows. If, after the change, nothing in `App.tsx` needs more than four buttons in a row, remove `EDGE_PATTERN_PER_ROW` and `choicesPerRow` from `src/plan.ts` and the two-row path of `choiceGroup`. Keep `choiceRows` only if something still uses it. Rewrite their unit tests in `__tests__/plan.test.ts` to the new layout: 'is the sixth choice of the Pattern row, which then lays its choices out in two rows of three' (about line 1332) and 'lays its seven patterns out four to a row, so its Tone page has two rows of pattern buttons as Shape tone has' (about line 2153). Keep what they check about the choices themselves (Layered is sixth; Strokes is seventh in Edge tone).
- [x] The acceptance checks that describe these rows as buttons say what the tablet will show: [[TST-0002-Tone-Fill-On-Device]] Expect 24 ("the Pattern row shows five buttons in two rows of three"); [[TST-0003-Line-Styles-On-Device]] Expect 6 ("six choices in two rows of three") and step 9 with Expect 9 ("its four buttons side by side", "tap each preset", "The tapped preset shows black", "no preset shows black"), plus the unit test name quoted under step 6; [[TST-0004-Edge-Tone-On-Device]] Expect 1 ("seven patterns four to a row") and the unit test name quoted under step 1.
- [x] The README's lines on Preset (about line 86, "A tap on a preset sets …") and on Pattern and Reach say "pick" where a list now opens, if they speak of tapping buttons. The README names no other plugin.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass. Record the counts before and after here.

## Acceptance checks reopened
- [[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]]: the new check for these four rows and the bar.
- [[TST-0003-Line-Styles-On-Device]] step 9: the Preset row is now a drop-down.
- [[TST-0002-Tone-Fill-On-Device]] step 24 and [[TST-0004-Edge-Tone-On-Device]] step 1: the Pattern row is now one box.

## Notes
- **Reference use.** In Composition Guides, `src/GuidePage.tsx` puts `DropDown name={name} value={value} choices={choices} onChange={set}` in a row and wraps the page in `DropDownHost`. Its `App.tsx` Line width row passes `DropDown name="Line width" value={width.size} choices={LINE_WIDTH_CHOICES} onChange={…}`, and wraps the screen in `DropDownHost`.
- **Types.** `DropDown<T>` takes `value: T` and `choices: DropDownChoice<T>[]` (`{value, label}`). For Preset, `T` is `Style | null`. The `onChange` should ignore a null, which never comes from the list since no choice has it.
- **Tests that press these buttons.** None. No test in `__tests__/` renders `App.tsx`; the screen's choices and texts are tested through `src/plan.ts`. A test that renders a page and picks from a list is welcome but not required.
- **Where the size of a pick matters.** A pick in Edge tone runs inside `oneTap`, which drops a second tap within a short time. A list pick is a single tap, so keep the wrapping.
- **Words.** Code, comments, the README and screen texts never name another plugin (project rule, CLAUDE.md). "Composition Guides" belongs in this note only. The Supernote has no shape tool; its feature is "Smart Straight Line".
- **Done in code, 2026-12-19.** `src/DropDown.tsx` and `__tests__/dropDown.test.tsx` copied byte for byte from Composition Guides; `cmp` printed nothing for both. SHA-1 of the originals and the copies: `2c6bc66db4a5d546a934fb1c9a582a0b00b8d451` (DropDown.tsx) and `6f75ce0905bc003d9346bdee26b6e930b844590a` (dropDown.test.tsx), the same as on 2026-12-19 morning.
- **How the rows were built.** A new helper `dropDownRow` in `App.tsx` beside `choiceRow` builds the same `SettingRow` (name, text, `dim`) with a `DropDown` as its control; Preset, Pattern and Angle on both screens use it, and Reach on the Shading page puts `DropDown` inside `fadePageRow`. The Tone and Shading pages are wrapped in `DropDownHost`. Preset passes its null through as `value` (empty box, no tick); `onChange` ignores a null. The Edge tone picks keep their `oneTap` wrapping. A dimmed row is still a `SettingRow` with `pointerEvents="none"`, so its box takes no tap (checked in the code only; the tablet check confirms it).
- **Removed.** Nothing needs more than four buttons in a row any more, so `EDGE_PATTERN_PER_ROW`, `CHOICES_PER_ROW`, `MAX_CHOICES_IN_ONE_ROW`, `choicesPerRow` and `choiceRows` are gone from `src/plan.ts`, and `choiceGroup` has one path. Two unit tests were renamed and rewritten to check the choice lists (Strokes last in Edge tone; every button row has at most four choices); three other tests lost a `choiceRows` line that only re-checked the same lists.
- **Counts.** `npm test`: 712 passed before (726 less the 14 copied drop-down tests), 726 passed after, 11 suites. `npx tsc --noEmit` and `npm run lint` clean.
- **Docs.** TST-0002 Expect 24, TST-0003 steps 6 and 9 with their Expects and the quoted test name, TST-0004 Expect 1 and the quoted test name, and the README's Preset and Pattern lines now describe lists. The README's Reach line did not speak of tapping buttons, so it is unchanged.

## Close-out, 2026-12-24
[[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]] steps 1 to 9 held on the walk on build 1.0.27, 2026-12-24.
