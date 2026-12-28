---
type: "[[feature]]"
id: FEAT-0009
title: "Undo a fill with one tap"
status: done
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-28
source: ["Edwin, 2026-12-17: \"Create a corresponding feature in the perspective guides project and tone-fill project. Let's implement this first on the composition guides project.\"", "Edwin, 2026-12-17: \"having each stroke to be undone is definitely not what we want but having a separate button goes to far\"", "Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\""]
goal: "After a fill, the Supernote's own undo takes the whole tone away at once, and the user's earlier strokes can still be undone."
requirements: []
tasks: ["[[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]]", "[[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]", "[[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]]", "[[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]]", "[[TASK-0071-Wait-For-The-Note-To-Load-Before-The-Sticker]]", "[[TASK-0086-The-Page-Says-When-Replace-Will-Empty-Undo]]", "[[TASK-0087-Small-Lassos-Take-The-Tone-And-Leave-Your-Lines]]", "[[TASK-0100-A-New-Layer-Is-Open-Before-The-Sticker]]", "[[TASK-0101-The-Screen-Says-When-Undo-Or-Old-Tone-Is-Lost]]", "[[TASK-0104-The-Screen-Always-Closes-After-Fill]]"]
issues: ["[[ISS-0005-Replace-Empties-Undo-When-The-Outline-Is-On-The-Tone-Layer]]", "[[ISS-0006-Handwriting-On-The-Tone-Layer-Keeps-The-Screen-Open-And-Empties-Undo]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: "model:claude-opus-5-6 (round 1: two reviewers; round 2: one)"
review_date: "2026-12-28"
review_verdict: "approved"
review_round: 2
related: ["[[FEAT-0008-Tone-Fill-1-0-1]]", "[[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]", "[[TST-0008-Undo-A-Fill-On-Device]]", "[[TASK-0059-No-New-Layer-On-A-Full-Page]]"]
---

# Undo a fill with one tap

## Goal
After a fill, one tap on the Supernote's own undo takes the whole tone away, and the user's earlier strokes can still be undone. When the tone is on another layer than the outline, a tap comes before it that only takes back the change of layer. Before this feature a fill greys out the undo button, also for the user's own strokes.

On 2026-12-18 Edwin asked for this to be built now, in 1.0.1, together with [[FEAT-0008-Tone-Fill-1-0-1]] and [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]. His words are the last entry in `source`. Until then the feature waited for supernote-composition-guides to prove the way on a tablet; what that repo has and has not shown is under Findings.

## Scope
In scope:
- **A fill goes on the page as one sticker** ([[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]]). One tap on undo takes it away, and one redo brings it back. When a step of that way is refused, the fill is drawn the old way, and undo cannot take it away.
- **Replace takes the old tone away with a lasso** ([[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]), before the new tone comes in. One undo takes the new tone away and the next brings the old tone back; when the outline is on another layer than the tone, a tap that only takes back the change of layer comes before them. The lasso's content is checked first, and anything that is not old tone sends the fill the old way. Marks of a neighbouring fill are the exception: they go back in the sticker ([[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]]).
- **A tablet run** ([[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]], check [[TST-0008-Undo-A-Fill-On-Device]]) in the 1.0.1 sitting.

Out of scope:
- A separate undo button in the plugin. Edwin: "having a separate button goes to far".
- One undo step per mark. Edwin: "having each stroke to be undone is definitely not what we want".
- Removing one single fill by its tag.

## How Tone Fill's fill fits the sticker way
- **Layers.** A sticker lands on the open layer, whatever layer its marks name. Tone Fill usually draws on its own "Tone" layer while the user is on Main Layer. So the fill opens the tone's layer with `modifyLayers`, places the sticker, and opens the user's layer again. When the tone goes on Main Layer and Main Layer is open, no layer changes. A new layer is made first with `insertLayer`, by the rule of [[TASK-0059-No-New-Layer-On-A-Full-Page]]. `insertLayer` opens it too, and the fill waits and checks that it is the open one before the sticker, because a `modifyLayers` sent right after `insertLayer` can be written over ([[TASK-0100-A-New-Layer-Is-Open-Before-The-Sticker]]).
- **Replace in the same undo step?** No. Taking the old tone away with the lasso is one undo step and the sticker is another. So Replace takes two taps to undo fully: the first takes the new tone away, the second brings the old tone back. With the outline on another layer than the tone it takes three, because the change of layer is taken back first. This is the only order shown to keep undo. Edwin's "one tap" holds for every fill without old tone to remove.
- **Very large fills.** A fill has up to 3000 marks (`MAX_MARKS`). The plan is one sticker per fill. If the tablet refuses a sticker that large, the fill takes the old way, and the size and the choice go to Edwin (Open questions, 1).
- **The progress bar.** It keeps its steps. "Drawing" fills by time, as now, from a time per mark for the sticker way that the tablet run measures.
- **The tag of [[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]].** The probe showed that lines in a sticker keep their `userData`, also after undo and redo. The tablet run checks it for Tone Fill's tag, and Replace's lasso check depends on it.
- **Bent lines and the background.** A fill can hold polygons (the Along pattern, Hand Loose) and a background group in its own colour, drawn first. The probe put only straight lines of one colour in a sticker. The sticker keeps the background first; if the sticker is refused with polygons, the fill tries straight pieces, then the old way.

## Acceptance
- On the Supernote, one undo removes a whole fill and one redo brings it back when the outline is on the tone's layer. When it is on another layer, undo and redo take two taps each, because opening a layer is an undo step of its own (seen on the tablet on 2026-12-24; the README says so). A stroke of the user's drawn before the fill can still be undone.
- After a fill with Replace, the tap that removes the new tone is followed by one that brings the old tone back. When the outline is on another layer, the tap for the change of layer comes first, so it takes three. When the outline is on the tone's layer and there was old tone, undo is empty after the fill, and the page says so beforehand.
- The tone lands in the same place, at the same width and in the same colours as with 1.0.0, and the background stays under the marks.
- Replace never removes handwriting or another plugin's line, also when the lasso round the old tone catches one. A straight line or polygon of the user's own on the tone's layer stays when the outline is on that layer too. When the outline is on another layer, Replace takes it with the old tone; Edwin asked for that rule ([[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]]), and the README warns about it.
- The screen closes after every fill. When it is known beforehand that undo will be emptied, because the outline is on the layer the tone goes on, the screen says so when it opens ([[TASK-0086-The-Page-Says-When-Replace-Will-Empty-Undo]]). Nothing is said after a fill; what went wrong is in the device log ([[TASK-0104-The-Screen-Always-Closes-After-Fill]]; Edwin, 2026-12-28).
- The stand-in tests of [[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]] and [[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]], `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Verification
`npm test` on 2026-12-28, on the code of 5725529 (build 1.0.30): 22 suites and 1088 tests passed, 0 failed. `npx tsc --noEmit` and `npm run lint` were clean. The device check is [[TST-0008-Undo-A-Fill-On-Device]]; its Evidence holds the walk of 2026-12-24 on 1.0.27 and what was not run.

## Review
**Round 1, 2026-12-28: changes requested.** By two reviewers in a clean context (`model:claude-opus-5-6`), each with their own copy of the code at 2465940. Both found the main path sound: a fill goes in as one sticker, handwriting is never taken, and what the lasso holds is checked before the delete. One of them took three guards out of the code, and the tests failed each time (8, 2 and 8 failures).

| Claim | Verdict | What follows |
| --- | --- | --- |
| When a fill cannot be undone, the user is told | refuted for three refusals by the Supernote | The claim is taken back: Edwin wants the screen to close after every fill, without a message ([[TASK-0104-The-Screen-Always-Closes-After-Fill]]). The reason is in the device log. Closing the selection is now tried twice ([[TASK-0101-The-Screen-Says-When-Undo-Or-Old-Tone-Is-Lost]]) |
| The unit tests notice wrong undo taps | refuted: the stand-in did not count a change of layer | [[TASK-0101-The-Screen-Says-When-Undo-Or-Old-Tone-Is-Lost]] |
| After Replace, one more tap brings the old tone back | refuted as worded; it depends on the outline's layer | Acceptance reworded |
| Replace never removes a stroke that is not old tone | refuted for the user's own straight lines on a separate tone layer | Edwin's own rule (TASK-0011); Acceptance reworded |
| Anything that is not exactly the old tone sends the fill the old way | refuted as worded; neighbouring tone is accepted on purpose | Scope reworded |
| [[TST-0008-Undo-A-Fill-On-Device]] fails when the behaviour is broken | refuted: its Expect asked for fewer taps than a correct build needs | Expect corrected |
| Same width and colours as 1.0.0 | colours hold; width not compared with 1.0.0 on the tablet | Accepted as untested by Edwin on 2026-12-28 with the rest of the old-tone checks |
| Every other criterion and scope line | holds | |

**Round 2, 2026-12-28, on 1ef52de: approved.** One reviewer in a clean context (`model:claude-opus-5-6`) found all six refuted claims fixed. With the closing of the screen taken out, 30 screen tests failed. With the second try at closing the selection taken out, 2 tests failed. With the count for a change of layer taken out of the stand-in, 8 failed. Two places still gave the taps after Replace without the case of another layer, in this note's Scope and in step 3 of [[TST-0008-Undo-A-Fill-On-Device]]; both are corrected.

Not followed up: when the first sticker lands on the page but its box takes over 2 s to be reported, a second one is sent and the first could stay. This was read in the code and never seen; it is recorded in [[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]].

## Findings
**What the tablet has shown** (supernote-event-probe on an A5 X2, recorded in supernote-plugins-common `docs/reference/REF-0004-Notes-Lasso-And-SDK-Behaviour.md`, "Undo" and "The lasso"):
- 48 straight lines put on the page as one sticker were one undo step. One redo brought them back, and the user's earlier step stayed undoable (probe TST-0007). The calls: `createElement` per line, `convertElement2Sticker`, `insertSticker`, wait about 0.4 s for `getLassoRect`, `resizeLassoRect`, `setLassoBoxState(2)`.
- The lines stay separate elements of type 700 and keep their `userData`, also after undo and redo (TST-0007).
- `insertSticker` puts the sticker in the middle of the page. Moving its box without resizing it puts the lines back within one pixel, at full pen width; resizing shrinks them by 2 % (TST-0008).
- A sticker lands on the open layer (TST-0008).
- Old lines taken away with `lassoElements` and `deleteLassoElements`, then the new ones as a sticker, made two undo steps, and earlier steps stayed undoable (TST-0008).
- The sticker file can live in the plugin's own folder under one fixed name (TST-0009).
- `lassoElements` takes only items of the open layer, and also items only partly in its rectangle (TST-0012, on a Nomad).
- What switches undo off or empties it: `insertElements` with `reloadFile` (Tone Fill's way today), `insertPageElements`, `batchUpdatePageElements` and `deletePageElements` (TST-0006 to TST-0008). The undo list holds 20 steps at most.

**What supernote-composition-guides has and has not shown** (read on 2026-12-18; its working tree is uncommitted):
- It built the whole way: `drawGuideLines` in its `src/supernote.ts`, with `lassoAway` for Replace and `drawThroughFile` as the fallback, tested against a stand-in Supernote in `__tests__/draw.test.ts` (its TASK-0008 and TASK-0011, CHG-20261217-Undo-A-Drawing).
- Its build 0.0.4 with that way was installed on Edwin's tablet on 2026-12-18 at 00:18. Its device check, TST-0004, has not been walked: its Evidence is empty, and its TASK-0009 is open. So none of its four questions is answered on a tablet: whether `modifyLayers` leaves the undo list alone, whether undo works when the user is on another layer, whether `getLassoElements` hands over `userData`, and whether a box may reach past the page.
- Its later checks (TST-0005, TST-0006) also expect "one undo takes them all away", and are not walked either.

**Not shown anywhere, and particular to Tone Fill:** a sticker of hundreds or thousands of marks; polygons in a sticker; marks of several colours in one sticker, in order; a sticker placed while the user's own lasso selection is still open (Tone Fill starts from a lasso). These are the checks under "What only the tablet can show" in [[TST-0008-Undo-A-Fill-On-Device]]. None blocks the work: each has a fallback to the old way.

**What fills today.** `drawTone` in `src/supernote.ts` removes the old tone with `deleteElements`, inserts the marks with `insertElements` in one or two calls, and ends with `reloadFile`.

**Risk scan, 2026-12-18.** Triggers that apply:
- *An artifact path:* the plugin writes a new file on the tablet, `tone.sticker` in its own folder, on every fill. No new permission is needed, and `MyStyle` stays clean.
- *A dependency on device behaviour:* the fill rests on nine SDK calls it has not used before (`convertElement2Sticker`, `insertSticker`, `getLassoRect`, `resizeLassoRect`, `setLassoBoxState`, `lassoElements`, `getLassoElements`, `deleteLassoElements`, `modifyLayers`), with `getPluginDirPath`. No new package; `sn-plugin-lib` stays at its version.
- *A runtime increase:* the lasso takes 0.3 to 0.6 s, waiting for the sticker's box about 0.4 s, and the time per mark of a large sticker is not known.
- *A data-loss exposure:* a lasso can catch the user's strokes. Recorded as [[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]], with the check that deletes only exactly the old tone.
- Not applying: no new setting or environment variable.

**Impact, 2026-12-18.** No `REQ-*` or `ADR-*` notes exist. The fill's way into the note changes; the band and area work of [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]] does not meet it. [[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]] and [[TASK-0059-No-New-Layer-On-A-Full-Page]] change the same `drawTone` and land first. Replace's rules of [[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]] and [[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]] stay: the lasso check uses them. Phases: none in use.

## Speed: the sticker way is no faster, it is there for undo
Measured on Edwin's A5 X2 on 2026-12-20:
- **The sticker way:** `convertElement2Sticker` made a sticker of 740 marks in 47,467 ms, about 64 ms a mark (1.0.5, 12:26). Placing it is quick after that.
- **The old way:** `insertElements` put in 707 marks at about 66 ms a mark, 91.7 s with the removal of the old tone (1.0.3, 09:47).

So a large fill takes about as long either way. The sticker way gives one undo step and nothing more. Edwin, 2026-12-20: "Document that the sticker way is not faster we know that this is about the same speed, it is only there to be able to undo but if this is going to always stay finnicky then maybe we need to remove this."

**The rule from that:** the sticker way stays only while it works reliably. Its fragile points so far:
- marks that name a layer other than the main one (fixed in TASK-0061);
- tone of a neighbouring fill caught by the lasso ([[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]]);
- a sticker sent while the note was still loading after a change of layer ([[TASK-0071-Wait-For-The-Note-To-Load-Before-The-Sticker]]).

The tablet run of 1.0.6 ([[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]], [[TST-0008-Undo-A-Fill-On-Device]]) decides. If fills there still lose their undo or fail, the sticker way is taken out and every fill goes the old way, without undo. That is Edwin's decision to make when they see the result.


## Open questions
1. If the tablet refuses one sticker for a large fill, should such a fill take the old way (no undo), or go in as a few stickers that take a few taps to undo? Default until the tablet run: the old way. Asked only if [[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]] shows a refusal.

## Links
- Plan: `plan/PLAN.md`. The order of all 1.0.1 tasks is in FEAT-0008's `plan/PLAN.md`.
- Tasks: [[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]], [[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]], [[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]], [[TASK-0067-Neighbouring-Tone-Caught-By-The-Lasso-Goes-Back-In-The-Sticker]], [[TASK-0071-Wait-For-The-Note-To-Load-Before-The-Sticker]]
- Test: [[TST-0008-Undo-A-Fill-On-Device]]
- Risk: [[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]
