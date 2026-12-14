---
type: "[[task]]"
id: TASK-0026
title: "A picture of its own for Tone fill and Edge tone, and Repeat tone removed"
status: doing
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
- [x] Two SVG sources and six PNGs in `assets/`, of the sizes and kind of step 4. The Outcome shows both pictures at 48 px (a path to a picture outside the repo, or a description) and names how the PNGs were made. Evidence: `assets/icon-tone-fill.svg` and `assets/icon-edge-tone.svg`; the PNGs are RGBA at 48, 96 and 144 px (checked with `sips` and by a unit test); made with `rsvg-convert` 2.62.0; see "The pictures" below.
- [x] `index.js` registers two buttons with their own pictures, and does what step 8 decided about button 101. Evidence: two `PluginManager.registerButton` calls with `icon-tone-fill.png` and `icon-edge-tone.png`, and one `PluginManager.unregisterButton(REMOVED_BUTTON_ID)` call that logs its answer; a unit test reads `index.js` and checks all three.
- [x] Nothing in `src/`, `App.tsx`, `index.js` or `__tests__/` names Repeat tone or `BUTTON_REPEAT_TONE`, except the comment of step 9 and the call of step 8. `rg -n -i "repeat" src App.tsx index.js __tests__` shows only those. Evidence: for Repeat tone the search shows only `src/buttons.ts` line 4 (the comment) and `index.js` line 21 (the log line of the call). It also shows lines that use the word in another sense: `'■'.repeat(...)` in `progressBar` and its tests, and "repeated" or "repeats" in comments and test names about polygon points.
- [x] A unit test that `openingFor` opens Tone fill for 100, Edge tone for 102, and nothing for 101. Evidence: "opens Tone fill for 100, Edge tone for 102, and nothing for 101 or any other id" in `__tests__/plan.test.ts`.
- [x] The README, FEAT-0001, FEAT-0003, FEAT-0004, RISK-0001 and the four device tests are as steps 12 to 15 say. Evidence: see "The notes" below, which names one reading for TST-0002.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after. Evidence: 448 passed, 0 failed (462 before this task); `tsc` and `eslint` exit 0.
- [x] `App.tsx` has no automated test (the project has none for the screen). The Outcome says what only the device can show. Evidence: "What only the device can show" below.

## Outcome
Built on 2026-12-14. The lasso menu now has two items of this plugin, each with a picture of its own, and "Repeat tone" is gone with its page and the code only it used. Nothing has run on the Supernote yet.

**The pictures.** Both are drawn like `assets/icon.svg`: a 48 × 48 view box, black on transparent, 3-unit round strokes.
- "Tone fill" (`assets/icon-tone-fill.svg`): a closed circle with four evenly spaced "/" lines inside it, kept clear of the circle.
- "Edge tone" (`assets/icon-edge-tone.svg`): an open line that bends from the top left down to the bottom right, with five short slanted strokes along the inside of the bend. Each stroke starts a little away from the line.
- The PNGs `icon-tone-fill.png`, `@2x`, `@3x` and `icon-edge-tone.png`, `@2x`, `@3x` are RGBA at 48, 96 and 144 px. They were made from the SVGs with `rsvg-convert` 2.62.0 (Homebrew), for example `rsvg-convert -w 96 -h 96 icon-edge-tone.svg -o icon-edge-tone@2x.png`.
- Both pictures at 48 px, beside the plugin's icon, are at `/private/tmp/claude-502/s/967009398445/scratchpad/icons-at-48px.png`, and four times larger at `/private/tmp/claude-502/s/967009398445/scratchpad/icons-at-48px-x4.png` (outside the repo). At 48 px the circle with lines and the bent line with strokes are easy to tell apart, and each differs from the plugin's icon.
- The plugin's own icon is unchanged: `PluginConfig.json`'s `iconPath` and `assets/icon.*` are as they were. A unit test checks `iconPath`.

**How the pictures reach the package.** `buildPlugin.sh` runs `react-native bundle` with `--assets-dest build/generated`. The bundler copies every PNG that the code `require`s, with its `@2x` and `@3x` files, into `build/generated/drawable-mdpi`, `drawable-xhdpi` and `drawable-xxhdpi`. The script then zips `build/generated` into the `.snplg`. The old picture shows there today as `assets_icon.png`, so the new ones will show as `assets_icontonefill.png` and `assets_iconedgetone.png`: Android resource names drop the hyphen. Nothing in `buildPlugin.sh` had to change. The build was not run; the coordinator runs it.

**Button 101.** The plugin API docs say only that `unregisterButton(id)` returns a `Promise<boolean>`. They do not say whether a button outlives a new build, nor what happens for an id that is not registered. The docs' "principle" page says the plugin host runs the registration again each time it restarts. The SDK source (`node_modules/sn-plugin-lib/src/PluginManager.ts`) passes the id straight to `NativePluginManager.unregisterButtonRes`, with no checks. So a Supernote may still hold button 101 from build 0.1.11 or older. `index.js` therefore calls `PluginManager.unregisterButton(REMOVED_BUTTON_ID)` once when the code loads, before the two `registerButton` calls. It writes the answer to the device log as "TFTIME unregister button 101 (Repeat tone): " followed by `true`, `false` or "failed, " and the reason. A thrown error and a rejected promise are both caught, so a failure cannot stop the two items from being registered. `src/buttons.ts` keeps the number as `REMOVED_BUTTON_ID`, with a comment that it belonged to Repeat tone and is never reused.

