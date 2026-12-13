---
type: "[[task]]"
id: TASK-0021
title: "The Edge tone lasso item and its screen"
status: backlog
phase:
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Edwin, 2026-12-13: \"I just realise that I think we need another way to shade/apply tone, this should be edge based not shape based, please review and suggest if this makes sense, should this be another option or should this be a different menu-item or should it be a different plugin?\"", "Edwin, 2026-12-13: \"Also, review and suggest if this makes sense and what it should look like.\"", "Edwin, 2026-12-13: \"There is one thing I would like to investigate, how could this work with something like clouds, can you do some examples, straight lines are not necessarily correct there? (I assume all the current fill options and the new strokes would also be available for this?)\"", "Edwin, 2026-12-13, after the suggestion and the cloud examples: \"Go for it, make it so.\""]
parent: "[[FEAT-0003-Edge-Tone]]"
effort: "L"
due: ""
depends: ["[[TASK-0020-Strokes-Pattern]]"]
blocks: []
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0004-Edge-Tone-On-Device]]"]
---

# The Edge tone lasso item and its screen

The lasso menu gets a third item of this plugin, "Edge tone", beside "Tone fill" and "Repeat tone". It opens a screen with the rows Tone, Side, Width, Close gaps, Old tone and Layer, and on Fill it draws the edge tone of [[TASK-0019-Edge-Tone-Band-And-Its-Fade]] and [[TASK-0020-Strokes-Pattern]] on the tone layer. "Repeat tone" repeats Edge tone when it was used last.

Edwin's words are in `source`; the accepted design is on [[FEAT-0003-Edge-Tone]]. This task starts when [[TASK-0020-Strokes-Pattern]] is done.

Files: `index.js`, `src/buttons.ts`, `src/plan.ts`, `App.tsx`, `src/supernote.ts` (only where needed), `__tests__/plan.test.ts`, the README, [[TST-0004-Edge-Tone-On-Device]] (all steps, adjusted to what was built), [[FEAT-0001-Tone-Fill-First-Version]] (where it lists the lasso items and "Repeat tone").

Constraints (from [[FEAT-0003-Edge-Tone]]): the build is made when the coordinator closes this task out, with `npm run build:plugin` (never `./buildPlugin.sh` alone), and copied with `npm run install:device`; Edwin is told the version. Other plugins are named only in notes under `docs/`; artist names stay out of the code, its comments, the screen texts and the README. The Supernote's straight-line feature is "Smart Straight Line"; never write "shape tool". Polygons are unproven on the device ([[RISK-0002-Device-Calls-Not-Yet-Run]]), so everything here must also work with `BENT_LINE_AS` set to `'pieces'`. A geometry line has one width from end to end.

## The behaviour

### The lasso item
1. `src/buttons.ts` gets `BUTTON_EDGE_TONE = 102`. `index.js` registers it as the third item, name "Edge tone", the same icon, `editDataTypes: [0, 5]`, `showType: 1`, in notes only, as the other two.
2. `openingFor` opens the Edge tone screen for button 102. `Opening` says which screen: Tone fill or Edge tone (for example a field `kind: 'fill' | 'edge'`).

