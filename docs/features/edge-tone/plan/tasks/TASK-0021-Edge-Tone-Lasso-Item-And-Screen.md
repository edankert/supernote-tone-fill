---
type: "[[task]]"
id: TASK-0021
title: "The Edge tone lasso item and its screen"
status: done
phase:
owner: user:edwin
created: 2026-12-13
updated: "2026-12-17"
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
9a. **No tone on the chosen side** (coordinator, 2026-12-13). `findEdgeBand` can return a band with no cells, for example a level line with the arrow pointing along it. The screen then shows "No tone lands on that side of the lines. Turn the arrow, or choose Both." in place of the cost line, and Fill is off. The text lives in `src/plan.ts` and is unit-tested.
10. Every row text, the Edge tone Pattern text included (it must name Strokes), stays within `ROW_DESCRIPTION_MAX` (85 characters).

### The Tone page in Edge tone
11. The rows greyed out follow `toneRowApplies` as for Tone fill with a fade on, because the band always fades: "Toward the light" applies to Lines, Crossed, Along and Layered. For Strokes, Angle and "Toward the light" are greyed.
12. The Sample shows the tone beside a level line along the top of the sample, on the side below it, at the chosen width cut to the sample's height (assumption).
13. **The page fits without scrolling.** In Edge tone the Pattern row lays its seven buttons out four to a row (Lines, Crossed, Dots, Solid / Along, Layered, Strokes), so it takes two rows of buttons as in Tone fill (coordinator, 2026-12-13: rows of three left only about 19 of 1,365 layout units). The rule is in `src/plan.ts` with a unit test. Measure the page's height in layout units as [[TASK-0016-Style-Row]] did and give the number in the Outcome. Tone fill's page stays as it is, three to a row.

### What is remembered
14. Edge tone has its own remembered Side and Width. Pattern, Angle, Density, Size, Hand, "Toward the light" and Shade are shared with Tone fill. Close gaps, Old tone and Layer are shared too (assumption).
15. **Strokes is Edge tone's own.** Picking Strokes in Edge tone is remembered for Edge tone alone (for example a setting `edgeStrokes: true`), and the shared Pattern keeps its value, so Tone fill never opens on a pattern it does not offer. Picking any other pattern in Edge tone sets the shared Pattern and leaves Strokes. A tap on a Style that sets a pattern (Clean lines, Etching, Loose pen) also leaves Strokes; Plain keeps it.
16. Like every setting, these are kept until the Supernote restarts the plugin.

### "Repeat tone"
17. "Repeat tone" repeats whichever of Tone fill and Edge tone was used last: a change on its screen or a fill counts as use, as `markPicked` counts today. After Edge tone it reads the lassoed lines, finds the band with the remembered Side and Width, and fills, on open lines too. When the band has no cells, the Repeat tone page stops with the message of 9a. Before any tone was picked it opens the Tone fill settings with `NOT_PICKED_NOTE`, as today.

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
Replace removes old tone inside the new band. After a fill with Side Right, a second fill of the same line with Side Left leaves the first tone on the right. Should Replace instead clear both sides of the lines within the width? That would also remove Tone fill's tone near the line inside a closed outline. Built as stated until Edwin answers. The coordinator decided on 2026-12-13 to keep it so in this task: Replace is not widened.

