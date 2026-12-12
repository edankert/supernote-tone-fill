---
type: "[[change]]"
id: CHG-20261212-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer
title: "Old tone: Replace removes untagged tone again when the outline is on another layer"
status: merged
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, after build 0.1.5: \"Can we make sure that we use the old functionality when the outline is drawn on a different layer than the layer where the tone is stored ... also remove anything inside the selection without the tag?\""]
commit: "e4cf86e25b86d738514109ae1127728debb4b908"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]]", "[[CHG-20261212-Replace-Removes-Only-Tagged-Tone]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# Old tone: Replace removes untagged tone again when the outline is on another layer

## Summary
When the outline is on one layer and the tone goes on another, "Old tone: Replace" again removes every straight line on the tone layer inside the area, whether the plugin tagged it or not. That is what builds up to 0.1.4 did. Build 0.1.5 had narrowed Replace to tagged marks everywhere, so tone drawn by 0.1.4 stayed, and Replace would have removed nothing at all if the Supernote does not keep the tag. Build 0.1.6 (versionCode 6) holds the change.

The rule for each case:
- **The outline is on another layer than the tone.** Every straight line on the tone layer inside the area is removed. Nothing of the outline can be lost, because Replace looks at the tone layer only.
- **The tone goes on a layer that holds some of the outline.** Only marks tagged `tone-fill` are removed, as in 0.1.5, so the outline stays.
- **The plugin cannot tell which layer the outline is on.** Only tagged marks are removed. This is the case when a lassoed element gives no layer number, and when only shapes could be read.

Handwriting is never removed in any case. The Old tone row reads as in 0.1.4 again: "Replace: tone already inside this outline is removed. Keep: the new tone is added."

## Impact
- The Old tone row of the Tone fill screen and the "Repeat tone" menu item, which uses the same rule. The plugin has no `SUR-*` surface notes.
- As in 0.1.4: a line drawn with Smart Straight Line on the tone layer, inside the area, is removed by Replace when the outline is on another layer. The README says to keep such lines off the tone layer.

## Verification
- `npm test`: 4 suites, 240 tests, 0 failed. Four tests are new: the rule for each layer case, reading the outline's layers, and the removal with and without the tag.
- Not run on the Supernote. Step 28 of [[TST-0002-Tone-Fill-On-Device]] checks the separate tone layer, and step 20 the outline's own layer. The device log line `replace: rule all, ...` or `replace: rule tagged, ...` shows which rule a fill used.

## Not proven
Whether a lassoed element carries its layer number (`layerNum`) on the device. If it does not, the plugin keeps to tagged marks, which is what 0.1.5 does. Recorded on [[RISK-0002-Device-Calls-Not-Yet-Run]].
