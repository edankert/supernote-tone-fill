---
type: "[[task]]"
id: TASK-0025
title: "Presets stay chosen when the pattern changes: the Style row becomes the Preset row"
status: doing
phase: 
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
source: ["Edwin, 2026-12-14, after trying build 0.1.11, on Edge tone: \"The logic is unclear now: we have style which (apart from plain which seems to work as intended) gets unset when you select different patterns (even though the patterns seem different for these styles) I think these presets are fine as long as they are identified as such and do not get cleared when the pattern changes.\""]
parent: "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"
effort: "S"
due: ""
depends: []
blocks: ["[[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]"]
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[FEAT-0003-Edge-Tone]]", "[[FEAT-0004-Shadows-And-The-Light]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0003-Line-Styles-On-Device]]"]
---

# Presets stay chosen when the pattern changes: the Style row becomes the Preset row

The first row of the Tone page is renamed "Preset" on both screens. A tapped preset stays shown as chosen when Pattern changes, and is cleared when Hand or "Toward the light" is changed by hand. The row's text says it is a preset and what it sets.

Edwin's words are in `source`. Today a style shows as chosen only while Pattern, Hand and "Toward the light" all equal its values, so picking another pattern clears every style but Plain. He wants presets that are "identified as such and do not get cleared when the pattern changes". This is the first task of [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]].

Files: `src/plan.ts`, `__tests__/plan.test.ts`, `App.tsx`, the README ("**Style.**" under the Tone page), [[FEAT-0002-Line-Styles]] (its Scope item 3, its Acceptance line on the Style row, and any other sentence that says when a style shows as chosen), and [[TST-0003-Line-Styles-On-Device]] (step 9 and Expect 9).

Constraints (from [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]], "Constraints every task carries"): only the coordinator builds, with `npm run build:plugin` (never `./buildPlugin.sh` alone), at this task's close-out, copies it with `npm run install:device` and tells Edwin the version. Other plugins and artists are named only in notes under `docs/`: not in the README, the code, its comments or the screen texts. The Supernote's feature for straight lines is "Smart Straight Line"; never write "shape tool". No temporary scripts in the repo: a picture or a measurement is made by a script outside the repo that imports the real code. Every new or changed row text is within `ROW_DESCRIPTION_MAX` (85 characters) in `src/plan.ts`, with a unit test that says so.

## What the code does today
All in `src/plan.ts` unless said otherwise.
- `STYLE_CHOICES` lists Plain, Clean lines, Etching and Loose pen, each with the Pattern (null for Plain), Hand and "Toward the light" it sets.
- `applyStyle(settings, style)` sets the three rows; Plain keeps the pattern. `applyEdgeStyle(settings, strokes, style)` does the same in Edge tone and keeps Strokes only for Plain.
- `styleOf(settings)` gives the style whose Pattern, Hand and "Toward the light" all equal the settings, or null. Plain matches any pattern with Even and Stops.
- `ROW_NAMES.style` is 'Style'. `ROW_DESCRIPTIONS.style` is "One tap sets Pattern, Hand and Toward the light. Density, Size, Shade and Fade stay."
- In `App.tsx` the Tone page shows `choiceRow('style', STYLE_CHOICES, styleOf(...), ...)`, for Edge tone with `applyEdgeStyle` and for Tone fill with `applyStyle`.

## The behaviour
1. `ROW_NAMES.style` becomes "Preset" on both screens. The internal names (`style`, `Style`, `STYLE_CHOICES`) may stay.
2. The row's text becomes "A preset: one tap sets Pattern, Hand and Toward the light. Plain keeps the pattern." (83 characters).
3. A tap on a preset sets Pattern, Hand and "Toward the light" as today (`applyStyle`, `applyEdgeStyle`), and the tapped preset shows as chosen.
4. The chosen preset stays chosen when Pattern changes, on both screens. In Edge tone that includes picking Strokes or leaving it.
5. A change of Hand or of "Toward the light" by hand clears the chosen preset, so no preset shows as chosen. A tap on a preset is not such a change.
6. Changes of any other row (Angle, Density, Size, Shade, the fade, the Shadow page) leave the chosen preset as it is.
7. Edge tone's Strokes flag behaves as today: a preset that sets a pattern leaves Strokes, Plain keeps it.
8. The settings start with Plain chosen, as today: the defaults are Even and Stops.
9. The chosen preset is remembered with the other shared settings (`rememberedSettings`), so both screens show the same one.

## Why the preset is remembered
The coordinator's brief said: a preset shows as chosen while Hand and "Toward the light" equal its values, whatever the pattern, and changing Hand or "Toward the light" by hand still clears it. Those two sentences disagree. The four presets use four of the six pairs of Hand and "Toward the light": Even and Stops is Plain, Steady and Breaks up is Clean lines, Steady and Stops is Etching, Loose and Breaks up is Loose pen. So by matching, changing Hand from Even to Steady with Plain chosen would show Etching as chosen, not clear it. Changing Hand from Steady to Loose with Clean lines chosen would show Loose pen.