## Definition of Done
- [x] Two lasso items of this plugin show, each with its own picture: Tone fill (100) and Edge tone (102). Reworded on 2026-12-14: this box listed Repeat tone (101) as a third item, and [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] removed Repeat tone on Edwin's "probably needs to be removed", so the box as written could never be met. Still open because nothing of build 0.1.12 has run on the Supernote. Met on 2026-12-15 on the installed 1.0.0: [[TST-0006-Install-Published-Release-On-Device]] step 4 and the Evidence of 2026-12-15 22:52 (Edwin: the lasso menu shows "Shape tone" and "Edge tone", each with its own picture), and [[TST-0002-Tone-Fill-On-Device]] step 49 (Edwin: "Step 49 works correctly.").
- [x] The Edge tone screen has the rows above, the Side pad with Both, the Width row, the "Found ..." line, the cost line and Fill; it fills by the band of [[TASK-0019-Edge-Tone-Band-And-Its-Fade]] with every pattern, Strokes included.
- [x] Unit tests in `__tests__/plan.test.ts` for everything added to `src/plan.ts`: `openingFor` for 100, 101 and 102, and for Repeat after Tone fill and after Edge tone; the Edge tone rows and their order; the Side choices (eight arrows and Both) and the Width choices and defaults; every new text within 85 characters, the Edge tone Pattern text naming Strokes; `toneRowApplies` in Edge tone, Strokes included; Strokes kept apart from the shared Pattern (picking Strokes leaves the shared Pattern, picking Lines leaves Strokes, a Style that sets a pattern leaves Strokes); the remembered Side and Width; the "Found ..." line for open lines, for a closed cloud and for nothing; the cost line with strokes; the old tone to remove with the band as the region.
- [x] `App.tsx` has no automated test (the project has none for the screen); the device steps of [[TST-0004-Edge-Tone-On-Device]] check it. Say so in the Outcome.
- [~] The Tone page fits without scrolling in Edge tone and in Tone fill; the Edge tone main screen fits too. Both heights in layout units are in the Outcome. Evidence: both heights are in the Outcome ("Page heights"). Shape tone's Tone page and Shading page do not scroll on the tablet: [[TST-0002-Tone-Fill-On-Device]] step 53, Edwin, 2026-12-15: "There is no scroll on the pages anymore." Edwin also looked at Edge tone's Tone page in steps 49 and 50 and reported nothing about scrolling. Waits on TST-0005 step 16 on the tablet (not yet run, 2026-12-17), which reads the bottom of Edge tone's main screen.
- [x] Works with `BENT_LINE_AS` set to `'pieces'`.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [x] The README describes Edge tone, its rows, Strokes and what "Repeat tone" repeats, and the known limits (a cloud with an open bottom gets no tone there; no tone outside a closed outline). No other plugin or artist is named; "Smart Straight Line" is the only name for the Supernote's straight lines.
- [x] [[FEAT-0001-Tone-Fill-First-Version]] mentions the third lasso item and that "Repeat tone" may repeat Edge tone, with a link to this task.
- [x] Every step of [[TST-0004-Edge-Tone-On-Device]] matches what was built.

## Outcome
Built on 2026-12-13; not yet built into a plugin or run on the Supernote.

**What was built.**
- **The lasso item.** `src/buttons.ts` has `BUTTON_EDGE_TONE = 102`. `index.js` registers "Edge tone" as the third item, with the same icon, `editDataTypes: [0, 5]`, `showType: 1`, in notes only.
- **Which screen opens.** `Opening` has a field `kind: 'fill' | 'edge'`. `openingFor(buttonId, usedLast)` now takes the screen used last (`lastUsedKind()`) instead of a yes or no: 100 opens Tone fill, 102 opens Edge tone, and 101 opens the Repeat tone page of the screen used last, or the Tone fill settings with `NOT_PICKED_NOTE` before any use. `markPicked(kind)` records the screen; `rememberSettings(settings, kind)`, `rememberEdgeSettings` and every fill call it. `wasPicked()` stays.
- **Edge tone's own choices.** `EdgeSettings` is `{side, width, strokes}`, starting on Both, Medium and `false`, kept by `recallEdgeSettings` and `rememberEdgeSettings` until the plugin restarts. Everything else is the shared `ToneSettings`, Close gaps, Old tone and Layer included.
- **Strokes kept apart.** `pickEdgePattern` sets only `strokes` for Strokes and the shared Pattern for the other six. `applyEdgeStyle` leaves Strokes for Clean lines, Etching and Loose pen, and keeps it for Plain. `edgePatternOf` gives the pattern Edge tone draws. `styleOf` now accepts `'strokes'`, so the Style row shows Plain for Strokes with Hand Even and Stops.
- **The rest of the screen's rules, all in `src/plan.ts`:** `EDGE_MAIN_ROWS`, `EDGE_ROW_NAMES`, `EDGE_ROW_DESCRIPTIONS` with `rowDescription(kind, row)`, `SIDE_PAD` and `sideWords`, `EDGE_WIDTH_CHOICES`, `rowApplies(kind, pattern, row, fade)` (Edge tone judges the rows with `EDGE_FADE_SHAPE`, a fade that is always on), `edgeToneSummary`, `edgeSummary`, `edgeOptionsOf`, `edgeToneOptionsOf`, `edgeFoundSentence` and `foundLine`, `EMPTY_BAND_MESSAGE` with `edgeCostLine`, and `edgeSampleBand`. `costLine`, `fillMessage` and `toneSummary` accept Strokes and count it as "strokes". `repeatState` accepts Edge tone's band as well as Tone fill's area.
- **`App.tsx`** only wires these in: it keeps the Edge tone choices in state, finds the band with `findEdgeBand` when the screen is Edge tone, draws with `edgeLines`, and shows the Edge tone rows. Tone fill's path is the same code as before.

