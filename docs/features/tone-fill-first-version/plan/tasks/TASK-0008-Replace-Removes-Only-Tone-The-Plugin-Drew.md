---
type: "[[task]]"
id: TASK-0008
title: "Old tone: Replace removes only tone the plugin drew"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, after a fill with build 0.1.4: \"I noticed when filling on the main layer that the selected lines are replaced with the tone\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "S"
due: ""
depends: []
blocks: ["[[TASK-0010-Repeat-Tone-Menu-Item]]"]
related: ["[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# Old tone: Replace removes only tone the plugin drew

A fill with "Old tone: Replace" deletes the user's own outline when the tone goes on the same layer as the outline. After this task, Replace removes only marks that the plugin drew itself and tagged as tone; nothing the user drew is ever removed, on any layer.

This is a defect fix. Edwin's words are in `source`.

Files: `src/supernote.ts`, `src/plan.ts`, `__tests__/plan.test.ts`, the change note. The tone maths in `src/tone.ts` does not change.

## What went wrong
- Evidence: the device log of 2026-12-12 18:49. A fill of 527 marks on the layer "Main Layer" says "5 old marks removed". Those five were the outline's own lines, drawn with Smart Straight Line.
- Cause: `toneElementsToRemove` in `src/plan.ts` removes every straight-line element (type 700, geometry `straightLine`) on the target layer whose points all lie in the region or within `REMOVE_SLACK_CELLS` cells of it. A side of the outline lies on the edge of the region, so it passes that test and is removed.
- Tone and an outline drawn with Smart Straight Line are both straight-line elements. Their shape alone cannot tell them apart, so the plugin needs a mark of its own on every tone element.

## The design
1. **Every mark the plugin draws carries a tag.** The SDK's Element model has a field `userData`, described as "Custom user data", which holds a string. `makeElements` in `src/supernote.ts` sets `el.userData = TONE_TAG` on every element it makes, with `export const TONE_TAG = 'tone-fill'` in `src/plan.ts`.
2. **Replace removes only tagged elements.** `PageElement` in `src/plan.ts` gains `userData?: string`. `toneElementsToRemove` keeps every test it has today (on the layer, a straight line, all points in or near the region) and adds one more: `el.userData === TONE_TAG`. An element with no `userData`, or another value, is never removed.
3. **Old tone is not read as outline.** On a layer that holds both the outline and earlier tone, the lasso catches the tone lines too. They must not count as outline, or the next fill sees hundreds of short walls. `readLassoOutline` in `src/supernote.ts` skips every lassoed element whose `userData` is `TONE_TAG`. A pure helper in `src/plan.ts` decides this, for example `isToneElement(el: {userData?: unknown}): boolean`, so it can be unit-tested. The log line "lasso: N elements" also says how many were skipped as tone.
4. **The device log shows whether the tag survives.** On every fill with "Old tone: Replace", `drawTone` writes one line after `getElements`: how many elements the page has, how many carry the tag, and how many of those were removed. For example `replace: page has 532 elements, 527 tagged tone-fill, 527 removed`. The SDK docs do not say that `userData` is saved in the note and returned by `getElements` and `getLassoElements`. That is unproven, and it is on [[RISK-0002-Device-Calls-Not-Yet-Run]]. If the tag does not survive, Replace removes nothing. That is a safe failure: tone piles up, but no drawing is lost. The rule is then revisited in a new task.

## What the user will notice
- An outline on the same layer as the tone stays when Replace runs.
- Tone drawn by builds up to 0.1.4 has no tag, so Replace leaves it on the page. The user erases it, or deletes its layer. This goes in the change note.
- When `getLassoElements` fails, the plugin falls back to `getLassoGeometries`. Shapes read that way carry no `userData`, so on the outline's own layer old tone lines would count as outline in that case. The screen already says "only shapes were used" when that happens.

The Old tone row's text changes so it no longer promises to remove all tone inside the outline: "Replace: tone the plugin drew in this outline is removed. Keep: new tone is added." (82 characters, under `ROW_DESCRIPTION_MAX` 85).

## Definition of Done
- [x] `makeElements` sets `userData` to `TONE_TAG` ('tone-fill') on every mark.
- [x] `toneElementsToRemove` removes an element only when it also has `userData === TONE_TAG`; `PageElement` has `userData`.
- [x] `readLassoOutline` skips tagged elements, decided by a pure helper in `src/plan.ts`.
- [x] A fill with Replace writes one log line with the page's element count, the tagged count and the removed count.
- [x] Unit tests in `__tests__/plan.test.ts`: a tagged mark in the region on the layer is removed; an untagged straight line with both ends on the region's edge is kept; a tagged mark on another layer is kept; a tagged mark outside the region is kept; a tagged lasso element is not read as outline, and an untagged one is.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [x] [[TST-0002-Tone-Fill-On-Device]] gains the device step below.
- [x] A change note `docs/changes/CHG-20261212-Replace-Removes-Only-Tagged-Tone.md` (written 2026-12-12) states the fix and both known consequences: untagged tone from 0.1.4 and earlier stays, and the shapes-only fallback cannot tell tone from outline.
- [x] A build made with `npm run build:plugin` and copied with `npm run install:device`; Edwin is told the version. (0.1.5, versionCode 5, built and copied to MyStyle, md5 bcd5ec7b02046300a9eeacfd6f183691 on both sides; Edwin is told in the report)

## Steps
- [x] Add `TONE_TAG` and `isToneElement` to `src/plan.ts`; add `userData` to `PageElement` and to the lasso element type.
- [x] Tag in `makeElements`; filter in `toneElementsToRemove` and `readLassoOutline`.
- [x] Add the log line in `drawTone`.
- [x] Change the Old tone row text; write the tests.

## Device step for TST-0002
Draw an outline with Smart Straight Line on the Main Layer. Lasso it, open Tone fill, set Layer to "Main Layer" and Old tone to Replace, and Fill. Lasso the same outline again and Fill a second time with other settings.

Expect: the outline stays after both fills. The second fill reports as removed the number of marks the first fill drew, and the log's `replace:` line shows them as tagged. If it shows 0 tagged, `userData` is not kept, and RISK-0002 records that.

## Acceptance checks reopened
- [[TST-0002-Tone-Fill-On-Device]], step 4 (a second fill with Replace leaves only the new tone) and the new step above.

## Outcome
Implemented 2026-12-12; the change note and the build are left for close-out.

- `src/plan.ts` has `TONE_TAG = 'tone-fill'` and `isToneElement`. `PageElement` has `userData`, and `toneElementsToRemove` now removes an element only when it carries the tag, besides its earlier tests.
- `src/supernote.ts`: `makeElements` sets `userData` to the tag on every mark. `readLassoOutline` skips tagged elements and logs how many it skipped ("lasso: N elements, K skipped as tone"). `drawTone` logs one `replace:` line after a Replace with the page's element count, the tagged count and the removed count.
- One addition the note did not spell out: when every lassoed element is tagged tone, `readLassoOutline` returns no outline instead of falling back to `getLassoGeometries`. That fallback would return the same tone lines with no tag, and they would be read as hundreds of walls. The screen then asks the user to lasso an outline.
- The Old tone row reads "Replace: tone the plugin drew in this outline is removed. Keep: new tone is added." The README's Old tone line says the same, and that tone from 0.1.4 or earlier stays.
- Tests: `__tests__/plan.test.ts` covers every case the Definition of Done lists. `npm test`: 4 suites, 208 tests, all passing. `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` report nothing.
- Not verified here: whether the device keeps `userData` in the note and returns it from `getElements` and `getLassoElements`. The new step 20 of [[TST-0002-Tone-Fill-On-Device]] checks it.

## Notes
- A sibling search for earlier issues of this kind: `docs/issues/` is empty, so there is no sibling. The defect is in code this feature wrote, so it is fixed in this feature and not filed as an `ISS-*` (`QUALITY.md`, "The filing bar").
- Risk scan, 2026-12-12: a new contract with the device (that `userData` is kept in the note). It is recorded on [[RISK-0002-Device-Calls-Not-Yet-Run]]. No new dependency, setting, path or permission.
- Impact analysis: the feature has no `REQ-*` notes. The feature's own text on "Old tone" changes to match, in [[FEAT-0001-Tone-Fill-First-Version]], "What is drawn".

Closed as done on 2026-12-12 with the device run left to [[TASK-0004-Run-The-First-Build-On-A-Supernote]], as for TASK-0005 to TASK-0007: the code and the unit tests are finished, the change note [[CHG-20261212-Replace-Removes-Only-Tagged-Tone]] is written, and build 0.1.5 (versionCode 5) is on the Supernote (md5 bcd5ec7b02046300a9eeacfd6f183691 on both sides). Nothing of 0.1.5 has run on the device yet.
