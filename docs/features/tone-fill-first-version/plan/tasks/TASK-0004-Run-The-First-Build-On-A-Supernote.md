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
Written 2026-12-12 at the end of the session that created the project. Edwin continues in a new session in this repo.

**What exists.** Build 0.1.1 (versionCode 1) is in `MyStyle` on Edwin's Supernote as `ToneFill.snplg` (md5 22b232d27c642cb32df026afe7f83727, matched after the copy). It is not installed yet: Settings → Apps → Plugins → Select Plugin Package. [[TASK-0001-New-Repo-Build-Scaffold-And-Icons]], [[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]] and [[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]] are done. 121 unit tests pass. `docs/images/patterns.png` shows nine fills made by the code on the Mac.

**What has never run.** Nothing in this plugin has run on a Supernote. The first thing to learn is whether the screen opens and says "Found 1 closed area" for a lassoed freehand outline, because that rests on a device call no project of Edwin's has used ([[RISK-0002-Device-Calls-Not-Yet-Run]]).

**Do next.**
1. Edwin installs the package and tries steps 1 to 3 of [[TST-0002-Tone-Fill-On-Device]].
2. With the Supernote on USB, read the log while he fills: `adb logcat -s ReactNativeJS | grep TFTIME`. It shows how many elements the lasso gave, the first element's fields, and the milliseconds for making and inserting the marks.
3. If the screen says only straight lines and shapes were used, or finds nothing, the fix is the follow-up on [[RISK-0002-Device-Calls-Not-Yet-Run]]: read the page with `getElements` and keep the strokes inside `getLassoRect`. File it as a task first.
4. Put the measured seconds per mark into `SECONDS_PER_MARK` in `src/plan.ts` (now a guess of 0.15) and onto [[RISK-0001-A-Fill-May-Take-Too-Long]].
5. Go through the rest of [[TST-0002-Tone-Fill-On-Device]] and write each outcome into its Evidence.

**Edwin's decisions, in his words.**
- "Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)"
- "Make sure to create a project icon"
- "Do not reference the other plugins anywhere in the project apart from in the docs. (there is never a need to disclose did you didn't use something)"
- "is the affiliation sentence necessary?" It was removed from the README.
- On the options: "We should be able to use dots ... not sure how to handle gradients as you suggest, I like the lines and crossed lines as well but we probably need to be able to select the density? I think we need lots of options for this to be useful."
- "After you finish there, I will open a claude terminal in the new project and continue from there."

**Set aside, and why.**
- A probe-only build, which Edwin had approved before he asked for the initial plugin. The first build does the probe's job: it logs every step's time and what the lasso returned.
- Solid grey as one long back-and-forth line. Lines at 100 % already give a solid area, at one element a line.
- Tone in PDFs and documents. The first version shows in notes only.
- A cheaper dot. Each dot is one element; whether that is too slow is the first thing the run measures ([[RISK-0001-A-Fill-May-Take-Too-Long]]).

**Not done.** Nothing is pushed and there is no GitHub repo; both wait for Edwin's word. The feature has had no independent review; that is due when it reaches done.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-12 (user:edwin)
> FEAT-0001, Fade row ("None, Left, Right, Up, Down"): what shall I build for the fade?
> → Accept — option 3: Corners, "Fade to" and round fade: All three now. The round fade (lighter toward the middle or toward the edge) is tried on the Mac first, because lines cut off along a circle may look ragged.
