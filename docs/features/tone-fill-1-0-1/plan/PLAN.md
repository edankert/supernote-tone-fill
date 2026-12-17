---
type: "[[plan]]"
title: "Tone Fill 1.0.1: delivery plan"
status: draft
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can we close the other features as well?\""]
implements: ["[[FEAT-0008-Tone-Fill-1-0-1]]"]
related: ["[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[REL-0001-v1.0.0]]"]
---

# Tone Fill 1.0.1: delivery plan

## Delivery sequence
1. [[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]]: every new mark carries `tf1`, the fill's id and its part. Replace and the reading of an outline accept both the new tag and the old `tone-fill`. It can start at any time.
2. The two fixes of [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]: the band worked out in slices that let taps through, and one pass for the marks' band and the background's band. A task has to be written first; open question 1 of [[FEAT-0008-Tone-Fill-1-0-1]] asks which feature it goes under.
3. Tablet checks of both changes on a build from `npm run build:plugin`, as Edwin decides which are owed.
4. The 1.0.1 release: a release note, the build, the GitHub release and InkHub, by the same steps as 1.0.0 ([[FEAT-0007-First-Public-Release]]).
5. Close-out of this feature with a change note and its independent review.

## Dependencies
- **Hard:** steps 1 and 2 before step 3. Edwin's explicit go before anything is pushed or published.
- **Soft:** steps 1 and 2 touch different code (TASK-0045 touches `src/plan.ts` and `src/supernote.ts`; the fixes touch `src/tone.ts` and `App.tsx`), so they can run side by side.

## Open questions
- The two questions in [[FEAT-0008-Tone-Fill-1-0-1]], "Open questions".
