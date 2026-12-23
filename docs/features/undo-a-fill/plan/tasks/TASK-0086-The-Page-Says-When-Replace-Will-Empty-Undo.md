---
type: "[[task]]"
id: TASK-0086
title: "The page says when Replace will empty undo, and closes after the fill"
status: doing
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-23
source: ["Edwin, 2026-12-23: \"I do think people accidentally or not might write on the tone layer and we need to be able to handle this.\"", "Edwin, 2026-12-23: \"Otherwise just tell me the reason, we can inform the user when they bring up the tone page and do not need to do it when they press draw and then we confuse them by keeping the page visible\""]
parent: "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[ISS-0005-Replace-Empties-Undo-When-The-Outline-Is-On-The-Tone-Layer]]", "[[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]", "[[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0008-Undo-A-Fill-On-Device]]"]
---
# The page says when Replace will empty undo, and closes after the fill

When the outline is on the same layer as the old tone, Replace empties the Supernote's undo list ([[ISS-0005-Replace-Empties-Undo-When-The-Outline-Is-On-The-Tone-Layer]]). The page now says so when it opens, before Fill is tapped. After the fill it closes as usual, instead of staying open with "Undo can't take this fill away."

## Definition of Done
- [x] The main page of Shape tone and Edge tone shows a sentence at the top when all of this is true: Old tone is on Replace, the chosen layer is on the page and holds the outline (or the outline's layer is not known), and the selection holds tone of Tone Fill's own. The sentence names the layer and says how to keep undo.
- [x] The sentence goes away when Old tone is set to Keep or another layer is chosen, and comes back when that is undone.
- [x] After a fill for which the sentence was shown, the page closes by itself when the only thing to report is that undo is empty. Any other trouble still keeps it open with its message.
- [x] A fill that loses undo without the sentence having been shown stays open and says so, as now.
- [x] Unit tests for both rules. `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [ ] Seen on the tablet: the sentence with an outline on the tone's layer, and the page closing after Fill.

## Notes
- **How it is built:** `undoNotice` and `closesAfterFill` in `src/plan.ts`; `App.tsx` shows the sentence at the top of the main page. The selection says whether there is old tone in it (`tone` in `LassoOutline`). The sentence is worked out again whenever Old tone or the layer changes.
- **Edwin's words cover the case that is announced.** An undo loss that could not be foreseen, for example a refused sticker, still keeps the page open. That is an assumption.
- **The fallback, not the whole answer.** Keeping undo in this case is [[TASK-0087-Small-Lassos-Take-The-Tone-And-Leave-Your-Lines]]. This sentence is for the fills where that is not possible.
