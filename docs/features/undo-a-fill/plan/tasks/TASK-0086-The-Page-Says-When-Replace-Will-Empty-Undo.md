---
type: "[[task]]"
id: TASK-0086
title: "The page says when Replace will empty undo, and closes after the fill"
status: doing
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-23
source: ["Edwin, 2026-12-23: \"I do think people accidentally or not might write on the tone layer and we need to be able to handle this.\"", "Edwin, 2026-12-23: \"Otherwise just tell me the reason, we can inform the user when they bring up the tone page and do not need to do it when they press draw and then we confuse them by keeping the page visible\"", "Edwin, 2026-12-23: \"The cause as described makes sense, so whenever the user puts an outline on the tone layer, and selects this to be filled, they should see that message when they open the fill page they can rectify this or otherwise they will know that when they draw that they cannot undo, so draw can simply exit normally.\"", "Edwin, 2026-12-23: \"Note: there might be times when this is a legitimate solution, in that case you create shade shapes to fill in (shapes sized to a certain area or shadow etc .. similar to what was done in manga a couple of decades ago).\"", "Edwin, 2026-12-23, on the sentence of 1.0.14: \"That is a ridiculous text. Just tell the user their outline is on the tone layer and the say that this action cannot be undone. (but in better wording)\""]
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
- [ ] Seen on the tablet: the sentence with an outline on the tone's layer, and the page closing after Fill.

## Notes
- **How it is built:** `undoNotice` and `closesAfterFill` in `src/plan.ts`; `App.tsx` shows the sentence at the top of the main page. The sentence is worked out again whenever Old tone or the layer changes.
- **Edwin's words cover the case that is announced.** An undo loss that could not be foreseen, for example a refused sticker, still keeps the page open. That is an assumption.
- **This is the answer to [[ISS-0005-Replace-Empties-Undo-When-The-Outline-Is-On-The-Tone-Layer]],** by Edwin's decision. The small lassos of [[TASK-0087-Small-Lassos-Take-The-Tone-And-Leave-Your-Lines]] are not built.
- **Drawing on the tone's layer is a normal way to work.** Edwin draws shade shapes there: shapes the size of an area or a shadow, made to be filled. So the sentence stops nothing. The first fill of such a shape can be undone, because there is no old tone to take away. Only filling it again with Replace empties undo.
- **On the tablet, 1.0.16, 2026-12-23, 09:55:** Edwin filled a shape on the layer "Tone" a second time, which emptied undo. The plugin closed its page 40 ms after the fill ended. Whether the sentence showed is for Edwin to say; the log does not record it.
- **With Old tone on Keep there is no sentence,** because undo works then.
- **Builds:** 1.0.13 showed the sentence only when the selection already held old tone. From 1.0.14 it shows whenever the outline is on that layer. 1.0.15 has the short sentence Edwin asked for. It says "Replacing the tone" and not "this fill", because the first fill of a shape can be undone.

## Handoff

**2026-12-23, 09:25. Built and checked on the Mac; the tablet box is open.**

- **Next, Edwin, on 1.0.15:** open "Shape tone" for an outline on the layer "Tone" with Old tone on Replace, read the sentence, and Fill. The page closes.
- **Then:** tick the last box, set this task `done` and [[ISS-0005-Replace-Empties-Undo-When-The-Outline-Is-On-The-Tone-Layer]] `fixed`, and go on with the tablet box of [[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]].
- **Not a question any more:** opening the tone's layer and the user's layer again each seems to be a step in the undo list. Edwin: "Don't worry about the undo functionality, you are doing everything right there".
