---
type: "[[feature]]"
id: FEAT-0012
title: "The sample shows part of your own drawing at actual size, and a drag moves it"
status: doing
phase:
owner: user:edwin
created: 2026-12-20
updated: 2026-12-28
source: ["Edwin, 2026-12-20: \"Replace the made up example but I am not sure if a crop is going to work but let's try. Any chance the person could move/pan/scroll the crop to an area of interest?\"", "Edwin, 2026-12-22: \"The intention was to have a square (or close to a square) sample and an image of the full sample to guide what is visible in the view port and allow navigation, like was suggested previously (these can be shown at the top?\""]
goal: "The Sample row shows a square piece of the user's own lassoed drawing at actual size, with their lines in black and the tone the current settings would draw. Beside it a small picture of the whole area shows, with a frame, which piece that is. A drag on either one, or a tap on the small picture, moves the piece."
requirements: []
tasks: ["[[TASK-0068-The-Sample-Window-And-The-Cut-In-Plan]]", "[[TASK-0069-The-Screen-Draws-The-Real-Sample-And-A-Drag-Moves-It]]", "[[TASK-0070-README-And-Tablet-Checks-Describe-The-Real-Sample]]", "[[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]]", "[[TASK-0078-Kotlin-Draws-The-Tone-In-Both-Pictures]]", "[[TASK-0084-The-Two-Preview-Boxes-Are-A-Little-Smaller]]", "[[TASK-0095-Edge-Tone-Opens-Without-The-Made-Up-Example]]", "[[TASK-0097-A-White-Patch-Behind-The-Small-Sun]]", "[[TASK-0107-The-Findings-Of-The-Review-Of-The-Sample]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: "model:claude-opus-5-6 (round 1: two reviewers; round 2: one)"
review_date: "2026-12-28"
review_verdict: "approved"
review_round: 2
related: ["[[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]]", "[[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]", "[[TASK-0028-A-Tap-Answers-At-Once]]", "[[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]]", "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]", "[[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]]", "[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]", "[[TST-0005-Shadows-And-The-Light-On-Device]]"]
---

# The sample shows part of your own drawing at actual size, and a drag moves it

## Goal
The Sample row stops showing a made-up scene. It shows a piece of the area the user lassoed, at actual size (one page pixel is one page pixel), with the user's own lines in black and the tone the current settings would draw there. The user can drag on the sample to move that piece over the area, and a double tap puts it back in the middle.

The made-up scenes stay only as a stand-in: while the area or line is still being read, and when no area or line was found. Since 2026-12-23 that holds for Shape tone only: Edwin chose that Edge tone opens with empty boxes ([[TASK-0095-Edge-Tone-Opens-Without-The-Made-Up-Example]]).

> [!quote] As asked (Edwin, 2026-12-20)
> Replace the made up example but I am not sure if a crop is going to work but let's try. Any chance the person could move/pan/scroll the crop to an area of interest?

> [!quote] What he meant (Edwin, 2026-12-22, after trying 1.0.8)
> The intention was to have a square (or close to a square) sample and an image of the full sample to guide what is visible in the view port and allow navigation, like was suggested previously (these can be shown at the top?

The strip of the first builds did not do that. [[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]] makes the sample a square and puts the picture of the whole area beside it. [[TASK-0078-Kotlin-Draws-The-Tone-In-Both-Pictures]] lets Kotlin draw the tone in both, so they stay fast.

On 2026-12-20 Edwin was answering the main session's proposal of the turn before: show the real area at actual size, cropped to the sample box; for Shape tone centred on the area, for Edge tone round the middle of the line's band; marks cut from the marks the screen already works out for the count and Fill; the made-up scenes kept as the stand-in. The main session's answer to his question about moving the crop is the "Moving the piece shown" section below.

## Scope
In scope:
- **Which piece of the drawing the sample shows** ([[TASK-0068-The-Sample-Window-And-The-Cut-In-Plan]]). The sample box was first as wide as the other rows' buttons and 140 page pixels high. Since [[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]] and [[TASK-0084-The-Two-Preview-Boxes-Are-A-Little-Smaller]] it is a square of 532 page pixels, 45 mm (`SAMPLE_SIDE_PX`). Call the part of the page it shows the *window* (a box-sized rectangle on the page). For Shape tone the window starts centred on the area. When the area is smaller than the box, the whole area shows, centred in the box. For Edge tone the window starts centred halfway along the lassoed line, so the line and the tone beside it both show.
- **What the sample draws in the window** ([[TASK-0068-The-Sample-Window-And-The-Cut-In-Plan]]). The tone's marks and the background's marks are cut from the marks the screen works out for the count and Fill (the `marks` piece), with no new tone maths. The user's lassoed strokes are drawn in black at their own width, cut to the window. The small sun still marks the side the light comes from.
- **The pages that show the sample work out the whole fill** ([[TASK-0069-The-Screen-Draws-The-Real-Sample-And-A-Drag-Moves-It]]). Today only the main screen works out the area or band and its marks; the Tone, Shading and Shadow pages work out only the made-up sample. To show the real tone after a tap on those pages, they must work out the area or band and the marks too, once the selection has been read. A side effect: those pages' footer then shows the fill's count and time after each change, in place of saying it will be worked out on the main screen.
- **Moving the piece shown** ([[TASK-0069-The-Screen-Draws-The-Real-Sample-And-A-Drag-Moves-It]]), as set out below.
- **The texts that describe the sample** ([[TASK-0070-README-And-Tablet-Checks-Describe-The-Real-Sample]]): the README's sample paragraphs, and the lines of the tablet checks that describe the ball, the rectangle and the bent line.
- **The tablet check** [[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]], walked in the next build's tablet sitting.

Out of scope:
- **An overview to place the window.** A small picture of the whole area with the window's frame on it, where a tap would place the window. It was noted here as an option for later. Edwin asked for it on 2026-12-22, so it is now in scope: [[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]].
- **Zoom.** The sample is always at actual size.
- **Faster band finding for Edge tone.** The band still takes about 2 seconds on a long line ([[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]], [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]); the sample shows the previous tone until the new one is ready.
- **Any change to the tone maths** in `src/tone.ts`, and any new package.
- A build. The main session builds; this change rides in the next build after it lands.

## Moving the piece shown
- The user drags on the sample box to move the window over the area. The picture follows the finger, as a map does: a drag to the right shows what lies to the left.
- The sample is drawn again when the finger lifts. While the finger moves it is drawn again at most four times a second, and only if the tablet check shows that is cheap enough on e-ink. It is never drawn again for every move event.
- The window stays inside the area's bounds: the user cannot drag it off the drawing. On a side where the area is narrower than the box, the window stays centred on that side and does not move.
- The window keeps its place while settings change, moved back inside the area's bounds if a change made the area smaller.
- The window goes back to its starting place when a new area is found: a new lasso, which is a new opening of the screen.
- A double tap on the sample puts the window back at its starting place.
- A drag on the sample does not scroll the page's list of rows.

## Acceptance
- The sample is a square, and a square picture of the whole area stands beside it, both at the top of the main screen and of the Tone, Shading and Shadow pages. They stay there while the rows scroll.
- A frame on the picture of the whole area marks the piece the sample shows. A tap on that picture puts the frame there, and a drag moves the frame with the finger. The sample follows.
- Both show the tone for the settings on the screen, and with "Loose pen" on an area a third of the page wide they do so within about 2 seconds of a tap.
- With a lassoed outline, the Sample row on the main screen and on the Tone and Shading pages shows the user's own outline in black and the tone inside it, at actual size. No ball or rectangle shows.
- With a lassoed line in Edge tone, the Sample row on the main screen and on the Tone and Shadow pages shows the user's line in black with the tone beside it, at actual size. No ball or bent line shows.
- On opening, the sample shows the middle of the area (Shape tone) or the middle of the line (Edge tone). An area smaller than the box shows whole, centred.
- After a tap on any setting on the Tone, Shading or Shadow page, the sample shows the tone for the new setting once it is worked out. Until then it shows the previous tone, never an empty box.
- A drag on the sample moves the piece shown. The sample is drawn again when the finger lifts. The window never leaves the area's bounds, and the page's rows do not scroll during the drag.
- After a drag, changing a setting keeps the same piece of the drawing in the sample.
- A double tap on the sample brings back the starting piece.
- Closing the screen and lassoing something else starts the sample at the new area's middle.
- While the area is still being read, and when none was found, Shape tone's sample shows the made-up ball and rectangle. Edge tone's boxes are empty then ([[TASK-0095-Edge-Tone-Opens-Without-The-Made-Up-Example]]).
- The Sample row's text says the sample is part of the user's area (or line) at actual size, and that it can be dragged. It is no longer than `ROW_DESCRIPTION_MAX` (85 characters).
- No code, comment, README line or screen text names another plugin, and none says "shape tool".
- `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Verification
The tablet check is [[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]]. Edwin walked steps 2 to 10, 12 to 20 and 24 on 2026-12-24 with build 1.0.27, and all held as far as walked. On 2026-12-28, with build 1.0.29, the tone on the page looked the same as in the two boxes (step 23).

- **Time:** a tap was shown after 557 to 1,486 ms on the large rectangle, with crossed lines at Size Fine and Medium. With the preset "Loose pen", which the Acceptance names, build 1.0.11 took 1,377 ms at Size Medium and 1,627 ms at Size Fine ([[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]]).
- **Not walked:** step 1, what the boxes show while the area is still being read.

The code that runs without a tablet is covered by `__tests__/plan.test.ts`, `__tests__/pictures.test.ts` and `__tests__/screens.test.tsx`. The full run of 2026-12-28 is the last line of [[TST-0001-Unit-Tests]]: 22 suites and 1101 tests, 0 failed, with `npx tsc --noEmit` and `npm run lint` clean.

## Review
**Round 1, 2026-12-28, on e098e31: changes requested.** By two reviewers in a clean context (`model:claude-opus-5-6`), each with their own copy of the code. Both found the same two things. One of them showed the first by driving touches through the real screen in a test.

| Claim | Verdict | What follows |
| --- | --- | --- |
| The sample is drawn again when the finger lifts | refuted: after a drag away, a pause and a drag back to the start, the sample stays on the piece it showed during the pause | Fixed in [[TASK-0107-The-Findings-Of-The-Review-Of-The-Sample]] |
| [[TST-0001-Unit-Tests]] fails when the behaviour is broken | refuted for the touches on the two boxes and for the reset at a new opening; holds for the arithmetic of the window and for late pictures | Tests on the real screen, in the same task |
| Both boxes show the new tone within about 2 s with "Loose pen" | holds on the recorded times. They run until the sample's picture shows; the small picture has its own line in the log | |
| What shows when no area was found, and step 1 of the tablet check | read in the code only | |
| Every other criterion and scope line | holds | |

Not followed up:
- When the Kotlin pictures fail, the screen draws the sample itself, with its tone. The small picture then shows the lines and the frame without tone.
- When the light changes, the small sun moves at once, while the old tone still shows.
- After a change of Width in Edge tone the frame can move a moment before the small picture is new.
- No test on the Mac runs the Kotlin that sets the pictures' colours and layers. The tablet check does.

**Round 2, 2026-12-28, on 018889a: approved.** One reviewer in a clean context (`model:claude-opus-5-6`) found both refuted claims fixed. With the old drag code back in, two of the new tests failed. Six other breaks in the touch handling each made one test fail.

**Still open before this closes:** one drag on the large sample away and back, on build 1.0.31. On 2026-12-28 Edwin did it on the small picture, where it held ([[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]]).

## Findings
- **Impact analysis, 2026-12-20.** The project has no requirement notes, so the check read the features and tasks that describe the sample and the work after a tap. One documented rule changes; nothing else conflicts.
  - **The rule that changes:** [[TASK-0028-A-Tap-Answers-At-Once]] made the Tone, Shading and Shadow pages work out only their sample, so a tap there is answered fast (`workOnPage` in `src/plan.ts`). To cut the real tone, those pages must now work out the area or band and all its marks. On a large area, and above all for Edge tone after a change of the light, Shadow or Width (the band, about 2 s, [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]), the sample answers later than the made-up one did. The taps themselves still show at once, because the work still runs after the screen has drawn the tap. This is open question 1, with a default.
  - **Replaced, not contradicted:** [[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]] built the made-up scenes so the sample would look like what Fill draws. This feature keeps them as the stand-in only.
  - **No conflict:** [[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]] (answers kept per setting; the marks piece keeps 4) and [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]] (the area and band may come from native code; the sub-pages now ask for them too, through the same `bringUpToDateLater`). [[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]]: a tap on the sample while a drop-down list is open must still close the list ([[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]], step 4); the list's backdrop lies over the sample, so the drag gesture does not see that tap.
  - **Checks reopened:** [[TST-0002-Tone-Fill-On-Device]], [[TST-0004-Edge-Tone-On-Device]] (Expect 1 and step 12) and [[TST-0005-Shadows-And-The-Light-On-Device]] (step 7 and its Expect) describe the made-up scenes; [[TASK-0070-README-And-Tablet-Checks-Describe-The-Real-Sample]] rewrites those lines.
- **Risk scan, 2026-12-20: one trigger applies, a runtime increase.** The Tone, Shading and Shadow pages now work out the whole fill after each tap (see above). It is recorded on [[RISK-0001-A-Fill-May-Take-Too-Long]]. No other trigger applies: no new package (the drag uses React Native's own `PanResponder`), no new setting or environment variable, no new path or build output.
- **Phase:** none. The project's current work has no phase, and this feature needs nothing from a later one.
- **Line numbers checked on 2026-12-20** differ from the ones in the main session's brief: `WorkPiece` is at about line 2598 of `src/plan.ts`, `SAMPLE_WORK` about 2604, `workOnPage` about 2619, and the `'sample'` case of `workOutAny` about 2815. The task notes give the checked numbers.

## Open questions
Each has a default; none blocks the code.
1. **Should the Tone, Shading and Shadow pages work out the whole fill after each tap?** Without it the real sample cannot follow a change made on those pages. Options: (a) yes, and the footer there then shows the count and time; (b) no, and those pages keep the made-up scene, so the real sample shows only on the main screen; (c) work out marks only for the window, which needs new tone maths, because the fade depends on the whole area. **Default chosen: (a).** It is the only option that shows the real tone where most settings are changed, with no new tone maths. The cost is a slower sample on a large area, and about 2 s for Edge tone after a change of the light, Shadow or Width.
2. **Which way does a drag move the picture?** **Default chosen:** the picture follows the finger, as in a map or a photo viewer.
3. **What counts as "a new area is found"?** **Default chosen:** a new lasso, which is a new opening of the screen. Close gaps, Inner shapes, the light, Shadow and Width can reshape the area or band, but the window keeps its place for them, moved back inside the new bounds if needed. The reason: the user dragged to a place they want to watch while they change settings.
4. **Drawing during the drag.** **Default chosen:** drawn again at most every 250 ms while the finger moves, behind one constant (`SAMPLE_DRAG_REDRAW_MS`). If the tablet check shows ghosting or a slow screen, the constant goes to 0 and the sample is drawn only when the finger lifts.
5. **Where Edge tone's window starts.** "The middle of the line's band" could mean the middle of the band's bounding box, which can be empty for a curved line. **Default chosen:** halfway along the longest lassoed line, by its length.
6. **An area in several pieces.** The middle of the bounds can fall in an empty gap between them. **Default chosen:** start the window there only if it shows some of the area; else centre it on the area's cell nearest that middle.

7. **How big are the two squares?** **Default chosen (2026-12-22):** 600 page pixels a side, about 5 cm on the A5 X2. Some pages then scroll under them. One constant (`SAMPLE_SIDE_PX`) changes it. **Edwin, 2026-12-23, on 1.0.10:** "I think we can make the preview + overview area a little smaller, especially since the overview section is already quite good to look at." So they become 532 page pixels, 45 mm ([[TASK-0084-The-Two-Preview-Boxes-Are-A-Little-Smaller]]).

## Links
- Tasks: [[TASK-0068-The-Sample-Window-And-The-Cut-In-Plan]], [[TASK-0069-The-Screen-Draws-The-Real-Sample-And-A-Drag-Moves-It]], [[TASK-0070-README-And-Tablet-Checks-Describe-The-Real-Sample]], [[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]], [[TASK-0078-Kotlin-Draws-The-Tone-In-Both-Pictures]], [[TASK-0084-The-Two-Preview-Boxes-Are-A-Little-Smaller]]
- Tablet check: [[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]]
- Plan: `plan/PLAN.md`
- Code: `src/plan.ts` (`sampleBox`, `SAMPLE_DESCRIPTION`, `SampleDrawing`, `workOnPage`, `workOutAny` case `'sample'`), `App.tsx` (`SAMPLE_BOX`, `TONE_SAMPLE`, `EDGE_SAMPLE`, `ToneSample`, `sampleShown`, `sampleRow`), `__tests__/plan.test.ts`