**The Edge tone screen as built.** Title "Edge tone". Under it the "Found ..." line, for example "Found 3 lines and 1 closed area, 420 × 300 px." or "Found 1 line, 120 × 300 px.", then the Sample row, then these rows:
- **Tone**: the "Change" button with the tone's values; text as Tone fill's.
- **Side**: the eight arrows of the Fade page's pad with "Both" in the middle, in a smaller font so the word fits the cell. Text: "The tone goes to the side of each line that the arrow points to."
- **Width**: Narrow, Medium, Wide. Text: "How far the tone reaches from the line."
- **Close gaps**: Off, Small, Large. Text: "Bridges small gaps, so a nearly closed outline gets its tone inside only."
- **Old tone**: Replace, Keep. Text: "Replace: old tone where the new tone goes is removed. Keep: the new tone is added."
- **Layer**: as in Tone fill, with Tone fill's texts.
- Then the cost line, for example "131 strokes, about 12 seconds", or "No tone lands on that side of the lines. Turn the arrow, or choose Both." with Fill off, and Fill.

On the Tone page in Edge tone, three texts differ from Tone fill's. Style: "One tap sets Pattern, Hand and Toward the light. Density, Size and Shade stay." Pattern: "Lines, Crossed, Dots, Solid, Along, Layered, or Strokes: short strokes off the line." Angle: "The direction of the lines, or of the rows of dots. Along follows your lines instead." The Pattern row lays its seven buttons out four to a row: Lines, Crossed, Dots, Solid, then Along, Layered, Strokes. Tone fill's Pattern row stays three to a row. The rule is `choicesPerRow` and `choiceRows` in `src/plan.ts`, moved there from `App.tsx`. The Repeat tone page after Edge tone shows the Tone row and a row "Side and width" (for example "↖ Top left", "Medium") in place of the Fade row.

**Page heights**, by the sum of the styles' sizes as [[TASK-0016-Style-Row]] did, not measured on the device. The screen is 1,365 layout units high.
- **Tone page in Edge tone: about 1,286**, the same as Tone fill's. Title bar 72 + Sample 124 + Style 124 + Pattern 146 (two rows of buttons: 2 × 52 + 8, plus 34 of padding and line) + six rows of 124 + cost line and footer 76. Rows of three would have taken three rows of buttons and about 1,346, leaving 19 units for an estimate nobody has checked; the coordinator chose four to a row on 2026-12-13. Four buttons fit the control column: the Style row already shows four with two-word labels.
- **Tone page in Tone fill: about 1,286**, unchanged.
- **Edge tone main screen: about 1,260.** Title bar 72 + "Found ..." band 54 + Sample 124 + Tone 136 + Side 218 (3 × 56 + 2 × 8 + 34) + Width, Close gaps, Old tone and Layer 4 × 124 + footer with the cost line and Fill 160. About 1,306 when the Tone row's values wrap to a second line, about 1,338 with the handwriting message as well. The same sum gives Tone fill's main screen about 1,178 (TASK-0016 said about 1,170).

