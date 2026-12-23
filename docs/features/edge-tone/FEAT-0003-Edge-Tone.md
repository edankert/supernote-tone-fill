---
type: "[[feature]]"
id: FEAT-0003
title: "Edge tone: tone beside a drawn line, on the side the arrow points to"
status: done
phase:
owner: user:edwin
created: 2026-12-13
updated: "2026-12-17"
source: ["Edwin, 2026-12-13: \"I just realise that I think we need another way to shade/apply tone, this should be edge based not shape based, please review and suggest if this makes sense, should this be another option or should this be a different menu-item or should it be a different plugin?\"", "Edwin, 2026-12-13: \"Also, review and suggest if this makes sense and what it should look like.\"", "Edwin, 2026-12-13: \"There is one thing I would like to investigate, how could this work with something like clouds, can you do some examples, straight lines are not necessarily correct there? (I assume all the current fill options and the new strokes would also be available for this?)\"", "Edwin, 2026-12-13, after the suggestion and the cloud examples: \"Go for it, make it so.\""]
goal: "Edwin can lasso any lines he drew, open or closed, tap \"Edge tone\", and get tone in a band beside the lines on the side he picks, fading to paper, with the patterns of Shape tone and a new Strokes pattern."
requirements: []
tasks: ["[[TASK-0019-Edge-Tone-Band-And-Its-Fade]]", "[[TASK-0020-Strokes-Pattern]]", "[[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]", "[[TASK-0047-Edge-Tone-Tests-That-Can-Fail]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: "round 1: two independent-reviewer sessions (claude-opus-5-5), clean context, each in its own git worktree"
review_date: "2026-12-17"
review_verdict: "approved"
review_round: "1"
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# Edge tone: tone beside a drawn line, on the side the arrow points to

## Goal
The lasso menu gets a third item of this plugin, "Edge tone". It puts tone in a band beside the lassoed lines, on the side of each line that an arrow points to, and the tone fades to paper away from the line. The lines need not enclose anything: a fold in a curtain or a single S-shaped line gets tone too. Shape tone, by contrast, fills the inside of a closed outline and refuses open lines.

Edwin's four prompts of 2026-12-13 are in `source`. The answer he accepted is in [[TASK-0004-Run-The-First-Build-On-A-Supernote]], "Next Actions (handoff)", the paragraph "Tone along an edge (2026-12-13)", with two pictures drawn by quick scripts, not by the plugin's code: `docs/images/edge-tone-sketch.png` (an S-shaped line and the folds of a curtain) and `docs/images/edge-tone-clouds.png` (six patterns on one cloud). He answered "Go for it, make it so."

## Why a third lasso item
The coordinator's reasons, accepted by Edwin with "Go for it, make it so":
- **Not an option on the Shape tone screen.** It would have to be switched each time, and two of that screen's rows (Fade and Inner shapes) mean nothing for an edge.
- **Not a separate plugin.** It would have to copy the patterns, the Tone layer handling and "Old tone: Replace".
- **Shape tone does not switch to it by itself** when the lines do not close. An outline with a small gap would then get edge tone without a warning.

## Why a new feature
This is a new capability, so it is a feature of its own and not more tasks under [[FEAT-0001-Tone-Fill-First-Version]] or [[FEAT-0002-Line-Styles]]. Both of those wait for their device runs ([[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]]). When this feature was planned on 2026-12-13, nothing of builds 0.1.7 to 0.1.9 had run on the Supernote, so this work added to a build not yet proven there. Those builds have since run there ([[TST-0002-Tone-Fill-On-Device]], [[TST-0004-Edge-Tone-On-Device]]).

## The rule: where the tone goes and how strong it is
Terms used below:
- **Band**: the spots that get any edge tone.
- **Share**: how strong the tone is at a spot, from 1 (the chosen density) to 0 (paper).
- **Enclosed area**: a part of the page the lassoed lines close in, as Shape tone finds it.

The rule, the same as the script that drew `docs/images/edge-tone-clouds.png`:
1. The lassoed lines are read exactly as Shape tone reads them (`readLassoOutline` in `src/supernote.ts`).
2. For a spot near the lines, take its nearest line and the nearest point on it. Let d be the distance from that point to the spot, W the chosen width in px, and f the cosine of the angle between the Side arrow and the direction from the nearest point to the spot.
3. Where f ≤ 0 there is no tone: the spot is on the other side of its line. Elsewhere the share is 1 − d / (W × f^0.8), and no tone where that is below 0. So the band is widest (W) where the line faces the arrow squarely, and it narrows to nothing where the line runs along the arrow. With Side "Both", f is 1 on both sides, so the band is W wide on both sides.
4. **Enclosed areas.** When the lassoed lines enclose an area, found as `findInside` finds it with the Close gaps setting and inner shapes counted as inside, a spot outside every enclosed area gets no tone if its nearest line borders an enclosed area. So a closed cloud gets tone only inside it, and an open line lassoed with it still gets its tone on both sides of it.
5. The tone starts at the line and reaches one cell (2 px) under the ink, as Shape tone does; white tone stops at the edge of the ink, as in Shape tone. It fades to paper at the band's outer edge.
6. Straight marks shorter than about 4 px are dropped. The sketches showed stray specks where a line of tone just touched the band.

For a form such as a cloud, the arrow points to the light, and the tone sits on the side of each line away from the light. For a fold, the arrow points away from the light, to the side of the fold in shadow. One meaning covers both cases: "the tone goes to the side of each line that the arrow points to". That is why the row is called Side and not Light.

## Agreed design (screen)
Items marked (assumption) are the coordinator's readings that Edwin has not confirmed; see Assumptions.

**The lasso menu.** Two items of this plugin: "Shape tone" and "Edge tone", each with a picture of its own. A third item, "Repeat tone", was removed by [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]].

