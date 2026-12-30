---
type: "[[task]]"
id: TASK-0122
title: "A tiny fill is never made larger on a guess"
status: done
phase:
owner: agent:claude
created: 2026-12-30
updated: 2026-12-30
source: ["Independent review of FEAT-0018, round 1, 2026-12-30"]
parent: "[[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0121-Tone-Lands-Right-However-Note-And-Tablet-Are-Held]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# A tiny fill is never made larger on a guess

When the Supernote does not give the size of a sticker, Tone Fill guesses from the marks whether the sticker was placed smaller. For marks spanning under about 4 pixels the guess could be wrong on an upright note with an upright tablet, and the dot came out a third too large. The review found this by comparing the new sum with the old one. It needs two rare things at once: a tiny fill, and a Supernote that gives no size. The Manta has always given one.

## How
A box that is as large as the smallest whole box seen (the marks plus 10 pixels, less 1 for rounding) counts as whole. Only a smaller box can then be taken for a shrunken one. A tiny fill that really was shrunk may stay small, as it did before [[TASK-0121-Tone-Lands-Right-However-Note-And-Tablet-Are-Held]].

## Definition of Done
- [x] Without the sticker's size, no whole box is asked to grow, for marks from 0 to 60 pixels and boxes that add 10 to 16.
- [x] A shrunken box is still seen for marks of 16 pixels and more.
- [x] A test shows that undo works after a fill on a page whose size is not known.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Outcome
`placedShare` in `src/plan.ts` takes a box for a shrunken one only when it is also smaller than any whole box can be. This is used only when the Supernote gives no size for the sticker. It is in no build yet: 1.1.2 on the Manta does not have it.

## Evidence
- `npm test`, 2026-12-30: 25 suites and 1427 tests, 0 failed. The type check and the lint are clean.
- With the new condition taken out, "never asks a whole box to grow" fails.
