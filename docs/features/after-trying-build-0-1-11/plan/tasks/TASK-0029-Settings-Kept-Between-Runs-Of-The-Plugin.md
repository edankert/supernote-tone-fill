---
type: "[[task]]"
id: TASK-0029
title: "Settings kept between runs of the plugin, if the Supernote offers a place to keep them"
status: backlog
phase: 
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
source: ["Edwin, 2026-12-14, on Edge tone: \"I don't think the shadow options are saved between opening of the page\""]
parent: "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"
effort: "M"
due: ""
depends: ["[[TASK-0028-A-Tap-Answers-At-Once]]"]
blocks: []
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[FEAT-0003-Edge-Tone]]", "[[FEAT-0004-Shadows-And-The-Light]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]"]
---

# Settings kept between runs of the plugin, if the Supernote offers a place to keep them

Every setting of both screens is saved on every change and read back when the plugin's code loads, so the screens open as they were left even after the Supernote loads the code again. This is built only if a documented way to keep a small text exists that needs no new dependency and no new permission. If none exists, this task builds nothing beyond [[TASK-0028-A-Tap-Answers-At-Once]]'s log lines, and its Outcome says what was found.

Edwin's words are in `source`. Today the settings live in the module's memory (`rememberedSettings` and `rememberedEdge` in `src/plan.ts`), so they are lost when the Supernote loads the plugin's code again. Whether that is what Edwin saw is not known; TASK-0028's "TFTIME open" lines will show it on the next device run. This task starts when [[TASK-0028-A-Tap-Answers-At-Once]] is done.

Files: if a store is built, `src/plan.ts`, `__tests__/plan.test.ts`, `src/supernote.ts`, `index.js` or `App.tsx` where the store is read, the README (the limit lines on forgotten settings, line 130 today), [[FEAT-0004-Shadows-And-The-Light]] ("Known limits" and "Not in this feature"), [[TST-0002-Tone-Fill-On-Device]] and [[TST-0004-Edge-Tone-On-Device]], and a new `RISK-*` note for the store. If none is built, only this note's Outcome.

Constraints (from [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]], "Constraints every task carries"): only the coordinator builds, with `npm run build:plugin` (never `./buildPlugin.sh` alone), at this task's close-out, copies it with `npm run install:device` and tells Edwin the version. Other plugins and artists are named only in notes under `docs/`: not in the README, the code, its comments or the screen texts. The Supernote's feature for straight lines is "Smart Straight Line"; never write "shape tool". No temporary scripts in the repo: a picture or a measurement is made by a script outside the repo that imports the real code. Every new or changed row text is within `ROW_DESCRIPTION_MAX` (85 characters) in `src/plan.ts`, with a unit test that says so.

## What the code does today
- `rememberedSettings` (`ToneSettings`, the shared choices) and `rememberedEdge` (`EdgeSettings`: Shadow, Width, Strokes) are module variables in `src/plan.ts`. `recallSettings`, `rememberSettings`, `recallEdgeSettings` and `rememberEdgeSettings` read and write them. They start from `DEFAULT_SETTINGS` and `DEFAULT_EDGE_SETTINGS`.
- `PluginConfig.json` already asks for `plugin.permission.FILE:READ` and `FILE:WRITE`.
- Leads from the planner's quick look at `node_modules/sn-plugin-lib/lib/typescript/src/` (not a finding): `PluginManager.getPluginDirPath()` returns the plugin's folder; `module/NativeFileUtils.d.ts` has `exists`, `makeDir`, `copyFile`, `renameToFile`, `deleteFile` and `listFiles`, but no call that writes or reads a text was seen there or in `sdk/PluginFileAPI.d.ts`.

## The behaviour

### First, find out
1. Search the plugin API docs (https://docs.supernote.com/llms.txt and the pages it lists) and the source in `node_modules/sn-plugin-lib` (`src/` and `android/`) for a way a plugin can keep a small text between runs of its code: a key-value store, a call that writes and reads a text file, a settings or config API, or anything `registerConfigButton` offers. Record each candidate, where it is documented, and whether it needs a new dependency or permission.
2. A way counts only if it is documented, or plainly part of `sn-plugin-lib`'s exported API, and needs no new npm dependency (such as AsyncStorage) and no permission beyond FILE:READ and FILE:WRITE.

### If a way exists
3. All settings of both screens (`ToneSettings`, including the chosen preset of [[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]], and `EdgeSettings`) are saved on every change, as one small text with a version number. Saving does not hold up the tap: it runs after the screen has shown it, as TASK-0028's work does.
4. The store is read once when the plugin's code loads, before the first opening uses the settings. What it holds replaces the defaults value by value. A missing store, an unreadable one, a wrong version or a value that is not one of its row's choices gives the default for that value (or all defaults when the store cannot be read at all). The screen never fails because of the store.
5. Turning the text into settings and back is in `src/plan.ts`, pure and unit-tested; the device calls are in `src/supernote.ts`.
6. The load line of TASK-0028 says whether the store was read, and how many values it gave ("TFTIME load: settings store read, 23 values" or "... not found, defaults"). A failed save writes one log line.

### If no way exists
7. Nothing more is built. The Outcome lists what was searched and found, and says that the next device run's "TFTIME open" lines will show whether the Supernote loads the code again between openings.

## Risk scan for this task
A store is a new storage surface: something the plugin writes outside the note. If one is built, say in the Outcome what it is (the call, the path or key, the size), and open a `RISK-*` note at close-out with what could go wrong: a store left by an older build with other values, a store lost when the plugin is reinstalled, a write that fails when storage is full. If nothing is built, record the negative result in the Outcome.

## Definition of Done
- [ ] The Outcome lists what step 1 searched and found, with the decision of step 2.
- [ ] If a store is built: unit tests in `__tests__/plan.test.ts`, in a describe block named for this task, that the settings survive a round trip through the text; that a missing text, broken text, wrong version, unknown value and missing value each give the defaults as step 4 says; and that every setting of both screens is in the text. The README and FEAT-0004 no longer say the settings are lost on a restart, and say where they are kept. [[TST-0002-Tone-Fill-On-Device]] and [[TST-0004-Edge-Tone-On-Device]] get a step: change settings on both screens, including the Shadow page; restart the Supernote; open each screen; the settings are as left, and the log shows the store was read.
- [ ] If no store is built: the README and FEAT-0004 keep their limit lines, and nothing in the code changes.
- [ ] The risk scan of this task is recorded as that section says.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after.
- [ ] `App.tsx` has no automated test (the project has none for the screen). The Outcome says what only the device can show.

## Outcome
