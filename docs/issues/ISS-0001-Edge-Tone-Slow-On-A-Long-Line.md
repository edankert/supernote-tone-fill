---
type: "[[issue]]"
id: ISS-0001
title: "Edge tone shows Working out the tone for up to a minute on a long line"
status: triage
phase:
owner: unassigned
created: 2026-12-15
updated: 2026-12-15
source: []
reported_by: "user:Edwin"
question: "Speed up the Edge tone band for long lines before 1.0.0, or ship 1.0.0 with it as a known issue and fix it in 1.0.1? Recommendation: ship with it as a known issue in REL-0001 and fix it in 1.0.1, since the result is right and only slow."
severity: medium
component: "src/tone.ts edgeBandOf; App.tsx Edge tone screen"
parent: ""
related: ["[[FEAT-0003-Edge-Tone]]", "[[FEAT-0007-First-Public-Release]]", "[[TST-0002-Tone-Fill-On-Device]]"]
tests: []
---

# Edge tone shows "Working out the tone…" for up to a minute on a long line

## Problem
On a line that runs over most of the page, the Edge tone screen shows "Working out the tone…" with Fill greyed out for 30 to 60 seconds, and nothing says it is still working. Edwin took it for a stuck screen. While the work runs, the screen does not answer taps; a tap made then is carried out when the work ends, so a tap on ✕ closes the screen a minute later. The time goes into finding the band beside the line (`edgeBandOf` in `src/tone.ts`), on the tablet; it grows with the size of the area the line spans.

> [!quote] As reported — 2026-12-15 (user:Edwin)
> Is the edge tone screen stuck?

> [!quote] As reported — 2026-12-15 (user:Edwin)
> That doesn't make any sense, to make this slow to simply show some stastistics?

What the minute is spent on (read from the code, 2026-12-15): the screen works out the band, and the marks in it, before Fill is tapped, so the line above Fill can give the count and the time, and Fill then draws those same marks without working them out again (`fillStateOf` in `src/plan.ts`). The band is worked out again whenever the light, Shadow, Width, Close gaps, the shade, or whether the background is drawn under the ink changes (`workReads`, case 'band'); setting Shade White with Background Dark grey is such a change. So the work is the fill's own, not only for the statistics, but it makes the screen wait a minute before anything is drawn, and repeats for those changes.

## Repro
1. On build 1.0.0, draw one open curved line from the top of the page to the bottom (about 1134 × 1949 px, 1594 points).
2. Lasso it and tap "Edge tone". Change settings on the Tone and Shadow pages.

## Expected
The line above Fill gives the count and time within a few seconds, or the screen says how far it has got.

## Actual
The band took 29.5 s when the screen opened, and 58.7 s again after a change of settings. Then the screen closed by itself, 0.4 s after the work ended, through the plugin's own close call (`closePluginView` in `src/supernote.ts`, the ✕ button's path): most likely a tap on ✕ made during the wait. Edwin: "It cancelled out could it because the selection is quite long?" Reopening the screen starts the work again.

## Evidence
- logcat, 2026-12-15: `21:45:16 TFTIME lasso: 1 outline lines, 1594 points`; `21:45:45 TFTIME screen: band 29497 ms`; `21:47:52 TFTIME screen: band 58711 ms`; `21:47:56 band's share 4029 ms`; `21:47:57.347 PluginApp closePluginView state:start`. The screen read "Found 1 line, 1134 × 1949 px." and "Working out the tone…".
- On the Mac the speed test for the band of a 600 × 600 px outline takes well under a second (`__tests__/tone.test.ts`).

## Next Actions
- [ ] Edwin decides: fix before 1.0.0, or a known issue in [[REL-0001-v1.0.0]] and a fix in 1.0.1.
- [ ] Find which setting changes make the band be worked out again, and whether the band could be kept between them.
