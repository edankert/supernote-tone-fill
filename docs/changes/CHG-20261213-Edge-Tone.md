---
type: "[[change]]"
id: CHG-20261213-Edge-Tone
title: "A third lasso item, Edge tone, draws tone in a band beside lassoed lines"
status: merged
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Edwin, 2026-12-13: \"I just realise that I think we need another way to shade/apply tone, this should be edge based not shape based, please review and suggest if this makes sense, should this be another option or should this be a different menu-item or should it be a different plugin?\"", "Edwin, 2026-12-13: \"Go for it, make it so.\""]
commit: "1001e83"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0003-Edge-Tone]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0019-Edge-Tone-Band-And-Its-Fade]]", "[[TASK-0020-Strokes-Pattern]]", "[[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]", "[[TST-0004-Edge-Tone-On-Device]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# A third lasso item, Edge tone, draws tone in a band beside lassoed lines

## Summary
The lasso menu now has a third item, "Edge tone". It draws tone in a band beside lines you lassoed, open or closed, on the side an arrow points to, and the tone fades to paper away from the line. "Repeat tone" now repeats whichever of Tone fill and Edge tone was used last. Tone fill itself is unchanged. Build 0.1.10 (versionCode 10) holds all of it, made on 2026-12-13 with `npm run build:plugin`; the commit field names the last of the three code commits (b586973, c4a4b73 and 1001e83). Nothing of Edge tone has run on the Supernote.

- **The screen** ([[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]). Rows: Tone, Side, Width, Close gaps, Old tone and Layer. Side is the eight-arrow pad of the Fade page with "Both" in the middle (the default). Width is Narrow, Medium or Wide: 30, 60 or 120 px where a line faces the arrow squarely. Tone opens the same Tone page as Tone fill, with a seventh pattern, Strokes. In Edge tone the seven Pattern buttons sit four to a row. When no tone lands on the chosen side (a level line with the arrow along it) the screen says so and Fill is off. Pattern, Angle, Density, Size, Hand, "Toward the light", Shade, Close gaps, Old tone and Layer are shared with Tone fill; Side, Width and the choice of Strokes are Edge tone's own.
- **The band** ([[TASK-0019-Edge-Tone-Band-And-Its-Fade]]). A spot gets tone when its nearest line faces the arrow; the band is widest where the line faces the arrow squarely and narrows to nothing where the line runs along it. A closed outline gets tone only inside, and an open line lassoed with it gets tone on its side, outside too. The band stops square at the free end of a line. Lines, Crossed, Dots, Solid, Along and Layered draw in the band. Picture: `docs/images/edge-tone-band.png`.
- **Strokes** ([[TASK-0020-Strokes-Pattern]]). Short straight strokes that start at the line and run away from it, turned 25 degrees anticlockwise, each ending at its own length, with none crossing in an inward corner. Edge tone only; Tone fill's six patterns are unchanged. Picture: `docs/images/edge-strokes.png`.
- **Repeat tone.** After Edge tone it repeats Edge tone, on open lines too. Before any tone was picked it still opens the Tone fill settings.

## Impact
- The lasso menu: a third item, "Edge tone" (button 102), beside "Tone fill" and "Repeat tone". The plugin has no `SUR-*` surface notes.
- A new Edge tone screen, and its Tone page with a seventh pattern. The Repeat tone page after Edge tone shows a row "Side and width" in place of the Fade row.
- The Tone page of Tone fill and the Tone fill screen are unchanged; a fingerprint test of build 0.1.8's marks passes untouched.
- No new device call. The marks go in through `drawTone` as Tone fill's do, tagged `tone-fill`; `src/supernote.ts` did not change.
- Risk scan: no new dependency, setting, path or permission. The mark counts are on [[RISK-0001-A-Fill-May-Take-Too-Long]]; polygons for Along stay unproven on [[RISK-0002-Device-Calls-Not-Yet-Run]].

## Known limits
- Edge tone does not always draw fewer marks than Tone fill. On the picture's cloud at 30 %, Medium: Lines 45 degrees draws 79 against 63, Lines 0 degrees 72 against 51, Solid 219 against 110; Dots draw 116 against 317. The 3000-mark limit applies unchanged.
- A closed outline gets tone only inside it; there is no tone outside (a cast shadow). A cloud drawn with an open bottom gets no tone there, because no line lies where its shadow belongs.
- The band is cut square at the end of a line, so on a slanted end the tone reaches a little past the line.
- Lines 0 degrees in the cloud shows a few lone dashes where a line's threshold is only just reached. Along has a small hook on the inner side of a tight bend. Strokes at 60 % read as a dark rim inside each bump, and with Both the strokes on the two sides are parallel and look like hatching across the line.
- "Old tone: Replace" clears old tone only inside the new band. After a fill with Side Right, a second fill of the same line with Side Left leaves the first tone on the right.
- Strokes is not offered in Tone fill.
- The lasso gives the plugin its rectangle, not its path, so the side cannot be picked by the lasso.

## Verification
- `npm test`: 4 suites, 398 tests, 0 failed (364 after TASK-0019, 377 after TASK-0020, 398 after TASK-0021). `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0. Recorded on [[TST-0001-Unit-Tests]].
- Time to find the band on the Mac: 17 ms for the cloud of the picture, about 50 ms for a 600 x 600 px outline. The Supernote is not measured.
- Pictures made with the real code and looked at: `docs/images/edge-tone-band.png` and `docs/images/edge-strokes.png`.
- Build 0.1.10 was copied to `MyStyle` on the Supernote (md5 e9b9413e11db0c6930e674798361fa01 on both sides). It replaces build 0.1.9 there and contains everything 0.1.9 had. It still has to be installed from `MyStyle`.

## Not proven
Nothing of Edge tone has run on the Supernote. Open on the device: whether the three items show in the lasso menu; whether the Tone page and the Edge tone screen fit without scrolling (about 1,286 and 1,260 of 1,365 layout units by a sum of sizes); whether "Both", "Narrow" and four pattern buttons in a row look right; how long finding the band takes there; whether Replace removes old edge tone; and whether polygons draw for Along. The checks are [[TST-0004-Edge-Tone-On-Device]], still draft and not run.

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: updated
- issues: not-applicable
- tests: updated
- workflows: not-applicable
- decisions: not-applicable
- risks: updated
- changes: new
- snapshot: updated

## Follow-ups
- [ ] Edwin installs 0.1.10 and runs steps 29 to 34 of [[TST-0002-Tone-Fill-On-Device]], then [[TST-0003-Line-Styles-On-Device]] and [[TST-0004-Edge-Tone-On-Device]].
- [ ] Open questions for Edwin, none blocking: should Replace clear old tone on both sides of a line after the Side changes; should Strokes also be offered in Tone fill; is Both the right default Side.
