---
type: "[[change]]"
id: CHG-20261212-Replace-Removes-Only-Tagged-Tone
title: "Old tone: Replace no longer deletes your own outline"
status: merged
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, after a fill with build 0.1.4: \"I noticed when filling on the main layer that the selected lines are replaced with the tone\""]
commit: "38e87997e7b38692683066ee087d97b4ad43b985"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# Old tone: Replace no longer deletes your own outline

## Summary
A fill with "Old tone: Replace" used to delete the outline you lassoed when the tone went on the outline's own layer. It now removes only marks the plugin drew itself. Every mark the plugin draws carries the tag `tone-fill` in its `userData` field, and Replace removes a mark only when it has that tag, lies on the chosen layer, is a straight line, and sits inside the area being filled. The device log of 2026-12-12 18:49 showed the fault: a fill of 527 marks on "Main Layer" reported "5 old marks removed", and those five were the outline's own Smart Straight Lines. Build 0.1.5 (versionCode 5) holds the change.

Two more things follow from the tag. When the lasso holds old tone as well as the outline, the tone is skipped when the outline is read, so it does not count as hundreds of short walls. The Old tone row now reads "Replace: tone the plugin drew in this outline is removed. Keep: new tone is added."

## Impact
- The Old tone row of the Tone fill screen: its text changed, and Replace removes less than before. The plugin has no `SUR-*` surface notes.
- The device log gets one new line on every fill with Replace, for example `replace: page has 532 elements, 527 tagged tone-fill, 527 removed`, and the lasso line says how many elements were skipped as tone.
- The tone maths does not change.

## What stays as it was
- Tone drawn by build 0.1.4 or earlier has no tag, so Replace leaves it on the page. Erase it by hand or delete its layer.
- When `getLassoElements` fails, the plugin falls back to `getLassoGeometries`. Shapes read that way carry no `userData`, so on the outline's own layer old tone lines count as outline. The screen already says "only shapes were used" when that happens.
- When the lasso holds only tagged tone and no outline, the screen asks for an outline instead of using the fallback, because the fallback would read the tone as walls.

## Unknowns
- Whether the Supernote keeps `userData` in the note and returns it from `getElements` and `getLassoElements`. The SDK docs do not say. If it does not, Replace removes nothing: tone piles up, but no drawing is lost. Step 20 of [[TST-0002-Tone-Fill-On-Device]] checks it, and the `replace:` log line shows 0 tagged if the tag is lost. It is on [[RISK-0002-Device-Calls-Not-Yet-Run]].

## Acceptance checks reopened
- [[TST-0002-Tone-Fill-On-Device]], step 4 (a second fill with Replace leaves only the new tone) and step 20 (a fill on the Main Layer). TST-0002 stays `draft`; nothing of this change has run on a Supernote.

## Risk
A new contract with the device (that `userData` is kept), recorded on [[RISK-0002-Device-Calls-Not-Yet-Run]]. No new dependency, setting, path or permission.

## Documentation Coverage (All Types Considered)
- features: updated ([[FEAT-0001-Tone-Fill-First-Version]])
- requirements: not-applicable
- tasks: [[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]] done
- issues: not-applicable
- tests: updated ([[TST-0001-Unit-Tests]] evidence, [[TST-0002-Tone-Fill-On-Device]] steps)
- workflows: not-applicable
- decisions: not-applicable
- risks: updated ([[RISK-0002-Device-Calls-Not-Yet-Run]])
- changes: new (this note)
- snapshot: updated
