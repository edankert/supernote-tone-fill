---
type: "[[change]]"
id: CHG-20261213-Outline-Fade-Spots-Beside-Slanted-Walls
title: "Outline and Lit fades: spots beside a slanted wall no longer count as the middle line"
status: merged
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Found on 2026-12-13 in the picture docs/images/layered.png while building TASK-0015: on a ball, the borders between the zones of an Outline fade are eight-sided."]
commit: "8df94b91d6295ff5c70abd09cb6670abc82807f4"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0018-Round-Zones-For-The-Outline-Fade]]", "[[TASK-0012-Fades-That-Follow-The-Outline]]", "[[CHG-20261212-Fades-That-Follow-The-Outline]]", "[[TST-0001-Unit-Tests]]"]
---

# Outline and Lit fades: spots beside a slanted wall no longer count as the middle line

## Summary
A small fault in the Outline and Lit fades is fixed: single spots right next to a slanted wall were drawn as if they lay on the middle line, so a line could show a small gap at the edge. The cause was in `localHalfWidth` in `src/tone.ts`. Where the wall runs slantwise to the grid of cells, the step straight away from the wall can run along it and the distance does not grow, so the walk stopped at the wall. It now also tries the steps 45° to either side. Build 0.1.9 holds the fix.

The task was opened for another look: the zones of an Outline fade on a ball are eight-sided, not rings. That is not a fault of the fade. The fade's share is the same all round a ball, away from the wall (at most 0.007 apart round a ring). The eight-sided look comes from straight parallel lines ending on a curved border: where a line runs along the border, the whole line is in or out. It shows with Hand Even only, because Steady and Loose end each line at its own place. The picture `docs/images/outline-round.png` shows it, and its fourth panel gives the same zones with the Round fade, whose zones are exact circles. No further change is planned unless Edwin asks.

## Impact
The Outline and Lit fades of every pattern change a little on curved areas. Ten of the 30 shape-and-pattern fingerprints of the test against build 0.1.8 changed (Lines and Crossed with Outline and Lit) and were recorded again; None, Straight, Mirrored and Round still match. The plugin has no `SUR-*` surface notes. No new dependency, setting, path, permission or device call.

## Verification
- `npm test` 4 suites, 343 tests, 0 failed; `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` exit 0. A new test failed before the fix (spread 0.98) and passes after it.
- Time for both measures on 600 × 600 px: 7 ms, as before the fix.
- The picture was made with the real code and looked at.
- Build 0.1.9 was made; the copy failed because no Supernote was connected, so it is not on the device.

## Not proven
Nothing of this has run on the Supernote. Steps 29 to 34 of [[TST-0002-Tone-Fill-On-Device]] check the fades.
