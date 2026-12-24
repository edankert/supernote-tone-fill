---
type: "[[task]]"
id: TASK-0077
title: "A square sample beside a picture of the whole area, at the top of the page"
status: done
phase: 
owner: unassigned
created: 2026-12-22
updated: 2026-12-24
source: ["Edwin, 2026-12-22: \"The intention was to have a square (or close to a square) sample and an image of the full sample to guide what is visible in the view port and allow navigation, like was suggested previously (these can be shown at the top?\""]
parent: "[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0078-Kotlin-Draws-The-Tone-In-Both-Pictures]]"]
related: ["[[TASK-0068-The-Sample-Window-And-The-Cut-In-Plan]]", "[[TASK-0069-The-Screen-Draws-The-Real-Sample-And-A-Drag-Moves-It]]", "[[TASK-0070-README-And-Tablet-Checks-Describe-The-Real-Sample]]", "[[TASK-0076-The-Sample-Answers-Fast-With-Lines-Along-The-Outline]]"]
tests: ["[[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]]"]
---

# A square sample beside a picture of the whole area, at the top of the page

The Sample row shows two square boxes side by side. The left one, the *overview*, is a small picture of the whole area (Shape tone) or of all the lines with their tone (Edge tone). A frame on it marks the part that the right one, the sample, shows at actual size. A tap or a drag on the overview moves the frame, and the sample follows.

Until now the sample was a strip of 1807 × 180 page pixels. It was kept that low so that no page would scroll. The overview was written down on [[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]] as an option for later, so Edwin never got it. This task replaces the strip and builds the overview.

Constraints: other plugins are named only in notes under `docs/`, never in the code, its comments, the README or the screen texts. Never write "shape tool". No new package. Only the main session builds and commits.

## Where things are now (checked 2026-12-22)
- `src/plan.ts`: `SAMPLE_HEIGHT_PX` and `sampleBox` (about line 720), the made-up scenes `toneSampleScene` and `edgeSampleScene` (about 780 to 920), "The sample from the user's own drawing" (about 980 to 1265: `sampleLimits`, `moveSample`, `sampleStart`, `sampleCorner`, `cutToWindow`, `realSample`, the texts and the touch rules).
- `App.tsx`: `SAMPLE_BOX` (about 256), `ToneSample` (about 288), the window's state and the `PanResponder` (about 673 to 740), `sampleRow` (about 990), the styles `sample`, `settingStacked` and `settingBelow`. `sampleRow` already stands above `ListWindow` on the main screen and on the Tone, Shading and Shadow pages, so it stays at the top while the rows scroll.
- One layout unit is 1.875 page pixels on the A5 X2, whose screen is 1024 × 1365 layout units.