So the chosen preset is a setting of its own (planner's choice):
- `ToneSettings` gets `preset: Style | null`, default `'plain'`, in `DEFAULT_SETTINGS`.
- `applyStyle` and `applyEdgeStyle` set it to the tapped preset.
- One function in `src/plan.ts` applies a change of a Tone page row and clears `preset` when the row is Hand or "Toward the light"; for every other row it leaves `preset` alone. `App.tsx` uses it for every Tone page row instead of setting the row directly.
- The row shows `settings.preset` as chosen. `styleOf` goes if nothing else uses it; its tests go with it.

This gives exactly the behaviour of steps 3 to 6. It differs from matching in one visible way: setting Hand and "Toward the light" by hand to a preset's values does not show that preset as chosen.

## Definition of Done
- [x] Unit tests in `__tests__/plan.test.ts`, in a describe block named for this task: the row's name "Preset" and its text, within `ROW_DESCRIPTION_MAX`; each preset's tap sets its three rows and is chosen; with each preset chosen, each pattern change keeps it (Tone fill's six patterns, and Strokes in Edge tone); a change of Hand clears it; a change of "Toward the light" clears it; a change of Angle, Density, Size, Shade and the fade keeps it; Plain is chosen at the defaults; Strokes after each preset as step 7 says. Evidence: the block "Presets stay chosen when the pattern changes (TASK-0025)", 11 tests, all passing.
- [x] Existing tests of the Style row that check matching by all three rows (`styleOf`, the "Style row" describe block) are rewritten to the new rule, and each is named in the Outcome. No other existing test changes. Evidence: the Outcome lists them; four tests outside that block changed too, because they pin the row's old name, its old text or the full default settings (named in the Outcome).
- [x] `App.tsx` shows the Preset row with the chosen preset as step 3 to 6 say, on both screens. Evidence: the row reads `settings.preset`; a tap goes through `applyStyle` and every other change through `changeRows`; the changed paths were read twice and `npx tsc --noEmit` is clean. The device check is [[TST-0003-Line-Styles-On-Device]] step 9.
- [x] The README's "**Style.**" paragraph is renamed "**Preset.**" and says when a preset shows as chosen. [[FEAT-0002-Line-Styles]]'s sentences on the Style row say the same, with a link to this task.
- [x] [[TST-0003-Line-Styles-On-Device]] step 9 and Expect 9 say what the device shows now: the row is named Preset; after Etching, changing Pattern keeps Etching chosen; after Hand Loose no preset is chosen, and after Hand Even none is chosen either (it was Plain before).
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after.
- [x] `App.tsx` has no automated test (the project has none for the screen). The Outcome says what only the device can show.

## Outcome
The first row of the Tone page is now named "Preset" on both screens, and a tapped preset stays chosen until Hand or "Toward the light" is changed by hand. Built 2026-12-14; not yet run on the device.

**When a preset shows as chosen.** The chosen preset is a setting of its own, `preset` in `ToneSettings` (`src/plan.ts`), `'plain'` in `DEFAULT_SETTINGS`. A tap on a preset sets it (`applyStyle`, and `applyEdgeStyle` through it). Every other change on either screen goes through one function, `changeRows(settings, patch)`. It sets `preset` to null when the patch gives Hand or "Toward the light" a value different from the one it has. Any other row leaves `preset` as it is: Pattern (Strokes included), Angle, Density, Size, Shade, the Fade page, the Shadow page and the main screen's rows. `styleOf` is removed; nothing else used it. The preset is part of the remembered settings, so both screens show the same one.

**Readings chosen.**
- A tap on Hand or "Toward the light" on the value it already has is not a change, so it keeps the preset. The note says "a change of Hand"; a tap that changes nothing is read as no change.
- `changeRows` is used for every row on every page, not only the Tone page. The rows outside the Tone page never clear the preset, so the result is the same as the note's step 6; one path for every change is simpler to read in `App.tsx`.
- Edge tone's Preset row text is now the same as Tone fill's (`EDGE_ROW_DESCRIPTIONS.style` is `ROW_DESCRIPTIONS.style`), as "on both screens" asks. The new text names no Fade, so it is true for Edge tone too.

**Files.** `src/plan.ts`, `App.tsx`, `__tests__/plan.test.ts`, `README.md`, [[FEAT-0002-Line-Styles]] (Scope item 3 and the Acceptance line), [[FEAT-0001-Tone-Fill-First-Version]] (the Style line of the Tone page table, which said the row shows the style the settings match; not listed in this note, changed because it was no longer true), and [[TST-0003-Line-Styles-On-Device]] (step 9 and Expect 9).

**Tests.** Before: 451 passing. After: 462 passing, 0 failing (`npm test`); `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0. New: the 11 tests of the block "Presets stay chosen when the pattern changes (TASK-0025)". Rewritten in the block "the Style row": "offers Plain, Clean lines, Etching and Loose pen" (name Preset); "sets exactly Pattern, Hand, "Toward the light" and the chosen preset" (expects `preset`); "keeps the pattern with Plain" (expects `preset`); "shows the style the settings match" became "shows the tapped preset as chosen, and none once Hand or "Toward the light" is changed by hand"; "never shows two styles as chosen" became "never shows two presets as chosen: the last one tapped is the one"; "is remembered through the rows it set" (expects `preset`). Rewritten elsewhere: in "Edge tone, the third lasso item (TASK-0021)", "keeps Strokes apart from the shared Pattern" (its `applyEdgeStyle` results carry `preset`, and its two `styleOf` lines became one on the chosen preset). Changed outside those, because they pin the old name, text or defaults: "row texts" › "has the texts of the task note, word for word" and "lists the six rows of the main screen and the seven rows of the Tone page"; "the choices" › "starts on Lines, 45°, …" (now also "the Plain preset").

**What only the device can show.** That the Preset row shows the tapped preset black on both screens, keeps it black while Pattern changes (in Edge tone also through Strokes), and shows none after Hand or "Toward the light" is changed by hand. That the row's text fits on one line. These are [[TST-0003-Line-Styles-On-Device]] step 9 and Expect 9.
