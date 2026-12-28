---
type: "[[task]]"
id: TASK-0109
title: "The review of the 1.0.1 work, and what it finds"
status: doing
phase:
owner: unassigned
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-28: \"yes, reword the source line and start the reviews\""]
parent: "[[FEAT-0008-Tone-Fill-1-0-1]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TST-0002-Tone-Fill-On-Device]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The review of the 1.0.1 work, and what it finds

## What
Two reviewers who did not write the code check [[FEAT-0008-Tone-Fill-1-0-1]] against its notes and its code. What they find in this feature's code is fixed here, before the feature closes.

## Done when
- [x] Round one is recorded in the feature's note.
- [x] A test on the real screen has a page with five layers and checks the Layer page: "+ New layer" is greyed out and takes no tap, the sentence stands under it, and Fill uses a layer the page has. It fails when `App.tsx` offers a new layer there. Evidence: "a page with five layers offers no new layer…" on both screens; it failed with the new layer offered, and with the row not greyed out.
- [x] The comments on `TONE_TAG`, `ReplaceRule` and `layerFailedMessage` in `src/plan.ts` say what is true now: a new mark carries `tf1|…`, and the sentence goes to the device log since the screen closes after every fill. Evidence: `src/plan.ts`; the comment on `layerNotOpenMessage` had the same fault and is right too.
- [x] Each other defect found in this feature's code is fixed with a test that fails on the old code, or the note says why it stays. Evidence: no other defect in the code. The sentence on kept choices was wrong in the note, and is corrected there.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and [[TST-0001-Unit-Tests]] has the run, when code was changed. Evidence: 1108 tests in 22 suites, 0 failed, on 2026-12-28.
