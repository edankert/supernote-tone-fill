---
type: "[[task]]"
id: TASK-0020
title: "A seventh pattern, Strokes: short strokes off the line"
status: backlog
phase:
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Edwin, 2026-12-13: \"I just realise that I think we need another way to shade/apply tone, this should be edge based not shape based, please review and suggest if this makes sense, should this be another option or should this be a different menu-item or should it be a different plugin?\"", "Edwin, 2026-12-13: \"Also, review and suggest if this makes sense and what it should look like.\"", "Edwin, 2026-12-13: \"There is one thing I would like to investigate, how could this work with something like clouds, can you do some examples, straight lines are not necessarily correct there? (I assume all the current fill options and the new strokes would also be available for this?)\"", "Edwin, 2026-12-13, after the suggestion and the cloud examples: \"Go for it, make it so.\""]
parent: "[[FEAT-0003-Edge-Tone]]"
effort: "M"
due: ""
depends: ["[[TASK-0019-Edge-Tone-Band-And-Its-Fade]]"]
blocks: ["[[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]"]
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0004-Edge-Tone-On-Device]]"]
---

# A seventh pattern, Strokes: short strokes off the line

Edge tone gets a pattern of its own, "Strokes": short straight strokes that start at the lassoed line and run away from it on the tone side, each ending at its own length, so the tone looks drawn by hand and thins out away from the line. It is the pattern in the middle of the lower row of `docs/images/edge-tone-clouds.png`, without the fans that picture shows in inward corners.

Edwin's words are in `source`; the accepted design is on [[FEAT-0003-Edge-Tone]]. This task starts when [[TASK-0019-Edge-Tone-Band-And-Its-Fade]] is done.

Files: `src/tone.ts`, `src/plan.ts` (the choice only), `__tests__/tone.test.ts`, `__tests__/plan.test.ts`, `docs/images/edge-strokes.png` (new), [[TST-0004-Edge-Tone-On-Device]] (step 6, adjusted to what was built).

Constraints (from [[FEAT-0003-Edge-Tone]]): the build is made when the coordinator closes this task out, with `npm run build:plugin` (never `./buildPlugin.sh` alone), and copied with `npm run install:device`; Edwin is told the version. Other plugins are named only in notes under `docs/`; artist names stay out of the code, its comments, the screen texts and the README. The Supernote's straight-line feature is "Smart Straight Line"; never write "shape tool". Polygons are unproven on the device ([[RISK-0002-Device-Calls-Not-Yet-Run]]), so everything here must also work with `BENT_LINE_AS` set to `'pieces'`. A geometry line has one width from end to end.

