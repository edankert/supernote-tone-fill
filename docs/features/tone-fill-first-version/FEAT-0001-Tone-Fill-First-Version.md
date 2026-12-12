---
type: "[[feature]]"
id: FEAT-0001
title: "Tone Fill, first version: fill a lassoed outline with lines, crossed lines or dots"
status: doing
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"I have another idea for a plugin, this would fill a selection with a colour or a gradient, similar to how manga used to be 'coloured'. Review and suggest.\"", "Edwin, 2026-12-12, cockpit card cd31f679e47e in supernote-perspective-guides: its own plugin in a new repo, \"Yes, probe first\", and on what to fill: \"Not sure, what do the original manga apps do, I assume they draw on a lower layer and then how do they enable this can you review this? Also I am not sure how to actually select a free hand outline ... will need to test? We should be able to use dots ... not sure how to handle gradients as you suggest, I like the lines and crossed lines as well but we probably need to be able to select the density? I think we need lots of options for this to be useful.\"", "Edwin, 2026-12-12: \"Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)\"", "Edwin, 2026-12-12: \"Make sure to create a project icon\""]
goal: "On a Supernote, the user lassos a closed outline they drew, taps \"Tone fill\", picks a pattern and a density, and the inside of the outline is filled with tone on a layer of its own."
requirements: []
tasks: ["[[TASK-0001-New-Repo-Build-Scaffold-And-Icons]]", "[[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]]", "[[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# Tone Fill, first version: fill a lassoed outline with lines, crossed lines or dots

## Goal
On a Supernote, the user lassos a closed outline they drew and taps "Tone fill". A screen offers a pattern (lines, crossed lines or dots), an angle, a density, a size, a shade and a fade. On "Fill", the inside of the outline is filled with that tone on a layer of its own, the way manga pages are shaded.

Edwin's idea, 2026-12-12: "I have another idea for a plugin, this would fill a selection with a colour or a gradient, similar to how manga used to be 'coloured'." And on the options: "We should be able to use dots ... I like the lines and crossed lines as well but we probably need to be able to select the density? I think we need lots of options for this to be useful."

## What the Supernote allows
- A Supernote page has no fill. A plugin can only add elements (stored items on a page): straight lines, lines through many points, circles, ellipses and polygons, each with a pen colour and a pen width. So tone is made of many line elements.
- There are four pen shades: black, dark grey, light grey and white.
- Each element costs time. In Perspective Guides, about 63 ms for making an element and more for inserting it; 48 lines took 4.2 s in one batch. A fill of 100 lines therefore takes roughly 10 to 15 s, and each dot is its own element ([[RISK-0001-A-Fill-May-Take-Too-Long]]).
- A plugin is not told where the user taps on the page. So the user points at an area by selecting its outline with the lasso.

## What exists already
A plugin called Palette (github.com/CharlesCheval/supernote-palette) already fills lassoed outlines with hatching in one of two directions or with solid grey. It has no dots, no fade and no crossed lines. Edwin, 2026-12-12: "do not use any of the Palette code!" Nothing of Palette was downloaded or read beyond its public README. Its licence (CC BY-NC-SA 4.0) would bind this project if code were copied. The build scaffold, the layer handling and the screen's look come from Edwin's own Perspective Guides plugin.

## Scope
- A new repo, `supernote-tone-fill`, with the build scaffold, the project notes and a plugin icon ([[TASK-0001-New-Repo-Build-Scaffold-And-Icons]]).
- The tone maths: the inside of an outline, and the marks for each pattern ([[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]]).
- The "Tone fill" lasso button, its screen, and drawing the marks on a layer ([[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]).
- A run on Edwin's Supernote that answers what cannot be known from the Mac ([[TASK-0004-Run-The-First-Build-On-A-Supernote]]).

Not in this version: tone in PDFs and documents (notes only), solid grey as one long line, a round fade, and patterns other than the three above.

## Agreed design (2026-12-12)
"Agreed" covers Edwin's choices on the card: its own plugin, the inside of a lassoed outline, lines, crossed lines and dots, a density setting, and many options. The numbers and the exact rules below are my choices, listed under "Assumptions"; Edwin tunes them on the device.

### The screen
The lasso menu gets a "Tone fill" item when the selection holds handwriting or straight lines. Tapping it opens the screen. The first line says what was found, for example "Found 1 closed area, 312 × 280 px." The line above the Fill button says what this fill costs, for example "45 lines, about 7 seconds", and it changes with the settings. Each row has a name and one line of explanation, as in Perspective Guides.

| Row | Choices | Starts on |
| --- | --- | --- |
| Pattern | Lines, Crossed, Dots | Lines |
| Angle | 0°, 45°, 90°, 135° | 45° |
| Density | 10 % to 100 % in steps of 10, with − and + | 30 % |
| Size | Fine, Medium, Coarse | Medium |
| Shade | Black, Dark grey, Light grey | Black |
| Fade | None, Left, Right, Up, Down | None |
| Close gaps | Off, Small, Large | Off |
| Inner shapes | Fill, Skip | Fill |
| Old tone | Replace, Keep | Replace |
| Layer | a layer called "Tone" (made if the page has none), or another layer, or a new name | Tone |

The choices are remembered until the Supernote restarts the plugin, so a second fill starts where the first ended.

### How the inside is found
The lassoed lines are drawn onto a grid of 2 px cells that covers them plus a margin. Every empty cell that can be reached from the margin without crossing a line is outside. Every other empty cell is inside. If no cell is inside, the screen says the outline has a gap and suggests "Close gaps".

- **Close gaps** widens every line by 2 cells (Small) or 5 cells (Large) on each side before the search, so a gap of about 8 px or 20 px does not leak. The tone is then grown back to the lines.
- **Inner shapes.** A closed shape inside the outline, such as an eye in a face, is one level deeper. "Fill" tones every level. "Skip" tones the odd levels only, so the eye stays empty and a pupil inside it is toned again.
- The tone reaches one cell under the lines, so no white gap shows between tone and outline.
- A thin line inside the area, such as a fold in a sleeve, does not cut the tone lines into pieces: the tone on both sides meets under it.

### How the marks are made
A mark is one straight line with a width. A dot is a line one pixel long, as wide as the dot.

- **Lines.** Parallel lines at the chosen angle. Each line stops half its width short of where the area ends, because the pen's round end adds that much. The line width is 1, 2 or 4 px for Fine, Medium and Coarse. The distance between lines is the width divided by the density, so 2 px lines at 30 % sit 6.7 px apart, and at 100 % they touch and the area is solid.
- **Crossed.** Two sets of lines at right angles. Each set covers `1 − √(1 − density)` of the area, so both together cover the chosen density.
- **Dots.** A square grid of dots, turned by the angle. The centres are 10, 16 or 24 px apart for Fine, Medium and Coarse. The dot diameter is the distance times `√(4 × density / π)`, at most 1.1 times the distance. So a higher density makes bigger dots, as in printed tone. A dot must fit inside the outline: near the edge it is drawn at three quarters or half its size, or left out.
- **Fade.** The density falls evenly from the chosen value at one side of the area to nothing at the side named. For dots, each dot gets the size that fits its place, and dots under 1.5 px are left out. For lines that run across the fade, the distance between lines grows. For other lines, each line is cut off where the tone gets too light for it; lines are cut at different depths in a fixed order (1st, 5th, 3rd, 7th, ...), so the tone thins out evenly.

### What is drawn
- The marks go on the chosen layer in one batch, in the chosen shade, with the technical pen.
- **Old tone: Replace** first removes the straight-line elements on that layer that lie wholly inside the area being filled. So a second fill with other settings replaces the first. **Keep** adds the new marks to what is there.
- The screen closes when the fill is done. If something failed, it stays open and says what.
- Each step's time is written to the device log with the prefix `TFTIME`, so a slow fill can be traced over USB. The next time the screen opens it also says how long the last fill took.
- A fill of more than 3000 marks is refused, with advice to raise Size or lower Density.

## Answered questions
- Where it lives: its own plugin in a new repo (Edwin, card cd31f679e47e, 2026-12-12).
- What it fills: the inside of a lassoed outline (same card), with his doubt "I am not sure how to actually select a free hand outline ... will need to test?" The device run answers it.
- "What do the original manga apps do, I assume they draw on a lower layer": yes. In Clip Studio Paint a tone is a layer of its own under the line art, holding a flat grey and a rule for showing it: the pattern, the number of dots per inch, the density and the angle. The area is picked by tapping inside it with a tool that reads the line art and can ignore small gaps. Tone Fill follows this: a tone layer, the same four settings, and "Close gaps".

## Assumptions
Mine, not Edwin's; each is a first guess to tune on the device.
- The sizes: 1, 2 and 4 px lines; dots 10, 16 and 24 px apart.
- One pixel of line width is 96 pen-width units, the figure Perspective Guides measured for the thinnest pen. Wider pens may not follow it.
- A one-pixel line with a wide pen comes out as a round dot.
- The time for a fill is guessed at 0.15 s a mark until the device run gives a real figure.
- A new layer is added above the drawing. To have the tone under the line art, the user moves the layer down in the Layers panel.
- The plugin shows in notes only.

## Acceptance
- [ ] Lassoing a closed freehand outline and tapping "Tone fill" opens the screen, and it says an area was found.
- [ ] "Fill" with Lines, with Crossed and with Dots each fills the inside and stays inside the outline.
- [ ] A higher density gives visibly darker tone; a fade gets lighter toward the chosen side.
- [ ] An outline with a gap is reported, not filled; "Close gaps" then fills it.
- [ ] A second fill of the same outline with Replace leaves only the new tone.
- [ ] The tone sits on its own layer, and hiding that layer hides the tone.
- [ ] The plugin has its own icon in the lasso menu and in the plugin list.

## Verification
- `docs/images/patterns.png`: nine fills made by the code on the Mac, looked at on 2026-12-12.
- [[TST-0001-Unit-Tests]]: the tone maths and the screen's rules, run with `npm test`.
- [[TST-0002-Tone-Fill-On-Device]]: the checks above on Edwin's Supernote.

## Impact analysis
A new project: there are no requirements or earlier features to conflict with.

## Risks
- [[RISK-0001-A-Fill-May-Take-Too-Long]]
- [[RISK-0002-Device-Calls-Not-Yet-Run]]

## Links
- Perspective Guides, where the idea was reviewed: `../supernote-perspective-guides`, TASK-0056 "Decision record" (cards cd31f679e47e and 918ee62f4083).