### The Edge tone main screen
3. The rows, top to bottom: Tone, Side, Width, Close gaps, Old tone, Layer. No Fade row and no Inner shapes row.
4. **Tone** opens the same Tone page as Tone fill. In Edge tone the Pattern row has seven choices, Strokes last; in Tone fill it keeps its six.
5. **Side** is the eight-arrow pad of the Fade page (`FADE_PAD`), with "Both" in its empty middle. Text: "The tone goes to the side of each line that the arrow points to." (64 characters). Default Both.
6. **Width**: Narrow, Medium, Wide (30, 60, 120 px). Text: "How far the tone reaches from the line." (39 characters). Default Medium.
7. **Close gaps, Old tone, Layer** as in Tone fill, with the same texts unless a text says something untrue for Edge tone; then an Edge tone text within 85 characters.
8. The "Found ..." line names the lines and the enclosed areas, for example "Found 3 lines and 1 closed area, 420 × 300 px." (wording the implementer's). With nothing lassoed it shows `NOTHING_MESSAGE`. Open lines are never an error, and `OPEN_MESSAGE` never shows in Edge tone.
9. The cost line above Fill counts the edge marks, with `costLine` and `MAX_MARKS` unchanged; "strokes" counts as strokes.
10. Every row text, the Edge tone Pattern text included (it must name Strokes), stays within `ROW_DESCRIPTION_MAX` (85 characters).

### The Tone page in Edge tone
11. The rows greyed out follow `toneRowApplies` as for Tone fill with a fade on, because the band always fades: "Toward the light" applies to Lines, Crossed, Along and Layered. For Strokes, Angle and "Toward the light" are greyed.
12. The Sample shows the tone beside a level line along the top of the sample, on the side below it, at the chosen width cut to the sample's height (assumption).
13. **The page fits without scrolling.** With seven patterns in rows of three the Pattern row takes three rows. Measure the page's height in layout units as [[TASK-0016-Style-Row]] did (about 1,286 of 1,365 today). If seven buttons in rows of three do not fit, lay the Pattern row out four to a row in Edge tone; give the number in the Outcome. Tone fill's page stays as it is.

### What is remembered
14. Edge tone has its own remembered Side and Width. Pattern, Angle, Density, Size, Hand, "Toward the light" and Shade are shared with Tone fill. Close gaps, Old tone and Layer are shared too (assumption).
15. **Strokes is Edge tone's own.** Picking Strokes in Edge tone is remembered for Edge tone alone (for example a setting `edgeStrokes: true`), and the shared Pattern keeps its value, so Tone fill never opens on a pattern it does not offer. Picking any other pattern in Edge tone sets the shared Pattern and leaves Strokes. A tap on a Style that sets a pattern (Clean lines, Etching, Loose pen) also leaves Strokes; Plain keeps it.
16. Like every setting, these are kept until the Supernote restarts the plugin.

### "Repeat tone"
17. "Repeat tone" repeats whichever of Tone fill and Edge tone was used last: a change on its screen or a fill counts as use, as `markPicked` counts today. After Edge tone it reads the lassoed lines, finds the band with the remembered Side and Width, and fills, on open lines too. Before any tone was picked it opens the Tone fill settings with `NOT_PICKED_NOTE`, as today.

### Drawing and Replace
18. The marks go to the device as Tone fill's do (`drawTone` in `src/supernote.ts`), tagged `tone-fill`, on the chosen layer, with bent lines by `BENT_LINE_AS`.
19. "Old tone: Replace" removes old tone near the band: `toneElementsToRemove` with the band as the region, the same slack (`REMOVE_SLACK_CELLS`) and the same rule (`replaceRule`) as Tone fill.
20. `src/supernote.ts` changes only if drawing or Replace needs it; say what changed in the Outcome.

## Assumptions
- The rows, the Side pad with Both in the middle, Both as default Side, and the widths: as on [[FEAT-0003-Edge-Tone]].
- **Close gaps, Old tone and Layer are shared with Tone fill.** The decision names only Side and Width as Edge tone's own.
- **The sample** shows a level line with the tone below it, whatever the Side, because the sample is a strip wider than it is high.
- **"Used last"** means the last screen changed or the last fill, whichever came later.

## Open question for Edwin (does not block)
Replace removes old tone inside the new band. After a fill with Side Right, a second fill of the same line with Side Left leaves the first tone on the right. Should Replace instead clear both sides of the lines within the width? That would also remove Tone fill's tone near the line inside a closed outline. Built as stated until Edwin answers.

## Definition of Done
- [ ] Three lasso items show: Tone fill (100), Repeat tone (101), Edge tone (102).
- [ ] The Edge tone screen has the rows above, the Side pad with Both, the Width row, the "Found ..." line, the cost line and Fill; it fills by the band of [[TASK-0019-Edge-Tone-Band-And-Its-Fade]] with every pattern, Strokes included.
- [ ] Unit tests in `__tests__/plan.test.ts` for everything added to `src/plan.ts`: `openingFor` for 100, 101 and 102, and for Repeat after Tone fill and after Edge tone; the Edge tone rows and their order; the Side choices (eight arrows and Both) and the Width choices and defaults; every new text within 85 characters, the Edge tone Pattern text naming Strokes; `toneRowApplies` in Edge tone, Strokes included; Strokes kept apart from the shared Pattern (picking Strokes leaves the shared Pattern, picking Lines leaves Strokes, a Style that sets a pattern leaves Strokes); the remembered Side and Width; the "Found ..." line for open lines, for a closed cloud and for nothing; the cost line with strokes; the old tone to remove with the band as the region.
- [ ] `App.tsx` has no automated test (the project has none for the screen); the device steps of [[TST-0004-Edge-Tone-On-Device]] check it. Say so in the Outcome.
- [ ] The Tone page fits without scrolling in Edge tone and in Tone fill; the Edge tone main screen fits too. Both heights in layout units are in the Outcome.
- [ ] Works with `BENT_LINE_AS` set to `'pieces'`.
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [ ] The README describes Edge tone, its rows, Strokes and what "Repeat tone" repeats, and the known limits (a cloud with an open bottom gets no tone there; no tone outside a closed outline). No other plugin or artist is named; "Smart Straight Line" is the only name for the Supernote's straight lines.
- [ ] [[FEAT-0001-Tone-Fill-First-Version]] mentions the third lasso item and that "Repeat tone" may repeat Edge tone, with a link to this task.
- [ ] Every step of [[TST-0004-Edge-Tone-On-Device]] matches what was built.

## Device steps
[[TST-0004-Edge-Tone-On-Device]], all steps. The implementer adjusts them to what was built.

## Notes
- Risk scan, 2026-12-13: no new dependency, permission, environment variable or path. A new button id (102) is a new registration with the device, like 101 was; nothing else changes in how the device is called.
- Impact analysis, 2026-12-13: no `REQ-*` or `ADR-*` notes. "Repeat tone" and the shared settings of [[FEAT-0001-Tone-Fill-First-Version]] change as described; Tone fill's own screen and fills do not.
