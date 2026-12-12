---
type: "[[task]]"
id: TASK-0011
title: "Old tone: Replace uses the old rule when the outline is on another layer"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, after build 0.1.5: \"Can we make sure that we use the old functionality when the outline is drawn on a different layer than the layer where the tone is stored ... also remove anything inside the selection without the tag?\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "S"
due: ""
depends: ["[[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]"]
blocks: []
related: ["[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# Old tone: Replace uses the old rule when the outline is on another layer

When the outline is on one layer and the tone goes on another, "Old tone: Replace" again removes every straight line on the tone layer inside the area, tagged or not. That is what builds up to 0.1.4 did. Only when the tone goes on a layer that also holds the outline does Replace keep to tagged marks, as [[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]] made it.

Edwin's words are in `source`.

Files: `src/plan.ts`, `src/supernote.ts`, `App.tsx`, `__tests__/plan.test.ts`, the README, the change note.

## Why
- Build 0.1.5 removes only marks that carry the tag `tone-fill`. Tone drawn by 0.1.4 and earlier has no tag, so Replace leaves it, also on a layer that holds nothing but tone.
- Whether the Supernote keeps the tag in the note is unproven ([[RISK-0002-Device-Calls-Not-Yet-Run]]). If it does not, Replace in 0.1.5 removes nothing anywhere. With this task it keeps working in the usual case, tone on a layer of its own.
- The outline was only ever in danger on its own layer. On another layer nothing of the outline can be removed, because Replace looks at the tone layer only.

## The design
1. **The plugin learns which layers the outline is on.** `readLassoOutline` in `src/supernote.ts` returns, beside the lines, `layers`: the layer numbers (`layerNum`) of the lassoed elements it read as outline, each once. It returns `null` when a layer is not known: an element without a whole-number `layerNum`, or the shapes-only fallback (`getLassoGeometries` gives no layer).
2. **A pure function picks the rule.** `replaceRule(outlineLayers, toneLayerId)` in `src/plan.ts` answers `'all'` when the outline's layers are known, there is at least one, and none is the tone layer. It answers `'tagged'` in every other case: the tone layer holds outline, or the layers are not known. So a doubt never removes the user's lines.
3. **`toneElementsToRemove` takes the rule.** A fourth argument `rule: 'tagged' | 'all'`, default `'tagged'`. With `'all'` the tag is not asked for; every other test stays: on the tone layer, a straight line (type 700, geometry `straightLine`), every point in the region or within `REMOVE_SLACK_CELLS` cells of it. Handwriting is never removed, as before.
4. **`drawTone` gets the outline's layers** from the screen (`outlineLayers` in its options) and picks the rule once it knows the tone layer. The `replace:` log line also names the rule.
5. **The Old tone row** goes back to its text of 0.1.4, which is true again for the usual case: "Replace: tone already inside this outline is removed. Keep: the new tone is added."

## What the user will notice
- Tone on its own layer: a second fill with Replace removes the first, also tone drawn by 0.1.4 and earlier, and also when the Supernote does not keep the tag.
- Tone on the outline's layer: nothing changes from 0.1.5. The outline stays; only tagged tone is removed.
- As in 0.1.4: a line the user drew with Smart Straight Line on the tone layer, inside the area, is removed by Replace when the outline is on another layer. The README says to keep such lines off the tone layer.

## Reading taken
"Remove anything inside the selection without the tag" is read as the old rule: straight lines on the tone layer inside the area. Handwriting on the tone layer stays, as it always did, and nothing on other layers is touched.

## Definition of Done
- [x] `readLassoOutline` returns the outline's layers, or null when one is not known.
- [x] `replaceRule` and the `rule` argument of `toneElementsToRemove` exist as designed; `drawTone` uses them and logs the rule.
- [x] Unit tests in `__tests__/plan.test.ts`: `replaceRule` for another layer, the same layer, several layers with and without the tone layer, no layers and unknown layers; `toneElementsToRemove` with `'all'` removes an untagged straight line in the region and still leaves other layers, other shapes and lines outside the region.
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean.
- [x] [[TST-0002-Tone-Fill-On-Device]] gains the device step below.
- [x] A change note states the rule for each case.
- [x] A build made with `npm run build:plugin` and copied with `npm run install:device`; Edwin is told the version. (0.1.6, versionCode 6, md5 31cd3ee9f0d4237fa47afa7d9c6416f9 on both sides)

## Device step for TST-0002
Draw an outline on the Main Layer. Lasso it, open Tone fill, leave Layer on "Tone" and Old tone on Replace, and Fill. Lasso the outline again and Fill with other settings.

Expect: only the second tone is left, and the log's `replace:` line says rule "all". The same holds for tone that build 0.1.4 drew on the Tone layer.

## Notes
- Risk scan, 2026-12-12: no new dependency, setting, path or permission. One device fact is new and unproven: that a lassoed element carries its `layerNum`. When it does not, the rule stays "tagged", which is 0.1.5's behaviour. Added to [[RISK-0002-Device-Calls-Not-Yet-Run]].
- Impact analysis: no `REQ-*` notes. The feature note's text on "Old tone" changes to match.

## Outcome
Implemented 2026-12-12.

- `src/plan.ts` has `replaceRule`, `outlineLayersOf` and the `rule` argument of `toneElementsToRemove`. The Old tone row has its 0.1.4 text again.
- `src/supernote.ts`: `readLassoOutline` returns `layers`, and logs them ("lasso: ... on layers 0" or "unknown"). `drawTone` takes `outlineLayers`, picks the rule and logs it ("replace: rule all, ...").
- `App.tsx` passes the outline's layers to `drawTone`, for the Fill button and for "Repeat tone".
- Checks: `npm test` 4 suites, 240 tests, 0 failed; `npx tsc --noEmit` exit 0; `npx eslint src App.tsx index.js __tests__` no output.
- Change note: [[CHG-20261212-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]]. Step 28 is in [[TST-0002-Tone-Fill-On-Device]].
- Not verified here: nothing of 0.1.6 has run on the Supernote, and whether a lassoed element carries its `layerNum` is unproven.

Closed as done on 2026-12-12 with the device run left to [[TASK-0004-Run-The-First-Build-On-A-Supernote]], as for TASK-0005 to TASK-0010.