## Definition of Done
- [x] **Two squares at the top.** The Sample row holds, from left to right: its name and text, the overview, the sample. Both boxes are squares of the same side, 600 page pixels on the A5 X2 (`SAMPLE_SIDE_PX`). On a narrower screen both shrink by the same amount, so that the text keeps at least 230 layout units. The side is a whole number of cells. The function that gives it is in `src/plan.ts` and has unit tests for the A5 X2 and for a screen of 749 layout units.
- [x] **The overview shows the whole area.** It is scaled to fit its box with a small margin, never enlarged, and centred. It covers the window's limits (`sampleLimits`) and the window itself, so the frame is always wholly inside the box, also for an area smaller than the sample. The user's lines are drawn in black, at their width times the scale and never thinner than 1 pixel. Points that fall together at that scale are left out, so a line of thousands of points gives few pieces.
- [x] **The frame** marks the sample's window on the overview. It can be seen on white paper and on solid black tone: a black line with a white line on each side.
- [x] **A tap on the overview** centres the window on that place, moved back inside the limits. **A drag on the overview** moves the frame with the finger. The sample is drawn again when the finger lifts, and while it moves at most every `SAMPLE_DRAG_REDRAW_MS`. The page's rows do not scroll meanwhile.
- [x] **The sample keeps its own gestures:** a drag moves the picture with the finger and a double tap goes back to the start. The frame on the overview follows both.
- [x] **The made-up scenes** (while the lines are still being read, or when nothing was found) fit the square box. The overview is then an empty box of the same size, so nothing on the page jumps when the area is found.
- [x] **The row's text** says what the two boxes are and that both can be dragged, in at most `ROW_DESCRIPTION_MAX` characters: "Left: your whole area. Right: the framed part, actual size. Drag in either to move." For Edge tone "your whole line".
- [x] **The device log** gets a line when a drag or a tap on the overview ends, for example `overview: at 412, 830, moved 2 times`.
- [x] The README's two sample paragraphs, and the steps and expectations of [[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]], describe the two boxes. Lines in TST-0002, TST-0004, TST-0005 and TST-0009 that say something else about the sample's shape or place are corrected.
- [x] The comments that explain the 180-pixel strip are replaced. No code that only the strip needed is left.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [x] On the tablet: the steps of [[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]] for the overview. Evidence: [[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]], Evidence, the walk on build 1.0.27, 2026-12-24: steps 13 to 20 held, and the drags on the overview logged "moved 1 time" to "moved 17 times" (step 21).

## Decided, with the reason
- **600 page pixels a side, though some pages will then scroll.** The row grows from about 216 to about 356 layout units. The Tone page of Edge tone was already full, so about one or two of its rows go under "▼ More below". The two boxes stay in sight while the rows scroll. Edwin said on 2026-12-20 that the sample is not big enough, so its size comes first. One constant changes it.
- **The overview is left of the sample,** so the eye goes from the whole to the part. The name and text stay at the far left, as on every other row.
- **The tone in the overview comes with [[TASK-0078-Kotlin-Draws-The-Tone-In-Both-Pictures]].** After this task alone the overview shows only the user's lines and the frame. No build is made between the two.

## Outcome
Done on 2026-12-22. The Sample row now holds the name and text, the overview and the sample. The tablet has not been run.

- **Size.** `sampleSide` gives 600 page pixels on the A5 X2 and 396 on a screen 749 layout units wide. The row takes about 358 layout units on the A5 X2 (a 324-unit box, 32 units of padding and a 2-unit line). The text gets 288 units there.
- **Overview.** `overviewView`, `overviewLines`, `overviewFrame` and `overviewCorner` in `src/plan.ts` make every decision. `ToneOverview` in `App.tsx` only draws. Its `picture` prop is the place under the lines and the frame for TASK-0078.
- **Evidence.** `npm test`: 835 tests in 13 suites pass. `npx tsc --noEmit` and `npm run lint` are clean. `tools/scripts/validate-docs.sh` passes. The unit tests are under "The two boxes of the Sample row and the overview (TASK-0077)". The touch handling and the drawing in `App.tsx` have no automated test, so the gesture boxes are proven only as far as the functions behind them.
- **Layout picture.** An HTML mock filled from the real functions looked right. It is not a tablet screenshot.

Choices made where the note was silent:
- The overview shows only when the real sample shows. Until the marks are ready it is empty, as the sample is still the made-up one.
- The overview covers the limits, and at least one window's length on a narrow side. So the picture stays still while the frame moves.
- The margin is 10 page pixels. Each of the frame's three lines is 3 page pixels. Points closer than 4 page pixels are left out of the lines.
- A drag stays a drag once it has passed the tap distance, also when the finger comes back.
- A tap on the overview logs "moved 0 times".
- In the made-up Shape tone scene the rectangle now ends as far from the right side as the ball starts from the left. In the square box it used to stop in the middle.

Still open: the tablet box. TST-0010 has new steps 13 to 21 for it. TST-0002, TST-0004, TST-0005 and TST-0009 no longer say that every page fits without scrolling under the Sample row.

