---
type: "[[task]]"
id: TASK-0086
title: "The page says when Replace will empty undo, and closes after the fill"
status: done
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-24
source: ["Chat, 2026-12-23", "Chat, 2026-12-23, on the sentence of 1.0.14"]
parent: "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[ISS-0005-Replace-Empties-Undo-When-The-Outline-Is-On-The-Tone-Layer]]", "[[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]", "[[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0008-Undo-A-Fill-On-Device]]"]
---
# The page says when Replace will empty undo, and closes after the fill

When the outline is on the layer the tone goes on, Replace empties the Supernote's undo list ([[ISS-0005-Replace-Empties-Undo-When-The-Outline-Is-On-The-Tone-Layer]]). The page now says so when it opens, before Fill is tapped. After the fill it closes as usual, instead of staying open with "Undo can't take this fill away."

## Definition of Done
- [x] The main page of Shape tone and Edge tone shows a sentence at the top when all of this is true: Old tone is on Replace, and the chosen layer is on the page and holds the outline. It shows whether or not there is old tone yet. The sentence is "Your outline is on the tone layer. Replacing the tone can't be undone."
- [x] The sentence goes away when Old tone is set to Keep or another layer is chosen, and comes back when that is undone.
- [x] After a fill for which the sentence was shown, the page closes by itself when the only thing to report is that undo is empty. Any other trouble still keeps it open with its message.
- [x] A fill that loses undo without the sentence having been shown stays open and says so, as now.
- [x] Unit tests for both rules. `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [x] Seen on the tablet: the sentence with an outline on the tone's layer, and the page closing after Fill.

## Notes
- **How it is built:** `undoNotice` and `closesAfterFill` in `src/plan.ts`; `App.tsx` shows the sentence at the top of the main page. The sentence is worked out again whenever Old tone or the layer changes.
- **What was decided covers the case that is announced.** Decided 2026-12-23: the page says it when it opens, and after Fill it closes as usual. An undo loss that could not be foreseen, for example a refused sticker, still keeps the page open. That is an assumption.
- **This is the answer to [[ISS-0005-Replace-Empties-Undo-When-The-Outline-Is-On-The-Tone-Layer]],** as decided on 2026-12-23. The small lassos of [[TASK-0087-Small-Lassos-Take-The-Tone-And-Leave-Your-Lines]] are not built.
- **Drawing on the tone's layer is a normal way to work.** The owner draws shade shapes there: shapes the size of an area or a shadow, made to be filled. So the sentence stops nothing. The first fill of such a shape can be undone, because there is no old tone to take away. Only filling it again with Replace empties undo.
- **On the tablet, 1.0.16, 2026-12-23, 09:55:** The owner filled a shape on the layer "Tone" a second time, which emptied undo. The plugin closed its page 40 ms after the fill ended. The sentence was seen at the top of the page.
- **With Old tone on Keep there is no sentence,** because undo works then.
- **Builds:** 1.0.13 showed the sentence only when the selection already held old tone. From 1.0.14 it shows whenever the outline is on that layer. 1.0.15 has the short sentence, as required since 2026-12-23. It says "Replacing the tone" and not "this fill", because the first fill of a shape can be undone.

## Handoff

**2026-12-23, 10:00. Everything in the Definition of Done is met.** The task stays `doing` only because [[TST-0008-Undo-A-Fill-On-Device]] has not been walked, and a finished task needs its tests passing. The same goes for [[ISS-0005-Replace-Empties-Undo-When-The-Outline-Is-On-The-Tone-Layer]].

## Close-out, 2026-12-24
[[TST-0008-Undo-A-Fill-On-Device]] step 8 held on the walk on build 1.0.27, 2026-12-24.
