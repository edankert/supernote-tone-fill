---
type: "[[task]]"
id: TASK-0097
title: "A white patch behind the small sun in Shape tone's sample"
status: done
phase:
owner: unassigned
created: 2026-12-24
updated: 2026-12-24
source: ["Edwin, 2026-12-24: \"yes to both\", to the question whether to put a white patch behind the small sun in Shape tone's preview"]
parent: "[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0094-The-New-Look-Runs-On-The-Tablet]]", "[[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# A white patch behind the small sun in Shape tone's sample

The small sun in Shape tone's sample shows which side the light comes from. It is black, so it is hard to see when tone lies under it. After this task a round white patch, a little larger than the sun, lies between the tone and the sun.

## Definition of Done
- [x] In Shape tone, wherever the sun shows, a round white patch lies right under it, over the tone and the user's lines. It follows the light, and there is none when there is no sun (Shading on None). Evidence: `screens.test.tsx` finds the patch right under the sun's nine marks and above all else, and none on None.
- [x] The patch is the same with the user's own drawing and with the made-up ball and rectangle. Evidence: `App.tsx` makes it from whichever sun is shown (`sunPatch(sunShown)`).
- [x] The two boxes, and the size and place of the sun, are unchanged. Edge tone is unchanged. Evidence: no size or place changed in the code; `screens.test.tsx` finds no patch in Edge tone.
- [x] `README.md` and step 19 of TST-0002 mention the patch.
- [x] `npm test`, `npx tsc --noEmit`, `npm run lint` and `validate-docs.sh` pass, and [[TST-0001-Unit-Tests]] has the run. Evidence: 22 suites, 1049 tests, 0 failed; the other three are clean.
- [x] On the tablet the sun is easy to see on tone (screenshot). Evidence: 1.0.26, 2026-12-24, 12:46, Edwin's big shape with Layered at 50 and Shading on Form: the tone stops in a clean ring round the sun.

## Notes
- Edwin was asked about Shape tone only, so Edge tone's sun gets no patch.
- The patch is made from the sun's own marks, so the two can't come apart while a new sample is being worked out.

## Outcome
In build 1.0.26 the sun in Shape tone's sample stands on a round white patch, and tone no longer runs under it.
