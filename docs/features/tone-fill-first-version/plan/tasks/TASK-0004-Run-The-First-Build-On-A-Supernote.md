---
type: "[[task]]"
id: TASK-0004
title: "Run the first build on a Supernote"
status: backlog
phase:
owner: user:edwin
created: 2026-12-12
updated: "2026-12-12"
source: ["Edwin, 2026-12-12: \"I have another idea for a plugin, this would fill a selection with a colour or a gradient, similar to how manga used to be 'coloured'. Review and suggest.\"", "Edwin, 2026-12-12, cockpit card cd31f679e47e in supernote-perspective-guides: its own plugin in a new repo, \"Yes, probe first\", and on what to fill: \"Not sure, what do the original manga apps do, I assume they draw on a lower layer and then how do they enable this can you review this? Also I am not sure how to actually select a free hand outline ... will need to test? We should be able to use dots ... not sure how to handle gradients as you suggest, I like the lines and crossed lines as well but we probably need to be able to select the density? I think we need lots of options for this to be useful.\"", "Edwin, 2026-12-12: \"Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)\"", "Edwin, 2026-12-12: \"Make sure to create a project icon\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "M"
due: ""
depends: ["[[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]]", "[[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]"]
blocks: []
related: ["[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
tests: ["[[TST-0002-Tone-Fill-On-Device]]"]
---

# Run the first build on a Supernote

Edwin installs the first build and tries it on his own drawings. The run answers what cannot be known from the Mac.

## What the run must answer
- Does the "Tone fill" item show in the lasso menu for a freehand outline, and does the screen say an area was found? This answers Edwin's "I am not sure how to actually select a free hand outline ... will need to test?"
- How long does a fill take per mark, split into making and inserting? The figure replaces the guess of 0.15 s in `src/plan.ts`.
- Does a dot come out round and at the expected size? Do 2 px and 4 px lines come out at those widths?
- Where does the new "Tone" layer land, and can it be moved under the drawing?
- Does Replace remove the first fill and nothing else?
- Which of the sizes, densities and fades are worth keeping, and what is missing?

## Definition of Done
- [ ] Each build is made with `npm run build:plugin` and installed with `npm run install:device`; Edwin is told the new version.
- [ ] [[TST-0002-Tone-Fill-On-Device]] is run with Edwin and each step's outcome is in its Evidence.
- [ ] The measured time per mark is recorded on [[RISK-0001-A-Fill-May-Take-Too-Long]], and what the device calls did on [[RISK-0002-Device-Calls-Not-Yet-Run]].
- [ ] Anything that fails, and anything Edwin wants changed, gets its own task.

## Next Actions (handoff)
Written 2026-12-12 at the end of the session that tidied the main screen ([[TASK-0007-Tidy-The-Main-Screen]]). It replaces the handoff written after the Tone page.

**What was done.**
- Edwin installed build 0.1.1 and tried it on his Supernote. His report, 2026-12-12: "It all works extremely well, The only thing I think we need is to allow for top left, top right, bottom left and bottom right (diagonal) as options for the fading." So the screen opens for a lassoed freehand outline and the fills work. No step of [[TST-0002-Tone-Fill-On-Device]] has an outcome written down yet.
- What he wanted changed got its own task, [[TASK-0005-More-Fades-On-A-Fade-Page]], which is done: the Fade row opens a Fade page with corner, mirrored and round fades and a "Fade to" density. Commit `c14edf3`.
- He tried build 0.1.2 and said the main screen was still too big, the ✕ on the Fade page cancelled the whole fill, the Fade page had Cancel and Fill buttons, and the fade text read badly. [[TASK-0006-Tone-Page-And-Named-Values]] is done: a Tone page, a drawn sample, back arrows only on the sub-pages, and named values on the Tone and Fade rows.
- He tried build 0.1.3 and asked for the screen to be laid out again. [[TASK-0007-Tidy-The-Main-Screen]] is done: the "Found ..." line under the title bar, a Sample row, Change buttons, no Cancel, one progress bar of 20 squares, and a cost line from the measured time.
- Build 0.1.4 (versionCode 4) was made with `npm run build:plugin` and copied with `npm run install:device`. It is in `MyStyle` as `ToneFill.snplg` (md5 1892e53e42da450f22869b5bf14f3798 on both sides). Edwin was told the version. It is not installed until he picks it under Settings → Apps → Plugins → Select Plugin Package.
- 200 unit tests pass.
- One fill was timed on the Supernote, read from its log over USB on 2026-12-12: 800 marks, 55.8 s in all (making 3.2 s, drawing 49.7 s). It is written up on [[RISK-0001-A-Fill-May-Take-Too-Long]] under "Measured". `SECONDS_PER_MARK` in `src/plan.ts` is no longer a guess, but it rests on one fill.

**What has not run.** Nothing of build 0.1.4 has run on the Supernote. The screen has no automated test. Unknown until Edwin tries it: whether the named values fit on one line under the button, whether the screen stays quick with the wider sample (97 boxes at the start, about 1,035 with fine dots, 2,294 at the most), whether the clock that moves the progress bar runs while the device draws (if not, the bar stands at 20 % during drawing), and whether the device font shows all eight arrows of the Direction pad (← ↑ → ↓ ↖ ↗ ↘ ↙).

**Do next.**
1. Edwin installs 0.1.4 and tries step 19 and step 3 of [[TST-0002-Tone-Fill-On-Device]] first: the layout, the Change buttons, the progress bar during a fill, and whether the estimate matches the real time. Then steps 14 to 18: the Fade page, the arrows, and a corner, a mirrored and a round fade.
2. If the sample is slow or draws badly, make it smaller (`SAMPLE_HEIGHT_PX` in `src/plan.ts`) or drop it for the named values. If an arrow shows as an empty box, give the pad words in place of the arrows (`FADE_PAD` in `src/plan.ts`). File each as a task first.
3. More timed fills are wanted, because `SECONDS_PER_MARK` rests on one. With the Supernote on USB, `adb logcat -d -s ReactNativeJS | grep TFTIME` reads them after the fact. Add each to [[RISK-0001-A-Fill-May-Take-Too-Long]]. Write what the device calls did onto [[RISK-0002-Device-Calls-Not-Yet-Run]]; Edwin's report says reading a lassoed freehand outline works.
4. Go through steps 1 to 13 of [[TST-0002-Tone-Fill-On-Device]] with Edwin and write each outcome into its Evidence. Then tick the boxes above.
5. The README still says the plugin has not been tried on a Supernote. Correct it once the outcomes are written down.

**Edwin's decisions, in his words.**
- "Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)"
- "Make sure to create a project icon"
- "Do not reference the other plugins anywhere in the project apart from in the docs. (there is never a need to disclose did you didn't use something)"
- On the fades, 2026-12-12: "build the corners with the arrow pad, Fade to and round fade (I assume round fade uses light on the sides and dark in the middle (should probably be able to specify the other way around as well, dark on the sides light in the middle?)"
- "Can we also have mirrored fade ..."
- "We probably need multiple pages for this or a different layout of the tone fill settings page?" The fade got a page of its own; the main screen kept its ten rows until build 0.1.3 moved five of them to a Tone page.
- On the Tone page, 2026-12-12: "Suggest first"
- 2026-12-12: "I like the idea of a drawn sample, this sounds more user friendly can you implement this first for me to evaluate? Also, we probably need an apply/cancel button or something like this on the fade and tone pages but would be good to understand what is customary, maybe this is not needed?"
- 2026-12-12, after build 0.1.3: "Can you move the "found ..." to the top of the screen, remove the last fill info, Can we have a button name for the Tone and Fade button, it is now just an arrow, can we have a line above the tone option, can we have a description underneath the Tone and Fade (above the summary) ... I think the summary should move to the right under the Tone and Fade buttons, if we ensure its size to fit the current max button width. Can we remove the Cancel option (x is enough) and can we make sure we use the square dots to show the full progress of all the status messages. Can we have the sample at real size at the top right (same size as the button section for the other rows), Text and title (Sample) to the left?"
- 2026-12-12: "The estimate for the rendering is totally wrong for the sample :)"
- 2026-12-12: "Do the same for the Sample on the Tone and Shade dialogs."

**Set aside, and why.**
- A fade that follows the outline of any shape. "Round" was read as an ellipse about the middle of the area; the outline-following fade is on `ROADMAP.md` under Later.
- Conical, spiral, diamond and repeating fades. Other drawing tools have them for colour work; they have no use in tone.
- A free fade angle or a dragged fade line. A plugin is not told where the user taps on the page.
- Solid grey as one long back-and-forth line, tone in PDFs and documents, and a cheaper dot: as before, none is filed.
- Apply and Cancel buttons on the Tone and Fade pages. Settings pages on the Supernote apply each change at once; to be added if Edwin misses a way to undo a page's changes.
- Drawing the marks in several smaller calls so that the progress bar is true during drawing. It changes how the device is called and may be slower; for now a clock moves the bar.

**Not done.** Nothing is pushed and there is no GitHub repo; both wait for Edwin's word. The feature has had no independent review; that is due when it reaches done.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-12 (user:edwin)
> FEAT-0001, Fade row ("None, Left, Right, Up, Down"): what shall I build for the fade?
> → Accept — option 3: Corners, "Fade to" and round fade: All three now. The round fade (lighter toward the middle or toward the edge) is tried on the Mac first, because lines cut off along a circle may look ragged.