## The behaviour
1. **One straight mark per stroke.** A stroke starts at the line (on the edge of the ink, or one cell under it as the band does) and runs away from the line on the tone side. It is slanted about 25° from the direction straight away from the line, every stroke turned the same way on the page.
2. **Spacing.** Strokes lie one gap apart along the line. The gap comes from Density and Size exactly as the gap between lines of the Lines pattern does. The stroke's width is the line width of the chosen Size.
3. **Length.** Each stroke has its own threshold between 0 and 1, spread evenly over the strokes in a seeded order (the same strokes for the same lasso, as `handSeed` and `seededRandom` give for Hand). A stroke ends where the share falls below its threshold, so stroke lengths differ, and toward the band's edge fewer strokes reach. A stroke also ends where the distance to the line stops growing, so it never runs past the middle between two lines.
4. **No crossing or crowding in an inward corner.** A stroke stops, or is left out, where it would come within half a gap of a stroke already placed from another part of the line. The sketch showed fans of crossing strokes where two bumps of the cloud meet; there must be none.
5. **Short strokes are dropped**: shorter than `EDGE_MIN_MARK_PX` (4 px, from [[TASK-0019-Edge-Tone-Band-And-Its-Fade]]).
6. **Hand** (Even, Steady, Loose) applies as it does to Lines: Steady and Loose move each stroke a little along the line, turn it a little and change its end a little, seeded. Every stroke stays inside the band after it is moved.
7. **Angle and "Toward the light" do not apply** to Strokes.
8. **Both sides.** With Side Both, each side of the line gets its own strokes.
9. **Only in Edge tone.** Strokes is not offered in Tone fill, and `toneLines` for a Tone fill region never draws it. `PATTERN_CHOICES` stays the six of Tone fill; an Edge tone list (for example `EDGE_PATTERN_CHOICES`) adds Strokes as the seventh, label "Strokes". How the screen keeps Strokes apart from the shared Pattern is [[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]'s.

### A sound way to place the strokes
On messy handwriting the line's own direction jumps from point to point, so strokes placed from the raw points would point every way. A sound way: trace the line of equal distance a few px from the lassoed line in the band (Along already traces such lines with `levelPaths`), put a station every gap along it, and take each stroke's direction from the slope of the distance field there, turned by 25°. Then walk the stroke back to the line and forward until it ends (step 3). The implementer may choose another way if the result meets this note, and says which in the Outcome.

## Assumptions
- **Strokes only in Edge tone.** The decision says so; Tone fill's walls have no chosen side to start a stroke from. Whether Edwin also wants it in Tone fill is an open question below.
- **The slant is the same turn on the page for every stroke** (for example 25° clockwise from straight away). The implementer picks the turn that looks right in the picture and says which.
- **Density sets the gap, not the length.** A higher density gives more strokes; the thresholds give the lengths.

## Open question for Edwin (does not block)
Should Strokes also be offered in Tone fill, starting from the walls of the area? Not planned; the answer would be a task of its own.

## Definition of Done
- [ ] `src/tone.ts` draws Strokes in an edge band by the rules above, for an open line, for a closed cloud with inner arcs, and with Side Both.
- [ ] `src/plan.ts` has the Strokes choice in an Edge tone pattern list; Tone fill's `PATTERN_CHOICES` is unchanged.
- [ ] Unit tests in `__tests__/tone.test.ts`: every stroke starts within one cell of the ink and lies in the band; strokes along a straight line are one gap apart (within Hand's unevenness) and slanted 25° (Hand Even); stroke lengths differ and no stroke is shorter than 4 px; along a straight line the longest strokes reach about the band's width; in an inward corner (two arcs meeting, as two bumps of a cloud) no two strokes cross and no two come closer than half a gap except at the line; Side Both gives strokes on both sides; the same input gives the same strokes twice; Hand Steady and Loose move the strokes and keep them in the band.
- [ ] Unit tests in `__tests__/plan.test.ts`: Strokes is in the Edge tone list and not in `PATTERN_CHOICES`; Angle and "Toward the light" do not apply to Strokes, Density, Size, Hand and Shade do.
- [ ] A picture made with the real code, `docs/images/edge-strokes.png`: the cloud and the S-shaped line of `docs/images/edge-tone-band.png`, with Strokes at Medium width, at two densities, with Hand Even and Loose, and the S-line with Side Both. Looked at before reporting; what looks wrong is said in the Outcome. The inward corners show no fans.
- [ ] Works with `BENT_LINE_AS` set to `'pieces'` (Strokes are straight, so the count is the same both ways; a unit test says so).
- [ ] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [ ] Step 6 of [[TST-0004-Edge-Tone-On-Device]] matches what was built. The counts of the picture go on [[RISK-0001-A-Fill-May-Take-Too-Long]].

## Device steps
[[TST-0004-Edge-Tone-On-Device]], step 6, after [[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]].

## Notes
- Risk scan, 2026-12-13: no new dependency, setting, path or permission. Strokes are straight marks, one element each.
- Impact analysis, 2026-12-13: no `REQ-*` or `ADR-*` notes. Tone fill's patterns and its Tone page are unchanged by this task.
