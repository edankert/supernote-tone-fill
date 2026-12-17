---
type: "[[task]]"
id: TASK-0036
title: "A Background row in Edge tone: a solid colour under the band"
status: done
phase: 
owner: user:edwin
created: 2026-12-14
updated: "2026-12-17"
source: ["Edwin, 2026-12-14, after trying build 0.1.15: \"The background fills the whole shape is this correct, it probably is for the shape fill (although it might be a nice option, shade only) but don't we need a background option for the edge fill as well?\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "M"
due: ""
depends: ["[[TASK-0034-A-Background-Colour-Under-The-Marks]]"]
blocks: []
related: ["[[TASK-0019-Edge-Tone-Band-And-Its-Fade]]", "[[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# A Background row in Edge tone: a solid colour under the band

Edge tone's Tone page gets the Background row that Shape tone has. With a colour chosen, a fill first draws that colour solid over the band (the strip along the lassoed line that Edge tone shades), then the pattern's marks over it. Edge tone had no such row: [[TASK-0034-A-Background-Colour-Under-The-Marks]] built it for Shape tone only.

Edwin's words are in `source`. The use is the same as in Shape tone: white or black marks on a grey band, or light marks on a dark band.

## The behaviour
1. **The row.** Edge tone's Tone page shows Background under Shade, with the same five squares and the same start (None). Shape tone and Edge tone share the setting, as they share Shade.
2. **When it applies.** With every pattern but Solid, which is one colour already. This includes Strokes, the pattern only Edge tone has. With Solid the row is greyed out and nothing extra is drawn, as in Shape tone.
3. **What is drawn.** The band's whole area in the background's colour, solid: wherever Edge tone would draw the band with these settings, over its full width. The rows that thin the marks out do not reach the background: Density, Size, Hand, Angle, and the band's fade. The rows that decide where the band lies do: its width, its side, and the light's rules for form and cast shadows ([[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]]). So where the light leaves no band, there is no background either.
4. **The order.** The background's marks go in first, the pattern's over them, in the same fill and both insert calls, as in Shape tone (the groups of TASK-0034).
5. **The texts.** The row's two texts stay as they are. The cost line counts the background's marks apart, as in Shape tone ("412 marks, 96 of them the background, about 43 seconds"). The main screen's Tone row names the background when one is drawn. The Layer row shows the White text when the background is White.
6. **The sample** on the Tone page draws the background under the marks in Edge tone too.
7. **Replace** removes the background's marks with the rest of the old tone: they carry the same tag.
8. **The outline's ink.** Edge tone draws beside a line, not inside a closed outline. If the rule of TASK-0034 for White (stop at the ink) has a counterpart in Edge tone, the background follows it; the Outcome says what was found.

Not in this task: a choice in Shape tone to put the background under the shaded part only. Edwin called it a nice option; it waits for his answer.

Files: `src/plan.ts`, `__tests__/plan.test.ts`, `App.tsx` if the row or the sample needs it, `src/tone.ts` only if the band's solid marks cannot be made with what exists, the README's lines on Background, [[TST-0002-Tone-Fill-On-Device]] (new steps), and a picture under `docs/images/` made with the real code: bands with Lines, Dots and Strokes, in Shade Black and White, over the five backgrounds, with and without the light.

Constraints: only the coordinator builds and commits. Other plugins and artists are named only in notes under `docs/`. Never write "shape tool". No temporary scripts in the repo. `App.tsx` has no automated test: logic goes in `src/plan.ts` with tests, and each changed path in `App.tsx` is read twice. The tag `tone-fill` does not change.

## Risk scan for this task
No new dependency, permission, setting or path. A background adds marks to every Edge tone fill that uses it, so such a fill takes longer; the cost line shows the count before the fill ([[RISK-0001-A-Fill-May-Take-Too-Long]]).

## Definition of Done
- [x] Edge tone's Tone page shows the Background row, and it applies as in step 2. Evidence: `tonePageRows('edge')` now gives every row; tests "shows the Background row on Edge tone's Tone page ..." and "applies with every pattern but Solid, Strokes included ..." in `__tests__/plan.test.ts`.
- [x] A fill with a background draws the band's area solid first and the marks over it (steps 3 and 4), with unit tests for the area, the order and the cases where the light leaves no band. Evidence: the tests "covers the band with its Solid marks ...", "follows the band ...", "sends the background first ..." and "with Background None draws what Edge tone drew before ...".
- [x] The texts, the cost line, the sample and the Layer row follow steps 5 and 6. Evidence: the tests "names the background in the Tone row ...", "keeps a White background off the ink ..." (the Layer row) and "works the sample and the marks out again ...".
- [x] The picture is made with the real code and looked at; what looks wrong in it is written in the Outcome. Evidence: `docs/images/edge-background.png`.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. Evidence: 528 tests passed, 0 failed, 2026-12-14; tsc and eslint printed nothing.
- [x] On the Supernote: an Edge tone fill with a grey background and white marks shows the grey band under the marks, and Replace removes both. [[TST-0002-Tone-Fill-On-Device]] has the steps. Met on 2026-12-15 on 1.0.0: [[TST-0002-Tone-Fill-On-Device]] step 49 (Edwin: "Step 49 works correctly.").

## Outcome
Edge tone's Tone page now has the Background row, and a fill with a colour chosen draws the band solid in that colour before the pattern's marks. Nothing has been tried on the tablet yet; the last box waits for steps 49 and 50 of [[TST-0002-Tone-Fill-On-Device]].

**The area (step 3).** The background is the band's own Solid pattern: `edgeLines(band, {pattern: 'solid'})` in `src/tone.ts`, which reaches `addEdgeSolid`. Those are level lines 4 px wide, 3 px apart, over every cell of the band. Each line's open end is moved to where the band's tone reaches 0, so the solid covers the band over its full width. The band's cells are the same whatever Boundary and Core say. So Density, Size, Hand, Angle, "Toward the light", Boundary and Core leave the background unchanged, and Width, the light and Form or Cast move it. Where the light leaves no band, there is no background and Fill stays off. `src/tone.ts` did not change. The new function is `edgeBackgroundLines` in `src/plan.ts`.

**Counts.** For the ball and bent line of Edge tone's sample, moved onto the page, with Lines and the light at ↖: 10 lines without a background. With Light grey it is 69 marks, 59 of them the background ("69 marks, 59 of them the background, about 16 seconds"). With the light at Front the background has 77 to 82 marks.

**The ink (step 8).** Edge tone already has the counterpart of TASK-0034's White rule: a White shade stops the band at the line's ink, and any other shade lets it reach one cell under the ink (`underInk` in `edgeOptionsOf`). The background follows the same rule for its own colour. When the two colours fall on different sides of the rule, the background gets a band of its own, found with the marks' band. Replace then looks in the wider of the two, so it removes both.

**Readings.**
- Strokes counts as a pattern for the row, even when the shared Pattern behind it is Solid. Strokes is Edge tone's own setting, so the row follows the pattern Edge tone draws (`edgeBackgroundSettings`).
- The sample finds a band of its own for the background when the ink rules differ, as a fill does. Without it, white marks over a black band showed white slivers beside the ink in the sample, which the fill would not draw.

**Departures.** Four tests of TASK-0034 said that Edge tone has no Background row and draws no background. Their Edge tone lines were removed; their Shape tone lines are unchanged. Nothing else departs from the note.

**The picture.** `docs/images/edge-background.png` was made by a temporary script that runs the real sample code and converts its SVG with `rsvg-convert`. It shows Lines, Dots and Strokes in Shade Black and White over the five backgrounds, with the light at ↖ and at Front. What looks wrong in it:
- The background's edge toward the light is a staircase of cells, where the pattern fades out softly. Edge tone's Solid pattern has the same steps; the background makes them more visible.
- With the light at ↖ the pattern fades out well before the band's edge, so a wide strip of plain background lies on the lit side with no marks on it. That is what step 3 asks for, but it may not be what Edwin expects.
- White marks over White and Black over Black do not show. The row's text already warns about this.

**Tests.** 9 new tests in "A Background row in Edge tone" in `__tests__/plan.test.ts`; `npm test` gives 528 passed, 0 failed. The fingerprint tests did not change and pass.