**The Edge tone main screen**, rows top to bottom:

| Row | What it holds | Default |
| --- | --- | --- |
| Tone | Opens the same Tone page as Shape tone, with one more pattern, Strokes | Shared with Shape tone |
| Side | The eight-arrow pad of the Fade page (`FADE_PAD`) with "Both" in its empty middle. Text: "The tone goes to the side of each line that the arrow points to." | Both (assumption) |
| Width | Narrow 30 px, Medium 60 px, Wide 120 px. Text: "How far the tone reaches from the line." | Medium |
| Close gaps | As in Shape tone. Here it only decides whether a nearly closed outline counts as enclosed. | Shared with Shape tone |
| Old tone | Replace or Keep, as in Shape tone; Replace removes old tone near the new band | Shared with Shape tone |
| Layer | As in Shape tone | Shared with Shape tone |

There is no Fade row (the band is its own fade) and no Inner shapes row (inner shapes always count as inside). (Rows: assumption.)

**What is shared and what is Edge tone's own.** Edge tone has its own remembered Side and Width. Pattern, Angle, Density, Size, Hand, "Toward the light" and Shade are shared with Shape tone, so both match in one drawing. Edwin assumed this in his third prompt ("I assume all the current fill options and the new strokes would also be available for this?"), and the design confirms it.

**The new pattern Strokes** (short strokes off the line). Offered in Edge tone only (assumption); Shape tone's pattern list stays as it is. Each stroke is one straight mark that starts at the line and runs away from it on the tone side, slanted about 25°. Strokes lie one gap apart along the line, the gap coming from Density and Size as for Lines. A stroke ends where the share falls below its own threshold, so lengths differ from stroke to stroke; it also ends where the distance to the line stops growing. Strokes do not cross or crowd in an inward corner. Hand applies as it does to Lines; Angle and "Toward the light" do not apply.

