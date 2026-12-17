---
type: "[[task]]"
id: TASK-0010
title: "A second lasso menu item, \"Repeat tone\", that fills with the last picked tone"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"add a solid fill and a white shade (how does this manifest itself?) Also add a menu option which uses the last picked tone and does not bring up the dialog if this is possible? If that is what is meant by one tap? How useful would it be to enable this in pdfs? (I assume selecting the layer where the selected shape is will simply update the current layer?)\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "M"
due: ""
depends: ["[[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]"]
blocks: []
related: ["[[TASK-0009-Solid-Pattern-And-White-Shade]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# A second lasso menu item, "Repeat tone", that fills with the last picked tone

The lasso menu gets a second item, "Repeat tone". It fills the lassoed outline with the tone picked last, without showing the settings. A small page shows the tone and the progress bar while it draws, and closes by itself when the fill is done.

Edwin asked for "a menu option which uses the last picked tone and does not bring up the dialog". His words are in `source`.

Files: `index.js`, `src/buttons.ts`, `App.tsx`, `src/plan.ts`, `__tests__/plan.test.ts`, `README.md`. The tone maths and the device calls do not change.

## Why a page at all
The SDK's `showType` has two values: 0 (no screen) and 1 (full screen). There is no small dialog. A fill takes about 0.066 s a mark; the fill of 527 marks on 2026-12-12 took 39 s ([[RISK-0001-A-Fill-May-Take-Too-Long]]). With no screen, the user would see nothing for half a minute, and would get no message when the outline is open. So "Repeat tone" uses `showType` 1 and shows one small progress page. `showType` 0 is set aside.

## The menu item
- `src/buttons.ts`: `export const BUTTON_REPEAT_TONE = 101`.
- `index.js` registers it like "Tone fill": the lasso toolbar (`registerButton(2, ['NOTE'], ...)`), notes only, `editDataTypes: [0, 5]`, `showType: 1`, the same icon, `name: 'Repeat tone'`.
- `App.tsx` today ignores any button event whose id is not `BUTTON_TONE_FILL`. It now handles both ids, and remembers which one opened the screen.

## What "last picked" means
- It means the settings the main screen would open with. Every change on the main screen and its Tone, Fade and Layer pages is remembered, and so is a fill. They are kept in memory by `rememberSettings` in `src/plan.ts`.
- They are lost when the Supernote restarts the plugin. The SDK offers no call to write a file's contents, so they cannot be saved.
- So the plugin keeps a flag in `src/plan.ts`, for example `markPicked()` and `wasPicked(): boolean`, false when the plugin starts. Any change on the screen sets it, and so does any fill.
- **When nothing was picked since the plugin started,** "Repeat tone" opens the main settings screen instead, as "Tone fill" would. One line under the "Found ..." line says: "No tone was picked yet. Repeat tone will use what you choose here." From there a Fill works as usual and sets the flag.

## The progress page
Top to bottom:
1. The title bar: "Repeat tone" and ✕.
2. The tone in named values: what the Tone row and the Fade row of the main screen show (`toneSummary` and the fade summary). With Solid ([[TASK-0009-Solid-Pattern-And-White-Shade]]) the fade part says "A solid tone has no fade."
3. The "Found ..." line and the cost line, as on the main screen.
4. The one progress bar of 20 squares, with the step in words, as on the main screen (`fillProgress`, `drawShareAfter`).

As soon as the area is found and the marks are made, the page starts the fill by itself, once. A guard makes sure a redraw cannot start it a second time. When the fill is done, the page closes, as the main screen does.

### Settings used
- Layer: the one the main screen would open on, `layerChoiceFor(layers, remembered layer name)`. That is a layer with the remembered name, or a new layer with that name when the page has none.
- Old tone, Close gaps and Inner shapes: as remembered.
- With White ([[TASK-0009-Solid-Pattern-And-White-Shade]]): the area is found with `underInk: false`, as on the main screen.

### When the fill cannot start or fails
The cases: no closed outline (a gap), more than the 3,000-mark limit, no free layer, or a device error. The page shows the same message the main screen shows in that case. Under it stand a "Settings" button, which opens the main screen with the same outline, and ✕ to leave. The page does not close by itself then.

## Definition of Done
- [x] The lasso menu has a second item, "Repeat tone" (`BUTTON_REPEAT_TONE = 101`), registered like "Tone fill".
- [~] With a tone picked since the plugin started, Repeat tone shows the progress page, fills once by itself with the remembered settings and layer, and closes when done. Not applicable since 2026-12-17: [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] removed Repeat tone ([[CHG-20261214-Fixes-After-Trying-Build-0-1-11]]), so there is no such item to check.
- [~] With nothing picked since the plugin started, it opens the main screen with the line "No tone was picked yet. Repeat tone will use what you choose here." Not applicable since 2026-12-17: [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] removed Repeat tone ([[CHG-20261214-Fixes-After-Trying-Build-0-1-11]]), so there is no such item to check.
- [~] When the fill cannot start or fails, the page shows the main screen's message, a "Settings" button that opens the main screen with the same outline, and ✕. Not applicable since 2026-12-17: [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] removed Repeat tone ([[CHG-20261214-Fixes-After-Trying-Build-0-1-11]]), so there is no such item to check.
- [x] Unit tests: the flag (false at start, set by a change, set by a fill); the texts; any pure decision, such as which page Repeat tone opens and which message it shows.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [x] The README names the second menu item; [[FEAT-0001-Tone-Fill-First-Version]] and [[TST-0002-Tone-Fill-On-Device]] (the device steps below) match.
- [x] A change note states the new menu item and that it forgets the tone when the Supernote restarts the plugin.
- [x] A build made with `npm run build:plugin` and copied with `npm run install:device`; Edwin is told the version. (0.1.5, versionCode 5, built and copied to MyStyle, md5 bcd5ec7b02046300a9eeacfd6f183691 on both sides; Edwin is told in the report)

## Steps
- [x] `src/buttons.ts` and `index.js`: the second button.
- [x] `src/plan.ts`: the flag, the texts, and a pure function for which page to show.
- [x] `App.tsx`: handle both button ids; the progress page; the automatic start with its guard; the "Settings" button.
- [x] Tests, README, TST-0002 steps, change note.

## Device steps for TST-0002
1. Fill an outline from the "Tone fill" screen. Lasso another outline and tap "Repeat tone". Expect: no settings shown; the progress page shows the same tone; the same tone is drawn; the page closes by itself.
2. Restart the Supernote. Lasso an outline and tap "Repeat tone". Expect: the main settings screen, with the line "No tone was picked yet. Repeat tone will use what you choose here."
3. Lasso an open outline and tap "Repeat tone". Expect: the gap message, a "Settings" button and ✕; Settings opens the main screen with that outline.

## Acceptance checks reopened
- [[TST-0002-Tone-Fill-On-Device]], step 1 (the lasso menu now has two items) and the new steps above.

## Notes
- My reading of "one tap": a menu item that fills without the settings. Edwin asked "If that is what is meant by one tap?"; he is answered in chat. The page with the progress bar is there because the SDK has no small dialog, not to ask anything.
- "Last picked" is my reading as the settings the main screen would open with, so it includes the layer, Old tone, Close gaps and Inner shapes, not only the Tone and Fade.
- Depends on [[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]: a repeated fill with Replace on the outline's own layer must not remove the outline, and with no settings shown the user has no chance to switch to Keep first.
- Risk scan, 2026-12-12: a second menu item, no new dependency, setting outside the screen, path or permission. The fill time stays as it is ([[RISK-0001-A-Fill-May-Take-Too-Long]]); the progress page shows it.
- Impact analysis: the feature has no `REQ-*` notes. [[FEAT-0001-Tone-Fill-First-Version]] said "The lasso menu gets a 'Tone fill' item"; it now names both items.

## Outcome
2026-12-12. The code, the unit tests, the README and the device steps are done; the change note and the build are left for close-out.

- The lasso menu registers "Repeat tone" (id 101) beside "Tone fill" in `index.js`.
- `src/plan.ts` keeps the flag: `wasPicked()` is false when the plugin starts. `rememberSettings` sets it, so every change on the screen does, and every fill calls `markPicked()`.
- `openingFor(buttonId, picked)` decides what a press opens: the settings, the settings with the line "No tone was picked yet. …", or the Repeat tone page.
- `repeatState(...)` decides where the Repeat tone page stands: still reading, ready to fill, filling, or stopped with the settings screen's own message. The page starts the fill only when it is ready.
- In `App.tsx`, one state holds what the press opened. A ref (`autoStarted`) is cleared by every press and set just before the page starts its fill, so one press starts at most one fill. A second ref (`filling`) stops any fill from starting while another runs, from the page or from the Fill button.
- The page shows the title "Repeat tone" with ✕, the "Found ..." line, the Tone and Fade values, the cost line and the bar of squares. When it stops, it shows the message, a "Settings" button that opens the settings screen with the same outline, and ✕.
- Checks: `npx tsc --noEmit` clean, `npx eslint src App.tsx index.js __tests__` no warnings, `npm test` 236 passed of 236.
- Not yet seen on the device: the three new steps in [[TST-0002-Tone-Fill-On-Device]] (25 to 27), and step 1 for the two menu items. The boxes above for those behaviours stay open until that run.

Closed as done on 2026-12-12 with the device run left to [[TASK-0004-Run-The-First-Build-On-A-Supernote]], as for TASK-0005 to TASK-0007: the code and the unit tests are finished, the change note [[CHG-20261212-Repeat-Tone-Menu-Item]] is written, and build 0.1.5 (versionCode 5) is on the Supernote (md5 bcd5ec7b02046300a9eeacfd6f183691 on both sides). Nothing of 0.1.5 has run on the device yet. The three boxes about what the page does on the device stay open until TST-0002 steps 25 to 27 have run.
