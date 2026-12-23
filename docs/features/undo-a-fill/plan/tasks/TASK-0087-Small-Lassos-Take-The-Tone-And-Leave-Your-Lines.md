---
type: "[[task]]"
id: TASK-0087
title: "Small lassos take the tone and leave your lines"
status: doing
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-23
source: ["Edwin, 2026-12-23: \"I do think people accidentally or not might write on the tone layer and we need to be able to handle this. We tag the tone lines on purpose, so why would this cause an issue now?\"", "Edwin, 2026-12-23: \"Don't worry about the undo functionality, you are doing everything right there, work on the actual reason we see this issue.\""]
parent: "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"
effort: "M"
due: ""
depends: ["[[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]]"]
blocks: []
related: ["[[ISS-0005-Replace-Empties-Undo-When-The-Outline-Is-On-The-Tone-Layer]]", "[[TASK-0086-The-Page-Says-When-Replace-Will-Empty-Undo]]", "[[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0008-Undo-A-Fill-On-Device]]"]
---
# Small lassos take the tone and leave your lines

Replace is to keep undo working when the user's own lines are on the same layer as the tone. Today it empties the undo list there ([[ISS-0005-Replace-Empties-Undo-When-The-Outline-Is-On-The-Tone-Layer]]).

**The cause:** the tag says which lines are Tone Fill's, but the only delete that undo can take back is the lasso's. The lasso takes everything in its rectangle, and the rectangle round the area holds the outline too. Every call that deletes by number empties the undo list (supernote-plugins-common REF-0004, "Undo").

**The idea:** several small lassos inside the outline. Each touches tone and none of the user's lines. What each one holds is checked by its tag before anything is deleted, as now.

**What has to be known first:** when does the tablet's lasso take a stroke that lies only partly in its rectangle? It can go by the drawn line, by the stroke's points, or by the box round the stroke. By the box, every rectangle inside the outline takes the outline too, and the idea fails. A tone line has two points, one at each end. By points, a rectangle has to reach the ends of the lines, close to the outline.

## Definition of Done
### Step 1: measure on the tablet
- [x] When Replace finds old tone together with something that is not Tone Fill's, it selects four rectangles one after the other: the largest one inside the area, a narrow upright strip, a narrow level strip, and the upper part of the whole lasso. It only reads what each holds and closes the selection. Nothing is deleted or changed.
- [x] The log has one line for each: how many items it holds, how many are old tone, how many are not Tone Fill's, and how many old marks would be expected by line, by points and by box.
- [x] Whatever goes wrong in the measuring changes nothing in the fill. A jest test shows it.
- [ ] A version is built and installed, Edwin makes one Replace with the outline on the tone's layer, and the answer is in Notes.

### Step 2: built on the answer
- [ ] Before anything is deleted, the rectangles are worked out so that together they take every old mark, and none of them takes anything of the user's. When that cannot be done, nothing is deleted with the lasso and the fill goes through the note's file, as now.
- [ ] Each selection is checked by tag before its delete, with today's strictness.
- [ ] The number of rectangles is small, because each delete is one more tap on undo. The undo list holds 20 steps.
- [ ] The sentence of [[TASK-0086-The-Page-Says-When-Replace-Will-Empty-Undo]] shows only when undo will still be emptied.
- [ ] Undo brings the old tone back and leaves the user's lines as they were. Seen on the tablet.
- [ ] [[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]] says what is new.

## Notes
- **Set aside: deleting the user's lines with the tone and drawing copies of them.** The user's own strokes would be gone, and a stroke they partly erased can vanish when it is copied (REF-0004). It would need Edwin's word.
- **Set aside: `deletePageElements` and `batchUpdatePageElements`.** They delete exactly the tagged lines, but both empty the undo list (supernote-event-probe TST-0007 and TST-0008).
- **Left as it is:** opening the tone's layer and the user's layer again, each of which seems to be a step in the undo list. Edwin: "you are doing everything right there".

## Handoff

**2026-12-23, 09:12. Step 1 is built and waits for one Replace on the tablet.**

- **Next, Edwin, on 1.0.13:** an outline on the layer "Tone", Fill, then lasso it again and Replace. The page says at the top that undo will be emptied.
- **Next, here:** read the four log lines `trial: small lasso, …`. "not Tone Fill's" 0 for `inside` and the strips means the outline is left out, and step 2 can be built. The numbers by line, points and box say which marks a rectangle takes.
- **If `inside` holds the outline:** small lassos cannot work, and [[TASK-0086-The-Page-Says-When-Replace-Will-Empty-Undo]] is the answer.
- **[[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]]** is in the same build and still has its tablet box open.
