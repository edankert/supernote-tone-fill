---
type: "[[task]]"
id: TASK-0093
title: "A question mark under Fill opens a page that shows how to use the plugin"
status: backlog
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-23
source: ["Edwin, 2026-12-23: \"Update the edge fill and shape fill pages to support the new way the fill / cancel button location, the new status location and the how to/help functionality.\""]
parent: "[[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]]"
effort: "M"
due: ""
depends: ["[[TASK-0092-The-New-Title-Bar-And-The-Message-Band]]"]
blocks: []
related: []
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0013-The-New-Look-And-The-Help-Page-On-Device]]"]
---

# A question mark under Fill opens a page that shows how to use the plugin

A round "?" stands at the right end of the message band on Shape tone and Edge tone, under "Fill". It opens "Tone Fill Help": short topics with numbered steps and small pictures. The place and the form are the same in every plugin (REF-0008 in supernote-plugins-common; Edwin, card aff6f16b367d).

## Definition of Done
- [ ] `src/HelpPage.tsx` is a byte copy of the shared file and is in the test that holds the hashes.
- [ ] The "?" shows on both main screens, also when nothing can be filled, and not while a fill runs. The pages behind a row have none.
- [ ] The page has the white bar with ‹. After ‹ every choice, the piece in the sample and the message are as they were.
- [ ] The topics are in `src/helpTopics.ts`, as below. Every step has at most 20 words and every topic at most five steps. The words in quotes come from the constants of the screens, and a test compares the rest with the code that shows them.
- [ ] Every sentence is checked against the code. Where one is wrong, the sentence is corrected here and in the code.
- [ ] The tone in the pictures comes from the plugin's own maths, worked out once and only when the page is first opened, so opening Shape tone gets no slower. A test caps the number of lines on the page.
- [ ] `README.md` says in one line that the "?" opens the help.
- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint` and `validate-docs.sh` pass.

## The topics
**Fill a shape with tone** (pictures: a closed outline with a lasso round it; the same outline filled with lines)
1. Draw a closed outline.
2. Select it with the lasso.
3. Tap "Shape tone" in the lasso menu. It can be behind "⋯".
4. Change the settings if you like, then tap "Fill".

**Put tone beside a line** (pictures: a bent line with a lasso round it; the same line with tone along one side)
1. Draw one or more lines. They need not close.
2. Select them with the lasso and tap "Edge tone".
3. Tap "Shadow" and choose where the light comes from.
4. Choose "Form" for the shaded side of a shape, or "Cast" for the shadow a line throws.
5. Tap "Fill".

**See the tone before you fill**
1. The left box shows all of it. The right box shows a piece at its real size.
2. Drag the frame in the left box to see another piece.
3. Tap twice on the right box to go back to the first piece.

**Shade a shape** (pictures: a round outline with "Flat" and with "Form", lit from the top left, each with its name)
1. On "Shape tone", tap "Shading".
2. Choose "Flat" to shade straight across, or "Form" to follow the outline.
3. Tap an arrow at "Light" to choose where the light comes from.

**Shapes inside the outline** (three pictures of an outline with a circle in it, each with its text)
- "Fill": the tone runs under the inner shapes.
- "Skip": the inner shapes stay empty.
- "Each": every closed area gets its own tone.

**When the outline has a gap**
1. Set "Close gaps" to "Small" or "Large".
2. If that does not help, close the gap with the pen and select the outline again.

**Change or remove tone**
1. To change it, select the same outline and fill again. "Replace" removes the old tone.
2. To remove it, tap the Supernote's undo right after the fill.
3. After a "Replace", keep tapping undo until the old tone is back.
4. An outline on the tone's own layer: replacing its tone can't be undone.
5. To hide the tone, hide its layer in the Layers panel.
