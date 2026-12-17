---
type: "[[task]]"
id: TASK-0049
title: "Shape tone tests that show what FEAT-0001 claims: Lines, Crossed and Dots stay inside, and Flat keeps the Fade to tone"
status: done
phase:
owner: agent:claude
created: 2026-12-17
updated: 2026-12-17
source: ["Independent review of FEAT-0001, round 1, 2026-12-17"]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "S"
due: ""
depends: []
blocks: []
related: []
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Shape tone tests that show what FEAT-0001 claims: Lines, Crossed and Dots stay inside, and Flat keeps the Fade to tone

## Definition of Done
- [x] A test in `__tests__/tone.test.ts` fills a ball and a bent shape with Lines, Crossed and Dots, at several angles and densities, with no shading and with a Flat fade, and checks that no mark leaves the area: every point of a mark, widened by half its width, lies inside the outline (one cell of slack, as the tone reaches one cell under the lines). It fails if the half-width pull-in of line ends is removed, or if dots near the edge that do not fit are no longer left out (shrinking them only keeps more dots, so it is not guarded).
- [x] A test fills a rectangle with Lines and Flat shading with the light at ↖ and "Fade to" 20 %, through the settings the screen uses (`toneOptionsOf` and `fadeOf` in `src/plan.ts`), and checks that the far corner still holds tone, clearly less ink than the near corner, and not none. A second case with "Fade to" 0 % leaves the far corner almost empty. It fails if "Fade to" is ignored for Flat.
- [x] The comment at `src/supernote.ts` line 559 says that every straight line and every bent line (polygon) on the tone layer in the area goes, matching `TONE_GEOMETRIES`.
- [x] `npm test` and `npx tsc --noEmit` pass; each new test was seen to fail with its guard broken, then the guard restored.

## Steps
- [x] Add the containment test.
- [x] Add the Fade to test.
- [x] Correct the comment.
- [x] Break each guard once, see the test fail, restore it.

## Outcome
Two tests were added and one comment corrected. No code that draws was changed. `npm test`: 5 suites, 557 tests, all pass. `npx tsc --noEmit`: no errors.

The containment test is the last block in `__tests__/tone.test.ts`, "Lines, Crossed and Dots stay inside the outline". It fills a ball and a bent pipe with Lines, Crossed and Dots, with no shading and with Flat toward ↖ at "Fade to" 20 %, at four angles, three densities and three sizes. It checks eight points around every point of every mark, half the mark's width away, against the area with one cell of slack. A second, stricter check applies to the bent shape's level and upright marks (Lines and Crossed): the round end, half a width past each end point, must lie within half a cell, because one cell of slack alone absorbs the half-width pull-in at the widest line (4 px, half is 2 px, one cell).

The Fade to test is in `__tests__/plan.test.ts`, in "The Shading page", named "Flat with ↖ keeps the Fade to tone at the far corner". It builds a 300 x 200 px rectangle, takes the options from `toneOptionsOf` with `settings({shading: 'flat', light: 'upLeft', fadeTo})`, and counts ink in an 80 x 80 px square at each end. At 20 % the far (top left, lit) end holds ink, under 0.6 of the dark (bottom right) end. At 0 % it holds under a tenth of it, and the 20 % far end holds over three times the 0 % one.

The comment at `src/supernote.ts` line 559 now says every straight line and every bent line (polygon) goes, and names `TONE_GEOMETRIES`.

Each guard was broken, run, and restored (git shows `src/tone.ts` and `src/plan.ts` unchanged):
- Line ends not pulled in by half the width (`walkLines`, `t0` and `t1`): 4 failures, bent shape with Lines and Crossed, with and without Flat. The ball does not catch it, since its curved wall makes one cell of slack the only usable limit there.
- Dot fit test removed (`fitDot` accepting any place): 4 failures, ball and bent shape with Dots.
- `DOT_SHRINK` cut to `[1]` (dots near the edge no longer shrunk, still left out when they do not fit): no failure. Dots still stay inside, because a dot that does not fit is left out; the shrink only keeps more dots. The test guards "not outside", and shrinking is not part of that.
- "Fade to" ignored for Flat (`fadeOf` giving `to: 0`): the Fade to test fails.

Reading chosen: the task says "one cell of slack" for all marks. The ball and the sides of lines near a wall need it, but it cannot catch the half-width pull-in alone, so the extra half-cell end check was added for the bent shape.

## Acceptance checks reopened
None: only tests and a comment change. The plugin draws the same marks.

## Notes
Found by the two reviewers of FEAT-0001 on 2026-12-17. The test cited for "stays inside the outline" ('no mark leaves the area, with any fade, hand and "Toward the light"') runs only the Layered pattern. No cited test fills with Flat and "Fade to" 20 %; the Fade to tests cover the Outline and Lit fades only. The comment in `src/supernote.ts` says "every straight line", but the rule 'all' removes untagged polygons too.
