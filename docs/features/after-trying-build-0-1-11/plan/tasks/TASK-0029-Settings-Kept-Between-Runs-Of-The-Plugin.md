---
type: "[[task]]"
id: TASK-0029
title: "Settings kept between runs of the plugin, if the Supernote offers a place to keep them"
status: done
phase: 
owner: user:edwin
created: 2026-12-14
updated: "2026-12-17"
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
- [x] The Outcome lists what step 1 searched and found, with the decision of step 2.
- [~] (Not applicable: no store is built.) If a store is built: unit tests in `__tests__/plan.test.ts`, in a describe block named for this task, that the settings survive a round trip through the text; that a missing text, broken text, wrong version, unknown value and missing value each give the defaults as step 4 says; and that every setting of both screens is in the text. The README and FEAT-0004 no longer say the settings are lost on a restart, and say where they are kept. [[TST-0002-Tone-Fill-On-Device]] and [[TST-0004-Edge-Tone-On-Device]] get a step: change settings on both screens, including the Shadow page; restart the Supernote; open each screen; the settings are as left, and the log shows the store was read.
- [x] If no store is built: the README and FEAT-0004 keep their limit lines, and nothing in the code changes.
- [x] The risk scan of this task is recorded as that section says.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. The Outcome gives the test count before and after.
- [x] `App.tsx` has no automated test (the project has none for the screen). The Outcome says what only the device can show.

## Outcome
Nothing was built. The Supernote's plugin API has no documented call that writes or reads a text of the plugin's own, so the settings still live only in the module's memory. Searched by the implementer on 2026-12-14.

**What step 1 searched and found.**
- The docs index, https://docs.supernote.com/llms.txt, and its English API reference index, https://docs.supernote.com/_llms/en/api-reference.txt (140 pages). No page describes a key-value store, a settings API or a call that writes or reads a text file. The file calls work on note and document files and their elements.
- "Plugin Permissions" (https://docs.supernote.com/en/plugin-base/permission.md) names a private folder for each plugin, `/data/data/com.ratta.supernote.pluginhost/files/plugins/&lt;pluginID&gt;`, where reading, writing and deleting need no permission. It names no call that writes a text there.
- `PluginManager.getPluginDirPath()` (documented) returns the plugin's installation folder and nothing more. Its page does not say whether the folder survives an update or a reinstall.
- `registerConfigButton` and `registerConfigButtonListener` (documented) give only a click on the plugin's settings button. They keep nothing.
- `FileUtils` (`NativeFileUtils`, exported by `sn-plugin-lib`; Java side `RTNFileModule.java`) has `exists`, `makeDir`, `renameToFile`, `copyFile`, `listFiles`, `getFileMD5`, `deleteFile`, `deleteDir`, `getFileList`, `getImageList`, `openFilePath`, `getExternalDirPath`, `getExportPath` and `getStorageAvailableSpace`. None writes or reads the contents of a file; each one copies, moves, lists or deletes whole files.
- `PluginFileAPI`, `PluginCommAPI`, `PluginNoteAPI` and `PluginDocAPI` write only note or document files, their elements, PNG pictures (`generateLassoPreview`, `generateNoteTemplatePng`) and stickers (`saveStickerByLasso`). `PluginModule.java` has no storage call.
- React Native 0.79 itself has no file or key-value store; AsyncStorage left React Native's core long ago and would be a new npm dependency.

**Decision of step 2: no way counts.** Each way that could keep a text is a trick the brief rules out: settings kept in the names of empty folders (`makeDir` and `listFiles`); a hidden note file in the private folder whose text box or element `userData` holds the settings (`createNote`, `insertElements`, `getElements`); a picture or sticker that encodes them. So nothing is built, and the code is as [[TASK-0028-A-Tap-Answers-At-Once]] left it.

**What the next device run shows.** TASK-0028's log lines tell whether the Supernote loads the plugin's code again between openings. "TFTIME load: plugin code loaded, id &lt;id&gt;" is written once per load, and each "TFTIME open: …, code id &lt;id&gt;, loaded &lt;n&gt; s ago, settings …" line carries the id of the load it runs in. If the code id changes between two openings, the code was loaded again, and that would explain Edwin's "I don't think the shadow options are saved between opening of the page". If the id stays the same and the settings in the open line still differ from what Edwin chose, the cause is in the screen, not in a reload. The docs' "Plugin Principles" page says only that the plugin's code runs again when the plugin host restarts.

**Risk scan.** Nothing is built, so there is no new storage surface, dependency, permission, configuration or path. The README's limit line and [[FEAT-0004-Shadows-And-The-Light]] ("Known limits" and "Not in this feature") keep saying the settings are lost when the code loads again; neither was changed.

**Tests.** `npm test`: 473 passed before and after, 0 failed; no code changed in this task. `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.

**What only the device can show.** Whether the code id changes between openings, from the log lines above. If it does, keeping the settings needs a storage call the Supernote's API does not offer today, or a decision by Edwin to allow one of the tricks above or a new dependency.
