---
type: "[[task]]"
id: TASK-0007
title: "Tidy the main screen: Sample row, Change buttons, one progress bar, no Cancel"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, after trying build 0.1.3: \"Can you move the \\\"found ...\\\" to the top of the screen, remove the last fill info, Can we have a button name for the Tone and Fade button, it is now just an arrow, can we have a line above the tone option, can we have a description underneath the Tone and Fade (above the summary) ... I think the summary should move to the right under the Tone and Fade buttons, if we ensure its size to fit the current max button width. Can we remove the Cancel option (x is enough) and can we make sure we use the square dots to show the full progress of all the status messages. Can we have the sample at real size at the top right (same size as the button section for the other rows), Text and title (Sample) to the left?\"","Edwin, 2026-12-12, while it was being built: \"The estimate for the rendering is totally wrong for the sample :)\"","Edwin, 2026-12-12, while it was being built: \"Do the same for the Sample on the Tone and Shade dialogs.\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "S"
due: ""
depends: ["[[TASK-0006-Tone-Page-And-Named-Values]]"]
blocks: []
related: ["[[TASK-0004-Run-The-First-Build-On-A-Supernote]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Tidy the main screen: Sample row, Change buttons, one progress bar, no Cancel

The main screen is laid out again after Edwin tried build 0.1.3. The sample becomes a row like the others, the Tone and Fade rows get a named button with their settings under it, Cancel and the "Last fill" line go, and one bar of squares shows how far the whole fill is.

Edwin asked for nine things, in his words in `source`, and added two while it was being built: the estimate that stood beside the sample was wrong, and the Tone and Fade pages get the same Sample row. Each is covered below.

Files: `App.tsx`, `src/plan.ts`, `__tests__/plan.test.ts`, `README.md`. The tone maths and the device calls do not change.

## The main screen, top to bottom
1. **Title bar** with ✕, as before.
2. **The "Found ..." line**, directly under the title bar. It no longer scrolls with the rows. The other sentences that can stand there (only straight lines were read, the note has no layers) stay with it.
3. **The Sample row.** It looks like every other row: the name "Sample" and one line of text at the left, and the sample at the right, as wide as the buttons of the other rows. The text is "The tone at its real size, as the fill will draw it." The sample is still drawn at real size. It is 416 layout units wide inside its frame, which is 780 page pixels on Edwin's Supernote, and 140 page pixels high.
4. **A line** under the Sample row, so there is a line above the Tone row.
5. **The Tone row and the Fade row.** At the left the name and one line of text. At the right a button with the word "Change" and "›", as wide as the buttons of the other rows. Under the button stand the named values, in smaller type so that they fit the button's width; if they do not fit on one line they go on to a second. A tap anywhere on the row opens the page.
   - Tone text: "The pattern of the tone, with its angle, density, size and shade."
   - Fade text: "An even tone, or one that gets lighter to a side, to two sides, or all round."
6. **Close gaps, Inner shapes, Old tone, Layer**, as before.
7. **The cost line and the Fill button.** Fill runs across the full width. There is no Cancel button; ✕ leaves without drawing.

The "Last fill: 45 lines in 6.8 s." line is gone, and with it the code that remembered the last fill. The times still go to the device log with the prefix `TFTIME`.

## The Tone and Fade pages
- The Sample row stands under the title bar, as on the main screen (Edwin: "Do the same for the Sample on the Tone and Shade dialogs."; I read "Shade" as the Fade page, because there is no Shade page).
- The cost line moves from beside the sample to under the rows, where the main screen has it above Fill. This is also where Edwin's answer on card e0c55ddc8e42 put it ("what should the Tone and Fade pages show under their rows? → The cost line only").
- On these pages the line starts with "This fill:", for example "This fill: 45 lines, about 6 seconds", because no Fill button stands under it.

## The estimate
Edwin: "The estimate for the rendering is totally wrong for the sample :)". I see two things he can mean, and both are changed.

1. In build 0.1.3 the cost line stood beside the sample, so it read as the cost of the sample. It is the cost of the fill. It now stands under the rows and says "This fill:".
2. The seconds were a guess of 0.15 s a mark, and the guess was about twice too high. The Supernote's log holds one timed fill (2026-12-12, 17:38): 800 marks took 55.8 s in all, of which 3.2 s to make the marks, 49.7 s to draw them, and 2.9 s for saving, removing 798 old marks and reloading. The old guess said 120 s for it. The cost line now takes 3 s plus 0.066 s a mark, which gives 56 s for that fill. This is one measurement; more fills will show whether the time grows evenly with the marks. The figure is recorded on [[RISK-0001-A-Fill-May-Take-Too-Long]].

## One progress bar for the whole fill
While a fill runs, the screen shows the step in words ("Saving the note", "Removing the old tone", "Making 45 marks", "Drawing 45 marks") and beside it one bar of 20 squares. Until now the bar showed only during some steps, and started again with each.

The bar now shows from the first step to the last and only moves forward. Each step has its share of the bar:

| Step | Share of the bar |
| --- | --- |
| Saving the note | 0 to 5 % |
| Removing the old tone | 5 to 10 % |
| Making the marks | 10 to 20 % |
| Drawing the marks | 20 to 100 % |

Drawing has most of the bar because it takes most of the time: 49.7 of the 55.8 seconds in the timed fill.

A step that reports how far it is fills its share bit by bit; making the marks does. A step that does not stands at the start of its share. A step that is skipped (nothing to remove) is jumped over. `fillProgress` in `src/plan.ts` works this out.

Drawing is one call to the device, and the device says nothing until all marks are in. So during that step a clock moves the bar: it goes by 0.062 s a mark, the measured figure, and stops one square short of the end until the device answers (`drawShareAfter`). The bar is therefore an estimate during drawing. Drawing the marks in several smaller calls would give a true bar, but it changes how the device is called and may be slower; it is not done here.

## Definition of Done
- [x] The "Found ..." line stands under the title bar; the "Last fill" line and its code are gone. (the line sits first under the title bar in `App.tsx`; the "Last fill" line and its code are removed)
- [x] The sample is a row: "Sample" and its text at the left, the sample at the right at the width of the buttons, at real size. (`App.tsx`, Sample row at the buttons column width (780 x 140 page pixels); not yet seen on the Supernote)
- [x] The Tone and Fade rows have a text, a "Change ›" button and the named values under the button; there is a line above the Tone row. (`App.tsx`; the named values fitting on one line is not yet seen on the Supernote)
- [x] There is no Cancel button; Fill runs across the full width. (`App.tsx`; Fill spans the full width)
- [x] One bar of squares shows the whole fill, by `fillProgress` and `drawShareAfter`, with tests. (`fillProgress` and `drawShareAfter` in `src/plan.ts`, covered by `__tests__/plan.test.ts` (58 tests))
- [x] The cost line takes the measured time (3 s and 0.066 s a mark), stands under the rows of the Tone and Fade pages, and the figure is on [[RISK-0001-A-Fill-May-Take-Too-Long]]. (3 s and 0.066 s a mark in `src/plan.ts`; "This fill:" under the rows; figure on RISK-0001 under "Measured")
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. (2026-12-12: `npm test` 4 suites, 200 tests, 0 failed; `tsc` exit 0; `eslint` exit 0, no warnings)
- [x] The README, the screen part of [[FEAT-0001-Tone-Fill-First-Version]] and step 19 of [[TST-0002-Tone-Fill-On-Device]] say what the screen now shows. (README, FEAT-0001 "The screen" and TST-0002 step 19 updated in the working tree)
- [x] A build made with `npm run build:plugin` and copied with `npm run install:device`; Edwin is told the version. (0.1.4 (versionCode 4) built and copied to /sdcard/MyStyle/ToneFill.snplg, md5 1892e53e42da450f22869b5bf14f3798 on both sides; Edwin is told in the report)

## Acceptance checks reopened
- [[TST-0002-Tone-Fill-On-Device]], steps 3 and 19: the progress bar during a fill, and the layout of the main screen.

## Notes
- A mirrored fade's direction is now the two arrows alone, "↗ ↙". Build 0.1.3 added "Both ways", which made the values too wide for the button's width.
- My readings of Edwin's words, to confirm on the device. "A button name" is the word "Change" on both buttons. "The square dots" are the ■ and □ of the progress bar. "Same size as the button section" is the width of the buttons column, 420 layout units; the sample's height is my choice.
- The Layer row keeps its look: the layer's name and "›". Edwin named the Tone and Fade buttons only.
- The wider sample holds about 1.4 times as many boxes as the one in build 0.1.3: 97 with the settings the screen starts on, about 1,035 with fine dots, and 2,294 at the most. Whether the screen stays quick is for the device run; `SAMPLE_HEIGHT_PX` in `src/plan.ts` makes it lower.
- Whether the clock that moves the bar runs while the device draws is not known until a fill on the device. If it does not, the bar stands at 20 % during drawing.
- The screen has no automated test. The layout can only be judged on the Supernote.
- Risk scan, 2026-12-12: no new dependency, setting outside the screen, path or permission. None applies.

## Outcome
Build 0.1.4 (versionCode 4) holds the tidied main screen: the "Found ..." line under the title bar, a Sample row, Change buttons with named values on the Tone and Fade rows, no Cancel button, one progress bar of 20 squares, and a cost line that uses the time measured on the device. The Tone and Fade pages show the same Sample row and a "This fill:" cost line. 200 unit tests pass.

Not verified: nothing of 0.1.4 has run on the Supernote, and the screen has no automated test. Unknown until Edwin tries it: whether the named values fit on one line under the button, whether the screen stays quick with the wider sample, and whether the clock that moves the bar runs while the device draws. The time per mark rests on one timed fill.
