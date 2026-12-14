---
type: "[[task]]"
id: TASK-0032
title: "Tone fill is renamed Shape tone: the lasso item, its screen title and the README"
status: backlog
phase: 
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
source: ["Edwin, 2026-12-14, after trying build 0.1.11, called the lasso item 'Tone fill' \"Shape Tone\" in his report", "Edwin, 2026-12-14, on cockpit card 776d9fb72571, asked whether to rename 'Tone fill' to 'Shape tone': \"Rename to 'Shape tone'\""]
parent: "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"
effort: "S"
due: ""
depends: ["[[TASK-0031-The-Shading-Page]]"]
blocks: []
related: ["[[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0003-Line-Styles-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]", "[[TST-0005-Shadows-And-The-Light-On-Device]]"]
---

# Tone fill is renamed Shape tone: the lasso item, its screen title and the README

The lasso menu item "Tone fill" is named **"Shape tone"**, so the plugin's two items read "Shape tone" and "Edge tone". Its screen's title says "Shape tone", and so do the README and every screen text that names the item. The plugin itself keeps the name "Tone Fill".

Why: Edwin called the item "Shape Tone" in his report on build 0.1.11. Asked whether to rename it, he chose "Rename to 'Shape tone'"; the card said the lasso item, its screen title and the README change, and the plugin stays "Tone Fill". His words are in `source`. This task comes last in the build order because [[TASK-0031-The-Shading-Page]] rewrites many of the same texts; the rename then runs over their final wording.

Files: `index.js`, `src/plan.ts`, `PluginConfig.json` (`desc` only), `App.tsx` (comments), `src/tone.ts`, `src/buttons.ts` and `src/supernote.ts` (comments that name the item, if any), `assets/icon-tone-fill.svg` (its title and comment), `__tests__/plan.test.ts`, `__tests__/tone.test.ts` (test names), the README, `ROADMAP.md`, `docs/ARCHITECTURE.md`, and the live notes of step 7.

Constraints (from [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]], "Constraints every task carries"): only the coordinator builds, with `npm run build:plugin` (never `./buildPlugin.sh` alone), at this task's close-out, copies the build with `npm run install:device` and tells Edwin the version. Other plugins and artists are named only in notes under `docs/`: not in the README, the code, its comments or the screen texts. The Supernote's feature for straight lines is "Smart Straight Line"; never write "shape tool". No temporary scripts in the repo: a picture or a measurement is made by a script outside the repo that imports the real code.

## What changes
1. **The lasso item.** In `index.js`, the `registerButton` call with `id: BUTTON_TONE_FILL` gets `name: 'Shape tone'`. The id stays 100 and the picture stays `assets/icon-tone-fill.png`.
2. **The screen title.** `SCREEN_TITLES.fill` in `src/plan.ts` is 'Shape tone'.
3. **Screen texts that name the item or its screen** say "Shape tone". Search `src/` and `App.tsx` for the string "Tone fill" (with a small f) in string literals. After [[TASK-0031-The-Shading-Page]] the known one is Edge tone's Light text, which becomes "Where the light comes from: a side, a corner, or Front. Shape tone shades by it too." (84 characters, within `ROW_DESCRIPTION_MAX`). Texts that name the plugin, "Tone Fill" with a capital F (such as "Tone Fill works in notes only." and the permission texts in `src/supernote.ts`), stay.
4. **`PluginConfig.json`.** `desc` names the item to tap: "... Lasso a closed outline you drew and tap Shape tone." `name` stays "Tone Fill"; `pluginKey`, `pluginID`, `app.json` and the package name do not change.
5. **What stays.** Code names stay: `BUTTON_TONE_FILL`, the screen kind `'fill'`, file names such as `icon-tone-fill.png`. The `userData` tag on every drawn mark, `TONE_TAG` = 'tone-fill', must not change: Replace finds old tone by it, including tone drawn by every earlier build. Comments follow where they name the lasso item or its screen ("Tone fill's scene" becomes "Shape tone's scene"); a comment that names the plugin stays.
6. **The README.** The item and its screen are "Shape tone" everywhere, including the steps that say what to tap and the sentence on the two lasso items. The title "Tone Fill for Supernote" and "Tone Fill is a plugin ..." name the plugin and stay.
7. **Live notes** that tell the user what to tap or name the item follow: the steps and Expects of [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]], [[TST-0004-Edge-Tone-On-Device]] and [[TST-0005-Shadows-And-The-Light-On-Device]]; the current-state text and the acceptance lines of [[FEAT-0001-Tone-Fill-First-Version]] to [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]; `ROADMAP.md` and `docs/ARCHITECTURE.md`. Quotes of Edwin's words stay as he wrote them. Note titles and file names stay. Finished notes (tasks at `done`) and change notes keep their history.

### The device question
8. Add a step to [[TST-0002-Tone-Fill-On-Device]], first among the new ones: after installing the build, lasso an outline and look at the lasso menu. Expect: two items of this plugin, "Shape tone" and "Edge tone", each with its own picture. If the item still says "Tone fill", the Supernote keeps the name it knew for button id 100. Write that down on [[RISK-0002-Device-Calls-Not-Yet-Run]], "What the device has shown"; a follow-up task would then unregister id 100 before registering it again. That is not built here, because the plugin API does not document what a Supernote does with a new name for a known id.

## Definition of Done
- [ ] Unit tests in `__tests__/plan.test.ts`: the test of TASK-0026 that reads `index.js` expects `['BUTTON_TONE_FILL', 'Shape tone', 'icon-tone-fill.png']`, and `SCREEN_TITLES` equals `{fill: 'Shape tone', edge: 'Edge tone'}`. A new test checks that `PluginConfig.json`'s `name` is "Tone Fill" and its `desc` names "Shape tone". The test "tags tone with tone-fill" passes unchanged.
- [ ] Test names in `__tests__/` that name the item say "Shape tone".
- [ ] A search for "Tone fill" (small f) in `src/`, `App.tsx`, `index.js`, `PluginConfig.json`, `assets/*.svg`, the README, `ROADMAP.md` and `docs/ARCHITECTURE.md` finds nothing. The Outcome lists what a search of the live notes of step 7 still finds, and why each stays (a quote, a title, a file name).
- [ ] The step of step 8 is in TST-0002.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after.

## Notes
- Only the device shows whether the new name appears (step 8).
- The task stays `doing` after it is built until its device step has run.
