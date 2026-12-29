---
type: "[[task]]"
id: TASK-0114
title: "Tests notice a wrong page size, and lay out the pages with other settings"
status: done
phase:
owner: agent:claude
created: 2026-12-29
updated: 2026-12-29
source: ["Review round 1 of FEAT-0017, 2026-12-29"]
parent: "[[FEAT-0017-Tone-Fill-On-A-Nomad-And-An-A5X]]"
effort: "S"
due: ""
depends: ["[[TASK-0113-Check-And-Mend-The-Pages-On-A-Smaller-Supernote]]"]
blocks: []
related: []
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Tests notice a wrong page size, and lay out the pages with other settings

## What
The plugin works out a fill from the page's own size, but no test fails when it stops doing so. Both reviewers put 1920 × 2560 in its place, and every test they ran still passed. The layout test also leaves out some states of the pages. This task adds the missing tests. The plugin's code changes only if a new test finds a fault.

## Definition of Done
- [x] A test fails when `readCurrentPage` in `src/supernote.ts` returns another size than `getPageSize` gave.
- [x] A test on the real screen fails when `App.tsx` works out the fill or the sample from another size than the page's. The page is 1404 × 1872 pixels, with an outline for which the size matters.
- [x] In `__tests__/smaller-screens.test.tsx` the Nomad and the A5X have a page of 1404 × 1872 pixels.
- [x] The layout test also lays out the pages with every pattern, Solid too, and with every choice of Shading. One reviewer's own run failed with Solid at all three windows and could not say why; the reason is written here.
- [x] Each drop-down is opened at the three windows, and its list stays inside the window.
- [x] The overlap check also reports a text that lies over a control it does not belong to.
- [x] Each new test was seen to fail with the fault it is for, and that is written here.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Outcome

Tone Fill now has a test for a wrong page size, and the layout test covers every pattern, every choice of Shading and every drop-down. No new test found a fault in the plugin, so no plugin code changed. Only the three test files changed.

One of the three places the reviewers named cannot be tested. `selection` in `App.tsx` (about line 638) holds `page: page.size`, but the screen only asks whether `selection` is null. With 1920 × 2560 put there, all 66 tests in `__tests__/screens.test.tsx` still passed, and no behaviour can differ. The fill and the sample take their size from the second place (the `inputs` of the work effect, about line 659), which is tested.

Why the reviewer's run with Solid failed: with a solid tone the Shading row is greyed out and has no `onPress`. The layout test still tapped it, and stopped with `TypeError: hit.props.onPress is not a function` in Shape tone at all three windows. The fault was in the test, not in the pages. The new test checks that the row says why (`NO_FADE_NOTE`) and does not try to open it.

## Evidence

Each fault was put into a throwaway copy of the repo (in the session's scratch folder, since deleted), so the shared copies in `src` were never edited.

| Test | Fault put in | What failed |
|---|---|---|
| `supernote.test.ts`, "has the size getPageSize gave" | `readCurrentPage` returns 1920 × 2560 | the Nomad and A5X case |
| `screens.test.tsx`, "works the fill out from that size" (Shape tone and Edge tone) | the work effect takes 1920 × 2560 | both, with tone out to x = 1699 and 1688 |
| `screens.test.tsx`, "hands the page with that size to the drawing" (both) | `drawTone` is given 1920 × 2560 | both |
| `smaller-screens.test.tsx`, "with every pattern" | a long unbreakable `NO_FADE_NOTE`, seen only with Solid | Shape tone at all three windows |
| `smaller-screens.test.tsx`, "with every choice of Shading" | a long value in the Shading row only with Form | all three windows |
| `smaller-screens.test.tsx`, the text-over-a-control check | a row's description reaches 120 units into the control column | the layout tests at all three windows, with "… over Fill", "… over Replace" |
| `smaller-screens.test.tsx`, "every drop-down … opens its list inside the window" | the list always opens under its control; the list takes the window for a Manta's | all six cases, for each fault |

The Edge tone test "with every pattern, Strokes too" was seen to fail with the description over its control, at all three windows. No fault seen only with one Edge tone pattern was tried.

Final runs on 2026-12-29: `npm test` 23 suites, 1163 tests passed; `npx tsc --noEmit` clean; `npm run lint` clean. A rename in `smaller-screens.test.tsx` to remove one lint warning came after the full run; that file was run again (36 passed).

The limit of the layout checks: jest has no layout engine, so the places come from the test's own `measure`, and each drop-down is told where its control is. Nothing was tried on a Nomad or an A5X.