**Removed from the code.** In `src/plan.ts`: the Repeat tone section (`REPEAT_TITLE`, `NOT_PICKED_NOTE`, `SETTINGS_LABEL`, `REPEAT_NO_LAYER_MESSAGE`, `ScreenMode`, `Opening`, `RepeatState`, `repeatState`), `lastUsed`, `markPicked`, `wasPicked`, `lastUsedKind`, the `kind` parameter of `rememberSettings`, `EDGE_REPEAT_ROW_NAME` and the import of `BUTTON_REPEAT_TONE`. `openingFor(buttonId)` now returns the screen, `'fill'` or `'edge'`, or `null`; it sits in a section "Which screen a lasso button opens" with `InsideRead`, which Tone fill still uses. In `App.tsx`: the Repeat page, `autoStarted`, the effect that started a fill by itself, `markPicked` in `fill`, and the `opening.note` line under "Found ...". The screen now keeps only `kind`, the screen the last button press opened. In `src/buttons.ts`: `BUTTON_REPEAT_TONE`. The comment on `BUTTON_EDGE_TONE` was also corrected: it said the band goes "to the side the arrow points to", which stopped being true with the light.

**Tests.** 462 before this task, 448 after: 18 removed, 4 added.
- Removed, because they tested only Repeat tone: the block "whether a tone was picked" (3 tests); the block "Repeat tone" (12 tests: the button ids, four `openingFor` cases, "ignores other buttons", its texts and five `repeatState` cases); "repeats the screen used last: a change on a screen or a fill counts"; "lets the Repeat tone page fill open lines after Edge tone, and stop with the empty-band message".
- Removed and moved: "has button id 102, and index.js registers three items in notes: Tone fill, Repeat tone, Edge tone". Its checks are now in the new block.
- Added, in the block "A picture for each lasso item, and button 101 removed (TASK-0026)": the button ids with 101 kept as `REMOVED_BUTTON_ID`; `openingFor` for 100, 102, 101 and another id; `index.js` registers two items with their pictures and unregisters 101, and `iconPath` is unchanged; the PNG sizes and colour type of the three pictures, and the SVGs' view box.
- Rewritten without Repeat tone: "is remembered through the rows it set, so the next opening fills with them" (Preset row); the TASK-0021 texts test; "remembers Shadow, Width and Strokes for Edge tone alone"; "shows Strokes ... on the Shadow row"; TASK-0024's "starts the shared light ..." test; TASK-0024's `edgeSummary` test; TASK-0024's "says why the band is empty ..." test.
- The fingerprint tests were not touched and pass.

**The notes.**
- README: the lasso menu has two items, each with its own picture. The section "Fill another outline with the same tone" now says that the screen opens with the settings used last. The Repeat tone paragraph and its two limit lines are gone. The limit line on forgotten settings, under the light, stays.
- [[FEAT-0001-Tone-Fill-First-Version]]: the Scope line and "The screen" say Repeat tone was removed by this task; the section is now "Repeat tone (removed)"; its Acceptance line is gone. The dated impact entry of 2026-12-12 keeps its history.
- [[FEAT-0003-Edge-Tone]]: the lasso menu, the "Repeat tone" paragraph, the assumption and the impact line say it was removed. One Acceptance line is gone; the line "The lasso menu shows ..." now names only "Tone fill" and "Edge tone".
- [[FEAT-0004-Shadows-And-The-Light]]: "The light", one Acceptance line and two impact lines.
- [[FEAT-0002-Line-Styles]] was not on this task's list. Its assumption "the new rows ... and 'Repeat tone' uses them" said Repeat tone exists, so it now says Repeat tone used them until this task.
- [[RISK-0001-A-Fill-May-Take-Too-Long]]: the mitigation line says Repeat tone was removed, so every fill starts from a screen that shows the bar.
- [[TST-0002-Tone-Fill-On-Device]]: Expect 1 is the sentence of step 15. Steps 25 to 27 now check the removal instead of being deleted: the menu after installing over an older build, the menu after a restart, and the log line of the unregister call. Expect 13 describes the two pictures. Reading chosen: the steps were not renumbered, because live notes cite this test's later steps by number (for example [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]] cites 29 to 33, and [[TASK-0012-Fades-That-Follow-The-Outline]] cites step 31).
- [[TST-0003-Line-Styles-On-Device]]: step 10 fills the ball from the "Tone fill" screen; its "Not this check" line names the lasso menu instead of Repeat tone.
- [[TST-0004-Edge-Tone-On-Device]]: Expect 1 is the sentence of step 15. Step 8 now opens "Edge tone" again after a Tone fill and checks the remembered settings. Step 11 and Expect 11 lose their Repeat tone part. No step was removed, so none was renumbered.
- [[TST-0005-Shadows-And-The-Light-On-Device]]: step 13 and Expect 13 lose their Repeat tone part. Step 15 opens "Edge tone" and then "Tone fill" again and checks the shared light. No step was removed.
- Not changed: task notes that record what earlier tasks built, such as [[TASK-0010-Repeat-Tone-Menu-Item]], [[TASK-0016-Style-Row]], [[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]] and [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]], and the change notes. TASK-0021 still has an open device box "Three lasso items show: Tone fill (100), Repeat tone (101), Edge tone (102)", which can no longer be met as written.

**What only the device can show.** `App.tsx` and `index.js` have no automated test; both were read twice after the change. Only the Supernote can show these: the two pictures in the lasso menu and whether they read at its size; that "Repeat tone" is gone after installing over build 0.1.11, also after a restart; how the unregister call answers (the log line); and that each item still opens its own screen. These are [[TST-0002-Tone-Fill-On-Device]] Expect 1, 13 and 25 to 27, and [[TST-0004-Edge-Tone-On-Device]] Expect 1.
