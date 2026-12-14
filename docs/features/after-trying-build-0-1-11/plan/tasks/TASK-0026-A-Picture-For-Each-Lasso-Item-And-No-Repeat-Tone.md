---
type: "[[task]]"
id: TASK-0026
title: "A picture of its own for Tone fill and Edge tone, and Repeat tone removed"
status: backlog
phase: 
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
source: ["Edwin, 2026-12-14, on Edge tone: \"it needs its own distinct icon\"", "Edwin, 2026-12-14, on Tone fill (his \"Shape Tone\"): \"distinct icon\"", "Edwin, 2026-12-14: \"Repeat icon also needs to be different (what does it repeat, edge or shape or both??) ... probably needs to be removed.\""]
parent: "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"
effort: "M"
due: ""
depends: ["[[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]]"]
blocks: ["[[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]"]
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[FEAT-0003-Edge-Tone]]", "[[FEAT-0004-Shadows-And-The-Light]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]", "[[TST-0005-Shadows-And-The-Light-On-Device]]"]
---

# A picture of its own for Tone fill and Edge tone, and Repeat tone removed

In the lasso menu, "Tone fill" and "Edge tone" each get a picture of their own, so they can be told apart at a glance. "Repeat tone" is removed, with its page and the code only it uses.

Edwin's words are in `source`. Today `index.js` registers all three lasso items with the same picture, `assets/icon.png`. On Repeat tone he asked "what does it repeat, edge or shape or both??" and wrote "probably needs to be removed". Removing it is the coordinator's decision (assumption): it repeats whichever screen was used last, and nothing in the menu says which. This task starts when [[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]] is done.

Files: `assets/` (new pictures and their SVG sources), `index.js`, `src/buttons.ts`, `src/plan.ts`, `__tests__/plan.test.ts`, `App.tsx`, the README, [[FEAT-0001-Tone-Fill-First-Version]], [[FEAT-0003-Edge-Tone]], [[FEAT-0004-Shadows-And-The-Light]], [[RISK-0001-A-Fill-May-Take-Too-Long]] (its mitigation line on Repeat tone), and the device tests [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]], [[TST-0004-Edge-Tone-On-Device]] and [[TST-0005-Shadows-And-The-Light-On-Device]].

Constraints (from [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]], "Constraints every task carries"): only the coordinator builds, with `npm run build:plugin` (never `./buildPlugin.sh` alone), at this task's close-out, copies it with `npm run install:device` and tells Edwin the version. Other plugins and artists are named only in notes under `docs/`: not in the README, the code, its comments or the screen texts. The Supernote's feature for straight lines is "Smart Straight Line"; never write "shape tool". No temporary scripts in the repo: a picture or a measurement is made by a script outside the repo that imports the real code. Every new or changed row text is within `ROW_DESCRIPTION_MAX` (85 characters) in `src/plan.ts`, with a unit test that says so.

