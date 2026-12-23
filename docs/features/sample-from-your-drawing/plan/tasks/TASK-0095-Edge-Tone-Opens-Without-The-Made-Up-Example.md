---
type: "[[task]]"
id: TASK-0095
title: "Edge tone opens without the made-up example"
status: backlog
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-23
source: ["Edwin, 2026-12-23: \"I agree that edge tone should no longer open the made-up ball and line in the preview.\""]
parent: "[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]"
effort: "S"
due: ""
depends: ["[[TASK-0092-The-New-Title-Bar-And-The-Message-Band]]"]
blocks: []
related: ["[[TASK-0090-Kotlin-Works-Out-The-Lines-Of-Edge-Tone]]", "[[TASK-0076-The-Sample-Answers-Fast-With-Lines-Along-The-Outline]]", "[[TASK-0094-The-New-Look-Runs-On-The-Tablet]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]]"]
---

# Edge tone opens without the made-up example

Edge tone shows the user's own drawing in the preview about 2.5 seconds sooner. Today it first works out a made-up ball and bent line, and the lasso is read only after that. On the tablet with 1.0.22, on the big shape with Along, that example took about 2.5 s of the 5.8 s ([[TASK-0090-Kotlin-Works-Out-The-Lines-Of-Edge-Tone]]). After this task the two boxes stay empty until the user's own drawing is ready.

## Definition of Done
- [ ] Edge tone never works out or shows the made-up example. Nothing of it runs before the lasso is read.
- [ ] Until the drawing is ready the two boxes are empty: the frame round each, white inside, no lines, no sun. The row keeps its place and its height.
- [ ] When no tone lands beside the lines, the boxes are empty too, and the band under the title bar says why.
- [ ] After a tap on a setting the old picture stays until the new one is ready, as now.
- [ ] The text at the left of the boxes fits what they show; it does not speak of an example on Edge tone.
- [ ] Code only the Edge tone example used is gone, with its tests. Shape tone keeps its example.
- [ ] `README.md` and the steps of TST-0004, TST-0005 and TST-0010 say what Edge tone shows now.
- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint` and `validate-docs.sh` pass, and [[TST-0001-Unit-Tests]] has the run.
- [ ] On the tablet: Edge tone opens on the big shape with Along in about 3.5 s or less.

## Notes
- Edwin's words are about opening. The example also stood in when no tone lands beside the lines. It goes there too, because an example of someone else's drawing under the message "No tone lands beside these lines" helps nobody, and a screen that opens in that state would still open with the ball and the line.
- Shape tone is not changed: Edwin was asked about Edge tone only.