**The six patterns of Shape tone** in Edge tone: Lines, Crossed, Dots, Solid and Layered use the band as their area and the share as their fade. Along draws lines at 1, 2, 3 … gaps from the lassoed lines (distance to the line, not to the band's outer edge), each ending where the share runs out. Solid fills the whole band evenly, because a solid tone has no fade.

**"Repeat tone"** repeated whichever of Shape tone and Edge tone was used last. [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] removed it, because nothing on the menu said which one it would repeat.

**Messages.** With nothing lassoed, the existing message (`NOTHING_MESSAGE`). A selection of open lines is never an error in Edge tone.

**Texts.** Every row text stays within `ROW_DESCRIPTION_MAX` (85 characters).

## Scope
Three tasks, in this order. Each depends on the one before, because all three change `src/tone.ts` or `src/plan.ts` and the tests.

1. [[TASK-0019-Edge-Tone-Band-And-Its-Fade]]: the edge maths in `src/tone.ts` with unit tests. The band, the share, the rule for enclosed areas, the six existing patterns on the band, short marks dropped, and a picture made with the real code.
2. [[TASK-0020-Strokes-Pattern]]: the pattern Strokes in `src/tone.ts` and its choice in `src/plan.ts`, with unit tests and a picture.
3. [[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]: the lasso item "Edge tone" and its screen: `index.js`, `src/buttons.ts`, `src/plan.ts`, `App.tsx`, and `src/supernote.ts` only where needed.

Not in this feature:
- **Tone outside a closed outline** (a cast shadow). A closed outline gets edge tone only inside.
- **A cloud drawn with an open bottom.** It has no line where its shadow belongs, so it gets no tone there. Known and accepted.
- **Picking the side with the lasso.** The SDK gives the lasso's rectangle (`getLassoRect`), not its path.
- **Raising the 3000-mark limit** (`MAX_MARKS`). It applies to Edge tone unchanged.
- Lines that swell and taper: a geometry line has one width.

## Acceptance
- [x] The lasso menu shows "Shape tone" and "Edge tone". Evidence: unit test 'registers two lasso items in index.js, each with a picture of its own'; on the tablet [[TST-0006-Install-Published-Release-On-Device]] Evidence of 2026-12-15 22:52 (Edwin: the menu shows "Shape tone" and "Edge tone").
- [x] An open line lassoed alone gets tone on the side the arrow points to, fading to paper within the chosen width; with "Both" on both sides. Evidence: unit tests 'puts tone only on the right of a vertical line with the arrow right: 0.5 at 30 px, none from 60 px' and 'puts tone on both sides with Both, as wide on each'; on the tablet [[TST-0002-Tone-Fill-On-Device]] step 49 (Edwin: "Step 49 works correctly"). The Side arrow and "Both" became the light and Front in [[FEAT-0004-Shadows-And-The-Light]].
- [x] Narrow, Medium and Wide give bands of about 30, 60 and 120 px where the line faces the arrow squarely. Evidence: unit tests 'offers Narrow, Medium and Wide (30, 60 and 120 px), and starts on Medium', 'puts tone only on the right of a vertical line with the arrow right: 0.5 at 30 px, none from 60 px' (Medium on a drawn band) and 'ends the tone at about 30 px with Narrow and about 120 px with Wide, on a drawn vertical line with the arrow right' ([[TASK-0047-Edge-Tone-Tests-That-Can-Fail]]).
- [x] A closed cloud with inner arcs gets tone only inside the cloud, beside the arcs and the outline on the arrow's side; an open line lassoed with it gets its tone outside the cloud too. Evidence: unit tests 'gives a closed circle tone only inside, and an open line beside it tone outside the circle' and 'counts an end as joined when another line comes within FREE_END_PX, so strokes that meet end to end leave no gap'.
- [x] Every pattern draws in the band, Strokes and Along included, and no mark is shorter than about 4 px. Evidence: unit tests 'draws every pattern inside the band, with no straight mark shorter than EDGE_MIN_MARK_PX but dots' and 'gives the strokes different lengths, none under 4 px, the longest reaching about the width of the band'; Dots, Solid and Strokes were seen on the tablet in [[TST-0002-Tone-Fill-On-Device]] steps 49 and 50. Crossed, Dots, Solid, Along and Layered passed on the tablet in [[TST-0004-Edge-Tone-On-Device]] step 7 (Edwin, 2026-12-17); Along drew as 79 bent lines and the device took them, and the counts and times are in that test's Evidence.
- [x] "Old tone: Replace" removes the old edge tone of the same lines. Evidence: unit test 'removes old tone near the band with Replace, with the same slack and rule as Shape tone'; on the tablet [[TST-0002-Tone-Fill-On-Device]] step 49 (second fill removed the first fill's grey and dots; Edwin: "Step 49 works correctly").
- [x] The Tone page fits the screen without scrolling in both Shape tone and Edge tone. Evidence: Shape tone's Tone page: [[TST-0002-Tone-Fill-On-Device]] step 53 (Edwin, 2026-12-15: "There is no scroll on the pages anymore"); page heights in [[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]. Edwin looked at Edge tone's Tone page in steps 49 and 50 and said nothing about scrolling, but no step reads its bottom. Edge tone's Tone page and Shape tone's Tone page each fit the screen with no "▼ More below", every row down to Background above the count line. They were read in the same sitting as [[TST-0005-Shadows-And-The-Light-On-Device]] step 16, though that step itself asks only for Edge tone's main screen and Shadow page and Shape tone's Shading page (2026-12-17, on the A5 X2; screenshots taken over USB while Edwin held each page open; a Nomad's smaller screen is not checked).
- [x] Every one of the above also works with `BENT_LINE_AS` set to `'pieces'`. Evidence: `BENT_LINE_AS` only chooses how a bent Along line is sent; the other patterns are straight lines either way. Unit tests: 'draws Along as polygons or as straight pieces (BENT_LINE_AS), in the band both ways' and "draws the same elements with BENT_LINE_AS 'polygon' and 'pieces': every stroke is one straight line". No tablet step sets it to 'pieces'.

## Verification
- [[TST-0001-Unit-Tests]]: the edge maths and the screen's rules, run with `npm test`. This feature adds its tests to the same suites, as [[FEAT-0002-Line-Styles]] did.
- [[TST-0004-Edge-Tone-On-Device]]: the device steps, on Edwin's Supernote. Its steps match what was built, so it is `active`. Step 7, its only hand step, passed on 2026-12-17.
- Full run, 2026-12-17, before the independent review: `npm test`, 5 suites, 542 tests, all passed; `npx tsc --noEmit`: no errors.
- Pictures made by the real code under `docs/images/`: one by [[TASK-0019-Edge-Tone-Band-And-Its-Fade]] and one by [[TASK-0020-Strokes-Pattern]], looked at before each task is reported.

## Review
**Independent review, round 1 (2026-12-17):** two reviewers, each an independent-reviewer session on claude-opus-5-5 with a clean context, on the same packet. Each worked in its own git worktree. A first attempt had all four reviewers of FEAT-0003 and FEAT-0004 breaking code in the one working copy at once, so their test runs mixed. It was stopped, the code was restored to the commit, and the review was run again. Neither reviewer refuted a criterion, so the combined verdict is approved.

As a check that the tests bite, reviewer A broke the inside-only rule for a closed outline (5 tests failed) and the 4 px short-mark filter (1 failed). Reviewer B broke the side rule in `ruleS` (14 failed), the short-mark filter (2 failed) and the inside-only rule (5 failed). Every break was undone.

Claims, combined: criteria 1, 2, 4, 5 and 6 hold by their unit tests, and their tablet parts rest on the recorded runs. Criterion 3 held only through the table of widths; it is now also tested on drawn bands. Criterion 7 holds on the A5 X2 only. Criterion 8 holds by the unit tests for Along and Strokes, and no tablet run used `'pieces'`.

Findings, all acted on the same day:
- The test 'is not a pattern of Shape tone' could not fail: it checked a list it built itself. It now checks Shape tone's real list ([[TASK-0047-Edge-Tone-Tests-That-Can-Fail]]).
- No test measured a Narrow or Wide band. One now does (TASK-0047).
- A comment in `__tests__/plan.test.ts` said "the line itself stays" where the 'all' rule removes it. Corrected (TASK-0047).
- The note said TST-0004 was a draft, and that no build had run on the Supernote. TST-0004 is now `active`, and the planning paragraph is dated.
- Criterion 7 cited TST-0005 step 16 for Edge tone's Tone page, which that step does not ask for. The evidence now says the page was read in the same sitting.

Not acted on, recorded only:
- Reviewer B read the verification gate as needing TST-0004 `passing`. An acceptance test rests at `active` and a test with `command:` holds no verdict (`tools/instructions/STATUSES.md`), so the gate is met.
- Reviewer A found that the `f <= 0` guard in `ruleShare` adds nothing, because `pow` of a negative number is NaN and gives no tone. Reviewer B showed the side rule itself is guarded in `ruleS`, where breaking it failed 14 tests.
- Criteria 2 and 4 describe the Side arrow and Both, which [[FEAT-0004-Shadows-And-The-Light]] turned into the light and Front; the tests now use the light's names.

Independent: fresh context, separate sessions, separate worktrees. Not independent: the model, claude-opus-5-5, is the one that wrote the work.

## Assumptions
Recorded where Edwin's words leave a choice open. Each is the reading his words or the accepted suggestion most directly support; he can dispute any of them.
- **The rows of the Edge tone screen** are Tone, Side, Width, Close gaps, Old tone and Layer.
- **The Side pad** is the Fade page's pad with "Both" in its empty middle, and Side starts on Both.
- **Width** has three choices: Narrow 30 px, Medium 60 px (the default) and Wide 120 px.
- **Strokes is offered in Edge tone only.** A stroke needs a line to start from, and Shape tone's area has walls but no chosen side.
- **Strokes is Edge tone's own choice.** The Pattern is shared, but Shape tone has no Strokes. So picking Strokes in Edge tone is remembered for Edge tone alone, and Shape tone keeps the pattern it had. Picking any other pattern in Edge tone sets the shared Pattern. This resolves a clash between "Pattern is shared" and "Strokes only in Edge tone"; see [[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]].
- **"Repeat tone" repeated the one used last**, Shape tone or Edge tone, until [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] removed it.
- **"Its nearest line borders an enclosed area"** is judged at the part of the line nearest the spot, not for the whole line. A tail that runs on from a closed outline then gets tone outside like any open line. See [[TASK-0019-Edge-Tone-Band-And-Its-Fade]].
- **Replace removes old tone inside the new band**, with the same slack as Shape tone. The tone in the rest of a filled shape stays, so an edge shadow can go on a shape that already has tone. Edwin asked on 2026-12-23 whether this is normal, after an edge fill on a shape full of dots. He was offered a third choice that clears the whole shape first, and answered "okay I am happy with that answer" to keeping it as it is. Old edge tone on the other side of a line, from a fill with another Side, stays. See the open question in [[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]].

## Constraints every task carries
- Build only with `npm run build:plugin`, never `./buildPlugin.sh` alone; copy with `npm run install:device`; tell Edwin the version. The coordinator makes the build at each task's close-out.
- Other plugins are named only in notes under `docs/`; artist names never outside `docs/`. The Supernote's feature for straight lines is "Smart Straight Line"; never write "shape tool".
- Every task works with `BENT_LINE_AS` set to `'pieces'` as well as `'polygon'`.
- Shape tone's behaviour does not change: its fills, its Tone page in Shape tone and its tests stay as they are.
- The Tone page must still fit the Supernote's screen without scrolling. It is estimated at 1,286 of 1,365 layout units today, with six patterns in two rows of three.

## Impact analysis
2026-12-13. There are no `REQ-*` or `ADR-*` notes in this project, so no requirement can conflict. Checked against [[FEAT-0001-Tone-Fill-First-Version]] and [[FEAT-0002-Line-Styles]], which own the same files:
- **The Tone page.** Edge tone opens the same page with a seventh pattern. With seven buttons in rows of three the Pattern row needs three rows, which may push the page past the screen; [[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]] measures and lays them out four to a row if needed. In Shape tone the page keeps its six patterns.
- **Shared settings.** Edge tone reads and writes the shared Tone settings, so a change made in Edge tone shows in Shape tone. That is the intent. Strokes is the one exception, kept apart so Shape tone never meets a pattern it cannot draw.
- **"Repeat tone"** gained a second meaning: it repeated Edge tone when that was used last. [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] later removed it; its id, 101, is not used again.
- **"Old tone: Replace"** runs with the band as its area. The tag rule and the "all" rule for a separate tone layer are unchanged ([[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]]).
- **The Style row** sets Pattern. In Edge tone a tap on a style that sets a pattern also leaves Strokes.
- **Unproven polygons.** Along in Edge tone draws bent lines, as in Shape tone ([[RISK-0002-Device-Calls-Not-Yet-Run]]); the fallback to straight pieces covers it.

No conflict needs Edwin's decision.

## Risks
Risk scan, 2026-12-13: no new dependency, permission, setting outside the screen, environment variable or path. The mark counts and the fill time are covered by [[RISK-0001-A-Fill-May-Take-Too-Long]]; edge tone puts marks only in a band, but it does not always draw fewer marks than a fill of the same drawing. [[TASK-0019-Edge-Tone-Band-And-Its-Fade]] measured it and wrote it there: on the picture's cloud Lines at 45 degrees draw 79 marks against 63, and Solid 219 against 110, because the band cuts each line and each row into pieces; Dots draw fewer (116 against 317).

## Links
- Plan: `docs/features/edge-tone/plan/PLAN.md`
- The pictures Edwin saw: `docs/images/edge-tone-sketch.png`, `docs/images/edge-tone-clouds.png`