## What the code does today
- `assets/icon.svg` is a 48 × 48 drawing: a closed outline filled with tone lines, black on transparent, with 3-unit round strokes. `assets/icon.png`, `icon@2x.png` and `icon@3x.png` are RGBA PNGs of 48, 96 and 144 px. `PluginConfig.json` names `assets/icon@3x.png` as the plugin's own icon (`iconPath`).
- `index.js` calls `PluginManager.registerButton(2, ['NOTE'], {...})` three times, for `BUTTON_TONE_FILL` (100), `BUTTON_REPEAT_TONE` (101) and `BUTTON_EDGE_TONE` (102), each with `icon` from `require('./assets/icon.png')`.
- `src/buttons.ts` holds the three ids.
- In `src/plan.ts`, Repeat tone uses: `openingFor`'s branch for `BUTTON_REPEAT_TONE`, `ScreenMode` ('settings' or 'repeat') and `Opening.mode` and `Opening.note`, `NOT_PICKED_NOTE`, `lastUsed` with `markPicked`, `wasPicked` and `lastUsedKind`, the `kind` parameter of `rememberSettings`, `REPEAT_TITLE`, `SETTINGS_LABEL`, `REPEAT_NO_LAYER_MESSAGE`, `RepeatState` and `repeatState`, and `EDGE_REPEAT_ROW_NAME`.
- In `App.tsx`: `autoStarted`, `markPicked(kind)` in `fill`, the `repeat` state and the effect that starts the fill by itself, the page under `if (repeat)`, and the `opening.note` line under "Found ...".
- In `__tests__/plan.test.ts`: the describe blocks "whether a tone was picked" and "Repeat tone", and Repeat cases in other blocks (Edge tone's, and the TASK-0024 block).

## The behaviour

### The pictures
1. "Tone fill" gets a picture of a closed outline filled with slanted lines, evenly spaced.
2. "Edge tone" gets a picture of an open, bent line with short slanted lines along one side of it.
3. Each picture is drawn in the manner of `assets/icon.svg`: 48 × 48 view box, black on transparent, 3-unit round strokes. The two must be told apart at 48 px.
4. Files: `assets/icon-tone-fill.svg` with `icon-tone-fill.png`, `@2x` and `@3x`; `assets/icon-edge-tone.svg` with `icon-edge-tone.png`, `@2x` and `@3x`. The PNGs are RGBA at 48, 96 and 144 px, as `assets/icon.png` and its sizes are. They are made from the SVGs by a tool or script outside the repo; the Outcome names it.
5. `index.js` registers "Tone fill" with `icon-tone-fill.png` and "Edge tone" with `icon-edge-tone.png`, each through `Image.resolveAssetSource(require(...)).uri` as today.
6. The plugin's own icon stays: `PluginConfig.json`'s `iconPath` and `assets/icon.*` are unchanged.

### Repeat tone goes
7. `index.js` no longer registers button 101. Its comment and the file's header comment name only the two items.
8. A Supernote may keep a button registered by an earlier build. `PluginManager.unregisterButton(id)` exists in `node_modules/sn-plugin-lib/lib/typescript/src/PluginManager.d.ts` (line 65). Check in the plugin API docs (https://docs.supernote.com/llms.txt) and in `node_modules/sn-plugin-lib/src/PluginManager.ts` whether buttons outlive a new build and what the call does for an id that is not registered. If the device may keep the button, `index.js` calls `unregisterButton(101)` once when the code loads and writes its result to the device log. Say in the Outcome what was found and what was done.
9. Id 101 is not reused. `src/buttons.ts` drops `BUTTON_REPEAT_TONE` and keeps a comment that 101 belonged to "Repeat tone" and must not be reused; if step 8 needs the number, keep it as a named constant for that use only.
10. Everything listed under "What the code does today" that only Repeat tone uses goes, with its tests: the Repeat page, `openingFor`'s repeat branch, `lastUsedKind` and `lastUsed`, `markPicked` and `wasPicked` unless something else uses them, the `kind` parameter of `rememberSettings`, `ScreenMode` and `Opening.mode`, `Opening.note` and `NOT_PICKED_NOTE`, `REPEAT_TITLE`, `SETTINGS_LABEL`, `REPEAT_NO_LAYER_MESSAGE`, `RepeatState`, `repeatState`, `EDGE_REPEAT_ROW_NAME`, and `autoStarted` in `App.tsx`. Search with `rg` before deleting each one. Code that Tone fill or Edge tone still uses stays, for example `openingFor` for ids 100 and 102, `edgeSummary` (the Shadow row's summary) and `closesAfterFill`.
11. Tests that test only Repeat tone go. Tests that test something else and mention Repeat tone in passing are rewritten without it. Each test removed or rewritten is named in the Outcome.

### Notes and README
12. **README:** the lasso menu has two items of this plugin, "Tone fill" and "Edge tone", each with its own picture. The Repeat tone paragraph and the limit line about it (lines 18, 27 and 29 today) go. The remaining limit line on forgotten settings stays until [[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]].
13. **[[FEAT-0001-Tone-Fill-First-Version]]**, **[[FEAT-0003-Edge-Tone]]** and **[[FEAT-0004-Shadows-And-The-Light]]:** every sentence that says Repeat tone exists is rewritten to say what is true now: it was removed by this task, with a link. Their Acceptance lines on Repeat tone are removed. These three features are not finished, so their notes say what is true now (`WRITING.md`, rule 11). Finished notes such as [[TASK-0010-Repeat-Tone-Menu-Item]] and the change notes keep their history.
14. **[[RISK-0001-A-Fill-May-Take-Too-Long]]:** the mitigation line on Repeat tone's progress page says it was removed by this task.
15. **Device tests:** every step and Expect that uses Repeat tone is removed or rewritten, and the steps are renumbered where the test's own rules allow. [[TST-0002-Tone-Fill-On-Device]] steps 25 to 27 and Expect 1 and 25 to 27; [[TST-0003-Line-Styles-On-Device]] step 10 and Expect 10 (fill the ball from the screen instead); [[TST-0004-Edge-Tone-On-Device]] steps 8 and 11 and Expect 1, 8 and 11; [[TST-0005-Shadows-And-The-Light-On-Device]] steps 13 and 15 and their Expects. Expect 1 of TST-0002 and of TST-0004 says: the lasso menu shows "Tone fill" and "Edge tone", each with its own picture, and no "Repeat tone".

## Definition of Done
- [ ] Two SVG sources and six PNGs in `assets/`, of the sizes and kind of step 4. The Outcome shows both pictures at 48 px (a path to a picture outside the repo, or a description) and names how the PNGs were made.
- [ ] `index.js` registers two buttons with their own pictures, and does what step 8 decided about button 101.
- [ ] Nothing in `src/`, `App.tsx`, `index.js` or `__tests__/` names Repeat tone or `BUTTON_REPEAT_TONE`, except the comment of step 9 and the call of step 8. `rg -n -i "repeat" src App.tsx index.js __tests__` shows only those.
- [ ] A unit test that `openingFor` opens Tone fill for 100, Edge tone for 102, and nothing for 101.
- [ ] The README, FEAT-0001, FEAT-0003, FEAT-0004, RISK-0001 and the four device tests are as steps 12 to 15 say.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after.
- [ ] `App.tsx` has no automated test (the project has none for the screen). The Outcome says what only the device can show.

## Outcome