**`src/supernote.ts` did not change.** `drawTone` takes any `Region`, and the band is one. So the marks go in as Tone fill's do, tagged `tone-fill`, on the chosen layer, with bent lines by `BENT_LINE_AS`. Replace runs `toneElementsToRemove` with the band as the region, `REMOVE_SLACK_CELLS` and `replaceRule` unchanged.

**Readings and departures.**
- The two additions of the coordinator are in the note: item 9a (no tone on the chosen side) and the decision on Replace under the open question.
- The size in the "Found ..." line is the extent of the lines' centre points, not of the band. The count is of strokes as drawn, so a cloud drawn as ten strokes reads "10 lines".
- Five texts differ in Edge tone, as item 7 allows: Close gaps and Old tone spoke of filling an outline, Style named the Fade, Pattern left out Strokes, and Angle spoke of walls. The others are Tone fill's own.
- The sample's line is the top edge of its frame. The band is found for a line 4 px wide along the sample's top. At 120 px, Wide fits inside the 140 px sample, so the cut to the sample's height never applies with today's widths.
- The empty-band message also stands on the Tone page, under its rows, where that page shows the cost line.
- "Settings" on the Repeat tone page opens the settings of the screen it was repeating.
- `openingFor` changed its second parameter from a yes or no to the screen used last, so its four existing tests were rewritten. No other existing test changed.

**Not checked without the device.** Whether the three items show in the lasso menu. The page heights above, and whether "Both", "Narrow" and the four pattern buttons in a row look right. How long `findEdgeBand` takes on the Supernote when Side, Width or Close gaps is tapped (17 to 56 ms on the Mac, [[TASK-0019-Edge-Tone-Band-And-Its-Fade]]); the screen finds the band again on each of those taps. Whether Replace removes the old edge tone on the device. Polygons for Along ([[RISK-0002-Device-Calls-Not-Yet-Run]]). All of these are steps of [[TST-0004-Edge-Tone-On-Device]].

**Evidence for the ticked boxes.**
- The screen's rows, Side pad, Width row, "Found ..." line, cost line and Fill are in `App.tsx`, from `EDGE_MAIN_ROWS`, `SIDE_PAD` and `EDGE_WIDTH_CHOICES`. The unit test "draws every pattern in the band" fills a cloud's band with all seven patterns.
- Unit tests: 21 new in `__tests__/plan.test.ts`, in the block "Edge tone, the third lasso item (TASK-0021)" and in "Repeat tone", one for each item of the box.
- `App.tsx` has no automated test; [[TST-0004-Edge-Tone-On-Device]] checks it.
- `'pieces'`: the same test draws every pattern with `drawnElements(lines, 'pieces')` and finds straight lines only.
- `npm test`: 398 passed, 0 failed, 4 suites (377 before). `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0. The fingerprint test of build 0.1.8 passes untouched.
- README: the section "Tone beside a line: Edge tone", the Repeat tone section and two limits. The test that looks for artist names in the README passes.
- [[FEAT-0001-Tone-Fill-First-Version]]: "The screen" and "Repeat tone" name the third item and link this task.
- [[TST-0004-Edge-Tone-On-Device]]: steps 1, 5 and 8 name what the screen shows; a level line drawn with Smart Straight Line is added to the setup, with step 11 for the empty band.

The box "Three lasso items show" was settled on 2026-12-15 (see the box). The box on page heights stays open: the heights are in the Outcome, but the fit on the device is not settled for the Edge tone main screen.

## Device steps
[[TST-0004-Edge-Tone-On-Device]], all steps. The implementer adjusts them to what was built.

## Notes
- Risk scan, 2026-12-13: no new dependency, permission, environment variable or path. A new button id (102) is a new registration with the device, like 101 was; nothing else changes in how the device is called.
- Impact analysis, 2026-12-13: no `REQ-*` or `ADR-*` notes. "Repeat tone" and the shared settings of [[FEAT-0001-Tone-Fill-First-Version]] change as described; Tone fill's own screen and fills do not.
