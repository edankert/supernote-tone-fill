---
type: "[[task]]"
id: TASK-0020
title: "A seventh pattern, Strokes: short strokes off the line"
status: done
phase:
owner: user:edwin
created: 2026-12-13
updated: "2026-12-17"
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
- [x] `src/tone.ts` draws Strokes in an edge band by the rules above, for an open line, for a closed cloud with inner arcs, and with Side Both (`addEdgeStrokes`, reached through `edgeLines`; see Outcome).
- [x] `src/plan.ts` has the Strokes choice in an Edge tone pattern list (`EDGE_PATTERN_CHOICES`); Tone fill's `PATTERN_CHOICES` is unchanged.
- [x] Unit tests in `__tests__/tone.test.ts` (11 tests in "Edge tone: Strokes, short strokes off the line (TASK-0020)"): every stroke starts within one cell of the ink and lies in the band; strokes along a straight line are one gap apart (within Hand's unevenness) and slanted 25° (Hand Even); stroke lengths differ and no stroke is shorter than 4 px; along a straight line the longest strokes reach about the band's width; in an inward corner (two arcs meeting, as two bumps of a cloud) no two strokes cross and no two come closer than half a gap except at the line; Side Both gives strokes on both sides; the same input gives the same strokes twice; Hand Steady and Loose move the strokes and keep them in the band.
- [x] Unit tests in `__tests__/plan.test.ts` (2 tests in "Strokes, the seventh pattern of Edge tone (TASK-0020)"): Strokes is in the Edge tone list and not in `PATTERN_CHOICES`; Angle and "Toward the light" do not apply to Strokes, Density, Size, Hand and Shade do.
- [x] A picture made with the real code, `docs/images/edge-strokes.png`: the cloud and the S-shaped line of `docs/images/edge-tone-band.png`, with Strokes at Medium width, at two densities, with Hand Even and Loose, and the S-line with Side Both. Looked at before reporting; what looks wrong is said in the Outcome. The inward corners show no fans.
- [x] Works with `BENT_LINE_AS` set to `'pieces'` (Strokes are straight, so the count is the same both ways; a unit test says so).
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean: 377 tests pass (364 before, 13 new), and tsc and eslint exit 0 with no warnings.
- [x] Step 6 of [[TST-0004-Edge-Tone-On-Device]] matches what was built. The counts of the picture go on [[RISK-0001-A-Fill-May-Take-Too-Long]].

## Outcome
Built on 2026-12-13; not yet built into a plugin or run on the Supernote.

- **What was built.** `edgeLines(band, options)` draws Strokes when `options.pattern` is `'strokes'`; the work is done by `addEdgeStrokes` in `src/tone.ts`. Every stroke is one straight mark of the chosen Size's line width. Tone fill is unchanged: the fingerprint test of build 0.1.8 and every earlier test pass untouched.
- **How Strokes is chosen in code (for TASK-0021).**
  - `src/tone.ts` exports `type EdgePattern = Pattern | 'strokes'` and `type EdgeToneOptions`, which is `ToneOptions` with `pattern: EdgePattern`. `edgeLines` and `edgeMarks` now take `EdgeToneOptions`. Tone fill's `Pattern` type, and so `toneLines`, `toneMarks` and the shared settings' `pattern`, cannot hold `'strokes'`. The screen therefore needs an Edge tone value of type `EdgePattern` of its own.
  - `src/plan.ts` exports `EDGE_PATTERN_CHOICES`: the six of `PATTERN_CHOICES` and then `{value: 'strokes', label: 'Strokes'}`. `PATTERN_CHOICES` is unchanged.
  - `toneRowApplies(pattern, row, fade)` now takes an `EdgePattern`. For `'strokes'` it is false for `angle` and `towardLight` and true for every other row (Style, Pattern, Density, Size, Hand, Shade), whatever the fade. `edgeLines` ignores Angle and "Toward the light" for Strokes; a unit test checks that.
  - Also exported: `STROKE_SLANT_DEGREES` (25).
- **How the strokes are placed.** The note let the implementer choose; this is not its suggested way along a line of equal distance.
  - Stations lie one gap apart along each lassoed line itself, the gap being line width / density as for Lines. On an open line they are centred; on a line that closes on itself they are spread evenly round it. The second side's stations sit half a gap further on, so with Both a stroke does not continue the one across the line as one straight line.
  - The direction away from the line is the normal of the line's direction measured over 6 to 12 px each way (the gap, kept within those bounds). A hand-drawn line's jitter from point to point therefore does not turn the strokes.
  - A side gets a stroke at a station only where the band has tone 3 px past the edge of the ink. The stroke starts at the edge of the ink, half the line's width from its centre. With white tone it starts at the first spot past the ink that is in the band. A start that lies more than 0.75 px nearer another line than its own is left out, as at the tip of an inward corner.
  - Each stroke is turned 25° **anticlockwise** on the page from straight away from the line. This is the reading chosen for the note's "for example 25° clockwise": anticlockwise makes the strokes along the bottom of the cloud lean toward the light (up and to the left), as in the sketch `docs/images/edge-tone-clouds.png`. Clockwise was drawn too and looked stiffer on the cloud.
  - Thresholds: in each run of 8 stations of a side, the eighths 0 to 7 in a seeded order, each moved at random within its eighth (seed `handSeed(band)`). A stroke ends where the share falls below its threshold, where a 1 px step adds less than 0.25 px to the distance from the lines (the middle between two lines), or where it would come too near another stroke.
  - Strokes are placed longest first (lowest threshold first), so where strokes compete the short ones give way.
  - **Too near**: a stroke from another part of the lines may not come within half a gap. The exception is the first half gap of the new stroke, where it only has to keep clear of the other's ink. Neighbours on the same side of the same line, up to 3.5 gaps apart along it, may close up to 0.7 of their distance at the start and no nearer. The stroke straight across the line (Side Both) is not checked against.
  - Strokes shorter than `EDGE_MIN_MARK_PX` (4 px) are dropped.
  - Hand Steady and Loose use the amounts of `HAND_AMOUNTS` as Lines does: each station moves along the line by up to `shift` × gap, each stroke turns by up to `turnDegrees`, and its end comes in by up to `shortPx` (at most a quarter of the stroke). A separate seeded sequence is used, so Even and Loose share their thresholds. Every check above runs after the move, so the strokes stay in the band.
- **Departures from the note.**
  - The neighbour rule (0.7 of the distance at the start) is added to the note's half-gap rule. Reason: with half a gap alone, the strokes inside each bump of the cloud closed up into dark wedges at 60 %. The inside of a bump is a bend, so the strokes from it converge.
  - `src/plan.ts` changed in two places, not only the choice list: `toneRowApplies` takes `EdgePattern` and has the Strokes rule. The Definition of Done asks for a test of which rows apply to Strokes, and that rule belongs in `toneRowApplies`. Nothing on the screen changed; `App.tsx`, `index.js` and `src/supernote.ts` are untouched.
  - The slant is anticlockwise, not the note's example of clockwise (see above).

**Picture.** `docs/images/edge-strokes.png`, drawn with the real code by a temporary script outside the repo in the same way as `docs/images/edge-tone-band.png`: the same cloud (Side ↖) and S-line (Side → and Both), Width Medium, Size Medium. Columns: 30 % Even, 30 % Loose, 60 % Even, 60 % Loose. The script also counts crossings between strokes: there are none in any of the twelve panels, and the inward corners show no fans.

What looks wrong in the picture:
- A few lone long strokes stand out among short neighbours. One is at the apex of the S-line's lower bend with the arrow right; others run into the space between two bumps of the cloud. A long stroke is placed first, and the shorter strokes beside it stop where they would come near it.
- Along the bottom of the cloud, a cusp where two bumps meet sometimes has two strokes leaving it in a narrow "V". They do not cross.
- At 60 % the strokes inside each bump near the line are short and close together, so the bump reads as a dark rim more than as strokes.
- With Side Both on the S-line, the strokes on the two sides are parallel (the same turn on the page). Where the line bends they look like hatching that the line crosses, though no stroke crosses the line.
- On the S-line with Both, the strokes at the top end reach above the line's first point. The band there is cut square across the line, as TASK-0019 built it.

**Marks** (also on [[RISK-0001-A-Fill-May-Take-Too-Long]]). One element per stroke, the same with `BENT_LINE_AS` `'polygon'` and `'pieces'`. The cloud: 131 at 30 % Even, 123 at 30 % Loose, 248 at 60 % Even, 222 at 60 % Loose (Lines 45° in the same band drew 79 at 30 %). The S-line, arrow right: 59, 56, 122 and 117. The S-line with Both: 134, 123, 266 and 253. Making the strokes takes 5 to 7 ms for the cloud on the Mac (Node 24, outside the test runner).

## Device steps
[[TST-0004-Edge-Tone-On-Device]], step 6, after [[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]].

## Notes
- Risk scan, 2026-12-13: no new dependency, setting, path or permission. Strokes are straight marks, one element each.
- Impact analysis, 2026-12-13: no `REQ-*` or `ADR-*` notes. Tone fill's patterns and its Tone page are unchanged by this task.
