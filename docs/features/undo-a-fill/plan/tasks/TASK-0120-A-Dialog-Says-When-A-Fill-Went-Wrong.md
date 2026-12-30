---
type: "[[task]]"
id: TASK-0120
title: "A dialog over the note says when a fill went wrong"
status: done
phase:
owner: agent:claude
created: 2026-12-30
updated: 2026-12-30
source: ["Edwin, 2026-12-30, card ddeca4ee14db on ISS-0007: \"Yes, show the dialog when a fill fails or draws only a part\""]
parent: "[[ISS-0007-Nothing-Is-Said-When-A-Fill-Fails]]"
effort: "M"
due: ""
depends: []
blocks: []
related: ["[[TASK-0104-The-Screen-Always-Closes-After-Fill]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# A dialog over the note says when a fill went wrong

After a fill that failed, drew only a part or left something undone, the Supernote's own dialog says so over the note. The screen still closes after every fill. After a fill that did what the screen promised there is no dialog.

This replaces point 2 of the rule in [[TASK-0104-The-Screen-Always-Closes-After-Fill]], "Nothing is said after a fill", for fills that went wrong. The rule for every plugin is in REF-0008 of `supernote-plugins-common`, under "Differences that are known and kept". How the dialog behaves is in REF-0014 there.

## When, and what it says
The first of these that applies. The texts go in `src/plan.ts`, worked out by one function from the report, so jest can test each.

| What happened | The dialog says |
|---|---|
| The fill threw, or drew nothing and removed nothing | The fill failed. Nothing was drawn. |
| Drew nothing, and old tone was removed | The fill failed. The old tone is gone and nothing new was drawn. |
| Drew fewer marks than asked | Only part of the tone was drawn. |
| Undo way `lost` | The tone was drawn, but it may be in the wrong place. |
| Tone of a neighbouring fill could not be put back | The tone was drawn, but some tone next to it is gone. |
| Any other `removeFailed` | The tone was drawn, but old tone may still be there. |
| The note was not reloaded | The tone was drawn, but the page may not show it. Close the note and open it again. |

- A fill that threw with a sentence written for the user, such as `layerFailedMessage`, shows that sentence in place of the first one. A device error or code never shows; it stays in the device log.
- Each sentence must be true in every case that leads to it. Follow the paths in `src/supernote.ts`; where one is not true, change the split and say so in the Outcome.
- **No dialog:** only undo was lost (the band says that before the fill), the tablet slept, or the tone's layer is still open. These are in the device log as before.

## How
1. The screen closes first (`closeScreen`), and Fill is free again before the dialog is asked, so an unanswered dialog blocks nothing.
2. Then `NativeUIUtils.showRattaDialog(text, 'Close', 'Open again', false)`, called in `src/supernote.ts`. It answers `false` for "Close" and `true` for "Open again". Each call and answer leaves a line in the device log.
3. **Open again:** `PluginManager.showPluginView()`. The lasso selection is gone after a close, so the screen keeps the outline and the choices it had, and Fill can be pressed again. The layers are read again first, because the failed fill may have made the new layer; the layer is then chosen by its name, as at an opening. The main page shows. When the view does not open, the log says so and nothing else happens.
4. **The dialog cannot be shown** (it throws, or answers something other than true or false): the text stands as a warning in the band at the next opening, once.
5. **The screen cannot be closed:** the text stands in the band, and no dialog is asked.
6. An answer that comes after a new opening changes nothing of that opening.

Comic Panels has this built (`tellUnfinished` in its `App.tsx`, `askUnfinished` and `showScreen` in its `src/supernote.ts`). Its "Open again" reads the page anew, which Tone Fill can't, because it needs the selection.

## Definition of Done
- [x] Every row of the table has a test for its text, and the endings without a dialog have a test that none is asked.
- [x] The screen closes before the dialog is asked, tested by the order of the calls, for Shape tone and Edge tone.
- [x] "Close" does nothing more. "Open again" shows the screen with the outline and the choices as they were and with the layers read again, and Fill draws again.
- [x] A dialog that cannot be shown, a screen that cannot be closed or opened, and an answer after a new opening each have a test.
- [x] The README and the help page say nothing that is no longer true.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [x] On the tablet: what "Open again" does after a close is measured, or this note says that it is not. It is not measured, see "Outcome".

## Outcome

A fill that failed, drew only a part or left something undone now shows the Supernote's dialog over the note, after the screen has closed. The buttons are "Close" and "Open again". A fill that did what the screen promised shows no dialog.

**What "Open again" does after a close is not measured on a tablet.** No fill has gone wrong on a Supernote with this code yet, and there is no easy way to make one go wrong.

One row of the table changed. "The tone was drawn, but the old tone could not be removed." became "The tone was drawn, but old tone may still be there." The old sentence is not true when the page could not be read (`getElements failed`): the plugin then does not know whether there was old tone.

One other sentence changed. The message for a layer that was made and did not open said "Close this screen and fill again". The screen is already closed when the dialog shows, so it now says "Fill again".

These sentences written for the user are shown as they are: the layer could not be made, the layer did not open, the note has no layers, there is no layer to draw on, and Tone Fill works in notes only. `userError` in `src/plan.ts` marks them. Every other error gives "The fill failed. Nothing was drawn." A missing permission is one of those.

Choices made where the note allowed two readings:

- The kept words of a dialog that could not be shown are a warning above the band's usual text, also above the undo warning. A change of a setting or a new fill takes them away, like other messages about what went wrong.
- "Open again" reads the layers first and then shows the screen, so the screen never shows the old layers. If the layers can't be read, the screen still opens with the layers it had, and only the device log says so.

## Evidence

- `npm test`: 25 suites passed, 1340 tests passed, 0 failed. `npx tsc --noEmit` and `npm run lint` reported nothing.
- The texts: `__tests__/plan.test.ts`, "what the dialog says after a fill that went wrong".
- The order of close and dialog, "Close", "Open again" and the failure cases: `__tests__/screens.test.tsx`, on both screens.
- The dialog call and `showPluginView`: `__tests__/supernote.test.ts`.
- The longest dialog text as a warning in the band fits in the six windows: `__tests__/smaller-screens.test.tsx`.
- The help page has no sentence about what happens after a fill, so it did not change. The README says it in step 5.
- Faults put in on purpose, each caught by a failing test and then removed: the dialog asked before the close; an old opening's answer applied; the layers not read again; the kept words never cleared; the dialog asked when the screen stayed open; the "old tone is gone" row dropped; the layer-did-not-open error not marked for the user; "Close" treated as "Open again".
