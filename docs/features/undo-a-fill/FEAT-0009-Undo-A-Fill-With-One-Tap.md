---
type: "[[feature]]"
id: FEAT-0009
title: "Undo a fill with one tap (later)"
status: backlog
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Create a corresponding feature in the perspective guides project and tone-fill project. Let's implement this first on the composition guides project.\"", "Edwin, 2026-12-17: \"having each stroke to be undone is definitely not what we want but having a separate button goes to far\""]
goal: "After a fill, one tap on the Supernote's own undo takes the whole tone away, and the user's earlier strokes can still be undone."
requirements: []
tasks: []
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[FEAT-0008-Tone-Fill-1-0-1]]", "[[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]"]
---

# Undo a fill with one tap (later)

After a fill, one tap on the Supernote's own undo should take the whole tone away. Today a fill greys out the undo button, also for the user's own strokes. This feature waits until supernote-composition-guides has shown on the Supernote that it works in a real note.

## Findings
- The way to do it was measured on an A5 X2 with supernote-event-probe (its TST-0007, TST-0008 and TST-0009). The lines go to a sticker file in the plugin's own folder with `convertElement2Sticker`, then `insertSticker` puts them on the page, `resizeLassoRect` moves them to their place and `setLassoBoxState(2)` closes the selection. That is one undo step, and the lines stay separate lines with their tags. The facts are in supernote-plugins-common REF-0004, "Undo".
- A sticker lands on the open layer, not on the layer the lines name. Composition Guides opens the chosen layer first with `modifyLayers` and goes back afterwards. What that does to the undo list has not been measured yet.
- Old lines come back with undo only when they go with a lasso (`lassoElements`, then `deleteLassoElements`) and before the new ones come in. `deletePageElements`, `insertPageElements`, `batchUpdatePageElements` and `insertElements` with `reloadFile` empty the undo list or switch undo off.
- A lasso takes everything in its rectangle. Composition Guides reads what it holds first, and deletes nothing unless it is exactly the plugin's own old lines. Otherwise it draws the old way and says that undo does not work for that drawing.
- The first build of this is in supernote-composition-guides FEAT-0003 (`src/supernote.ts`, with `__tests__/draw.test.ts`). It has not run on a Supernote yet.
- **What fills today.** `src/supernote.ts` removes the old tone with `deleteElements`, inserts the marks with `insertElements` in one or two calls, and ends with `reloadFile`.
- **The size of a fill.** The largest sticker tried held 48 lines. A fill can have hundreds of marks, and above 200 they go in as two calls. How long a sticker of that size takes, and whether the Supernote accepts it, is not known.
- **The undo list holds 20 steps at most.** A fill must therefore go in as one sticker, or as a few. Each sticker is one tap.
- **Bent lines.** A fill can also hold polygons (a bent line drawn as one shape). The probe put only straight lines in a sticker.
- **Old tone lies where the drawing is.** Tone fills a shape that is not a rectangle, so the lasso around it can catch the user's strokes or another fill on the same layer. Such a fill would take the old way. On a layer of its own this happens less.

## Open questions
1. Does a sticker with several hundred marks work, and how long does it take? Recommendation: measure this first, because the rest depends on it.
2. Which release? Recommendation: after 1.0.1 ([[FEAT-0008-Tone-Fill-1-0-1]]), which adds the tag that names each fill. The check on what the lasso holds needs that tag.
3. If a large fill needs more than one sticker, is undoing it in two or three taps acceptable? This is for Edwin to decide.
