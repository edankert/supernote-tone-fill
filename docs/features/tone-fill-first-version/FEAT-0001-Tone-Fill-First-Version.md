---
type: "[[feature]]"
id: FEAT-0001
title: "Tone Fill, first version: fill a lassoed outline with lines, crossed lines or dots"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: "2026-12-17"
source: ["Edwin, 2026-12-12: \"I have another idea for a plugin, this would fill a selection with a colour or a gradient, similar to how manga used to be 'coloured'. Review and suggest.\"", "Edwin, 2026-12-12, cockpit card cd31f679e47e in supernote-perspective-guides: its own plugin in a new repo, \"Yes, probe first\", and on what to fill: \"Not sure, what do the original manga apps do, I assume they draw on a lower layer and then how do they enable this can you review this? Also I am not sure how to actually select a free hand outline ... will need to test? We should be able to use dots ... not sure how to handle gradients as you suggest, I like the lines and crossed lines as well but we probably need to be able to select the density? I think we need lots of options for this to be useful.\"", "Edwin, 2026-12-12: \"Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)\"", "Edwin, 2026-12-12: \"Make sure to create a project icon\"", "Edwin, 2026-12-12, after a fill with build 0.1.4: \"I noticed when filling on the main layer that the selected lines are replaced with the tone\"", "Edwin, 2026-12-12: \"add a solid fill and a white shade (how does this manifest itself?) Also add a menu option which uses the last picked tone and does not bring up the dialog if this is possible? If that is what is meant by one tap? How useful would it be to enable this in pdfs? (I assume selecting the layer where the selected shape is will simply update the current layer?)\""]
goal: "On a Supernote, the user lassos a closed outline they drew, taps \"Shape tone\", picks a pattern and a density, and the inside of the outline is filled with tone on a layer of its own."
requirements: []
tasks: ["[[TASK-0001-New-Repo-Build-Scaffold-And-Icons]]", "[[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]]", "[[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[TASK-0005-More-Fades-On-A-Fade-Page]]", "[[TASK-0006-Tone-Page-And-Named-Values]]", "[[TASK-0007-Tidy-The-Main-Screen]]", "[[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]", "[[TASK-0009-Solid-Pattern-And-White-Shade]]", "[[TASK-0010-Repeat-Tone-Menu-Item]]", "[[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]]", "[[TASK-0012-Fades-That-Follow-The-Outline]]", "[[TASK-0013-Lines-That-Run-Along-The-Walls]]", "[[TASK-0018-Round-Zones-For-The-Outline-Fade]]", "[[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]]", "[[TASK-0034-A-Background-Colour-Under-The-Marks]]", "[[TASK-0035-A-Fill-Keeps-The-Tablet-Awake]]", "[[TASK-0036-A-Background-Under-The-Band-Of-Edge-Tone]]", "[[TASK-0037-A-Background-Under-The-Shaded-Part-Only]]", "[[TASK-0038-Background-Covers-On-The-Shading-Page-And-A-List-That-Scrolls-To-Its-End]]", "[[TASK-0046-Device-Checks-Cut-To-What-Only-The-Tablet-Shows]]", "[[TASK-0049-Shape-Tone-Tests-For-Crossed-Dots-And-Fade-To]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: "round 1: two independent-reviewer sessions (claude-opus-5-5); round 2: one independent-reviewer session (claude-opus-5-5); clean context, each in its own git worktree"
review_date: "2026-12-17"
review_verdict: "approved"
review_round: "2"
related: ["[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# Tone Fill, first version: fill a lassoed outline with lines, crossed lines or dots

## Goal
On a Supernote, the user lassos a closed outline they drew and taps "Shape tone". A screen offers a pattern (lines, crossed lines, dots or solid), an angle, a density, a size, a shade and a fade. On "Fill", the inside of the outline is filled with that tone on a layer of its own, the way manga pages are shaded.

Edwin's idea, 2026-12-12: "I have another idea for a plugin, this would fill a selection with a colour or a gradient, similar to how manga used to be 'coloured'." And on the options: "We should be able to use dots ... I like the lines and crossed lines as well but we probably need to be able to select the density? I think we need lots of options for this to be useful."

## What the Supernote allows
- A Supernote page has no fill. A plugin can only add elements (stored items on a page): straight lines, lines through many points, circles, ellipses and polygons, each with a pen colour and a pen width. So tone is made of many line elements.
- There are four pen shades: black, dark grey, light grey and white.
- Each element costs time. In Perspective Guides, about 63 ms for making an element and more for inserting it; 48 lines took 4.2 s in one batch. A fill of 100 lines therefore takes roughly 10 to 15 s, and each dot is its own element ([[RISK-0001-A-Fill-May-Take-Too-Long]]).
- A plugin is not told where the user taps on the page. So the user points at an area by selecting its outline with the lasso.

## What exists already
A plugin called Palette (github.com/CharlesCheval/supernote-palette) already fills lassoed outlines with hatching in one of two directions or with solid grey. It has no dots, no fade and no crossed lines. Its README was read again on 2026-12-12: the hatching is "/" or "\\" in black or dark grey with a density from 10 to 100 %, the solid fill comes in white, light grey, dark grey and black, and fills and hatching also work in PDFs. Edwin, 2026-12-12: "do not use any of the Palette code!" Nothing of Palette was downloaded or read beyond its public README. Its licence (CC BY-NC-SA 4.0) would bind this project if code were copied. The build scaffold, the layer handling and the screen's look come from Edwin's own Perspective Guides plugin.

A second plugin, Canvas (github.com/j-raghavan/sn-canvas, MIT), has fills too: none, semi, solid, hatched and gradient, in 12 colours. They apply to the shapes of its own drawing board, which is saved into a note as a picture. It does not put tone on a note page. Only its public README was read (2026-12-12). The community's list of all plugins is a Reddit post that could not be opened from here, so other fill plugins may exist that these notes do not know of.

## Scope
- A new repo, `supernote-tone-fill`, with the build scaffold, the project notes and a plugin icon ([[TASK-0001-New-Repo-Build-Scaffold-And-Icons]]).
- The tone maths: the inside of an outline, and the marks for each pattern ([[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]]).
- The "Tone fill" lasso button (named "Shape tone" since [[TASK-0032-Tone-Fill-Renamed-Shape-Tone]]), its screen, and drawing the marks on a layer ([[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]).
- A run on Edwin's Supernote that answers what cannot be known from the Mac ([[TASK-0004-Run-The-First-Build-On-A-Supernote]]).
- More fades, asked for by Edwin after the first run: toward the four corners, mirrored and round, with a density the fade ends at, on a Fade page of their own ([[TASK-0005-More-Fades-On-A-Fade-Page]]). Since [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]] that page is the Shading page, and the mirrored fade is no longer offered.
- "Old tone: Replace" removes only marks the plugin drew, which carry a tag, when the tone goes on the outline's own layer; a fill there removed the outline ([[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]). When the outline is on another layer, Replace removes every straight line and every bent line (polygon) on the tone layer inside the area, tagged or not, as before ([[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]]).
- A Solid pattern and a White shade, asked for by Edwin ([[TASK-0009-Solid-Pattern-And-White-Shade]]).
- A second lasso menu item, "Repeat tone", that filled with the last picked tone without showing the settings ([[TASK-0010-Repeat-Tone-Menu-Item]]). [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] removed it, because nothing on the menu said which screen it would repeat.

Not in this version: tone in PDFs and documents (notes only), and solid tone as one long wide line (Solid is drawn as overlapping lines instead, [[TASK-0009-Solid-Pattern-And-White-Shade]]). Two items once on this list were built after all: a fade that follows the outline (Form shading, [[TASK-0012-Fades-That-Follow-The-Outline]]) and two more patterns, Along and Layered ([[TASK-0013-Lines-That-Run-Along-The-Walls]], [[TASK-0015-Layered-Pattern]]).

## Agreed design (2026-12-12)
"Agreed" covers Edwin's choices on the card: its own plugin, the inside of a lassoed outline, lines, crossed lines and dots, a density setting, and many options. The numbers and the exact rules below are my choices, listed under "Assumptions"; Edwin tunes them on the device.

### The screen
The lasso menu gets two items of this plugin when the selection holds handwriting or straight lines, each with a picture of its own ([[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]). "Shape tone" opens the screen. The screen's layout is from [[TASK-0006-Tone-Page-And-Named-Values]] and [[TASK-0007-Tidy-The-Main-Screen]]. The second item, "Edge tone", belongs to [[FEAT-0003-Edge-Tone]]: it puts tone beside lassoed lines and shares this screen's tone settings ([[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]). A third item, "Repeat tone", is gone (below).

From top to bottom the main screen has:

1. The title bar with ✕, which leaves without drawing. There is no Cancel button.
2. One line that says what was found, for example "Found 1 closed area, 312 × 280 px."
3. The Sample row: the name "Sample" and a line of text at the left, and at the right a sample, as wide as the buttons of the other rows (780 page pixels on the Supernote) and 140 page pixels high. It shows a piece of the lassoed area or line at actual size, with the user's own lines in black and the tone a fill would draw; a drag moves the piece and a double tap centres it ([[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]). Until the area is read, and when none is found, it shows the made-up scene of [[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]]: a ball about 100 px across and a flat rectangle, each outlined thinly in black and filled with the tone and its shading. With Flat or Form a small sun sits on the side the light comes from, or in the middle for Front ([[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]). It is cut from the marks a fill draws, in the chosen shade, and changes with every setting.
4. Six rows, as in the table below.
5. The cost line, for example "45 lines, about 6 seconds", and the Fill button across the full width.

The first build had ten rows, which did not fit the Supernote's screen: 2,560 px at 300 dpi is 1,365 layout units, and ten rows needed about 1,500.

| Row | What it shows | Starts on |
| --- | --- | --- |
| Tone | a "Change ›" button, and under it Pattern, Angle, Density, Size and Shade as named values; a tap opens the Tone page | Lines, 45°, 30 %, Medium, Black |
| Shading | a "Change ›" button, and under it the shading as named values; a tap opens the Shading page ([[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]) | Shading None |
| Close gaps | Off, Small, Large | Off |
| Inner shapes | Fill, Skip, Each ([[TASK-0017-Each-Enclosed-Area-Shaded-As-Its-Own-Form]]) | Fill |
| Old tone | Replace, Keep | Replace |
| Layer | a layer called "Tone" (made if the page has none), or another layer, or a new name; a tap opens the Layer page | Tone |

Every row has a name and one line of explanation at the left, as in Perspective Guides. A named value is a small name with its value in bold under it, for example "Density" over "30 %". The Shading row shows one named value for each row of the Shading page that applies, in the page's order: Shading alone for None. For Flat and Form it shows Shading, Light, "Fades toward" only with the light at Front, Fade to and Reach, and Boundary and Core only when they are Hard and On ([[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]). For example "Shading Flat", "Light ↖ Top left", "Fade to 0 %", "Reach Half". The light is "Front" or an arrow and the side in words.

The Tone, Shading and Layer pages have a back arrow in the title bar and no ✕. Only the ✕ of the main screen closes the plugin. These pages have no Fill, Cancel or Apply button: a change takes effect at once, as on the Supernote's own Settings pages. The Tone and Shading pages have the Sample row under the title bar, and under their rows the cost line, which there starts with "This fill:".

While a fill runs, the screen names the step and shows one bar of 20 squares for the whole fill. Saving has the first 5 % of the bar, removing the old tone the next 5 %, making the marks 10 %, and drawing them the last 80 %. The device draws all marks in one call and reports nothing meanwhile, so during drawing a clock moves the bar by the measured time per mark.

| Row on the Tone page | Choices | Starts on |
| --- | --- | --- |
| Preset | Plain, Clean lines, Etching, Loose pen ([[TASK-0016-Style-Row]], renamed from Style by [[TASK-0025-Presets-Stay-Chosen-When-The-Pattern-Changes]]). A tap sets Pattern, Hand and "Toward the light", and the tapped preset shows as chosen. It stays chosen when Pattern changes; a change of Hand or "Toward the light" by hand clears it | Plain |
| Pattern | Lines, Crossed, Dots, Solid, Along ([[TASK-0013-Lines-That-Run-Along-The-Walls]]), Layered ([[TASK-0015-Layered-Pattern]]), in two rows of three | Lines |
| Angle | 0°, 45°, 90°, 135° | 45° |
| Density | 10 % to 100 % in steps of 10, with − and + | 30 % |
| Size | Fine, Medium, Coarse | Medium |
| Hand | Even, Steady, Loose ([[TASK-0014-Hand-Row-And-Lines-That-Break-Up-Toward-The-Light]]) | Even |
| Toward the light | Stops, Breaks up ([[TASK-0014-Hand-Row-And-Lines-That-Break-Up-Toward-The-Light]]) | Stops |
| Shade | Black, Dark grey, Light grey, White | Black |
| Background | None, White, Light grey, Dark grey, Black ([[TASK-0034-A-Background-Colour-Under-The-Marks]]). A solid colour under the marks, drawn in the same fill before them. Greyed out with Solid. On Edge tone's Tone page too, under the band, Strokes included ([[TASK-0036-A-Background-Under-The-Band-Of-Edge-Tone]]) | None |

With Solid, the Angle, Density, Size and Hand rows are greyed out, because a solid tone has none of them (`toneRowApplies`). "Toward the light" is greyed out with Solid and Dots, with Shading None, and with Flat or Form when the Boundary is Hard ([[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]). The Tone row on the main screen shows Hand and "Toward the light" only when they are not at Even and Stops. On the main screen the Shading row is then greyed out too (`fadeApplies` decides it), does not open, and reads "A solid tone has no shading."; the Tone row shows only Pattern and Shade. A solid tone that fades is Lines at 100 % with Flat or Form shading ([[TASK-0009-Solid-Pattern-And-White-Shade]]).

On the Shading page, a row that does nothing for the chosen shading and light is greyed out. Under None every row but Shading is greyed. The page replaced the Fade page with [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]: its Shape list (None, Straight, Mirrored, Round, Lit) and its Direction pad are gone. Flat with a side light draws what Straight drew, Flat with Front what Round drew, and Form what Lit drew; Mirrored is no longer offered.

| Row on the Shading page | Choices | Starts on |
| --- | --- | --- |
| Shading | None, Flat, Form, in one row. Flat: the area as one flat surface, shaded straight across from the light, or in rings around the middle with the light at Front. Form: the shadow follows the outline | None |
| Light (Flat and Form) | eight arrows with Front in the middle: where the light comes from, shared with Edge tone. Picking Front sets "Fades toward" to Middle | ↖ |
| Fades toward (Flat and Form, with the light at Front) | Edges, Middle | Edges |
| Fade to (Flat and Form) | 0 % to 100 % in steps of 10, with − and + | 0 % |
| Boundary (Flat and Form) | Soft, Hard; shared with Edge tone | Soft |
| Reach (Flat and Form) | A third, Half, Most, All, in one row | Half |
| Core (Flat and Form) | Off, On; shared with Edge tone | Off |
| Background covers (Flat and Form, with a background drawn) | Whole shape, Shade only ([[TASK-0037-A-Background-Under-The-Shaded-Part-Only]]; on the Tone page as "Covers" until [[TASK-0038-Background-Covers-On-The-Shading-Page-And-A-List-That-Scrolls-To-Its-End]]). Shape tone only. Shade only draws the background only where the Shading page puts any shade, with a hard edge where the shade ends. Greyed out with Shading None, and when no background is drawn; then it reads "Needs a Background colour. Choose one on the Tone page." The main screen's Shading row names "Background covers: Shade only" when that will be drawn | Whole shape |

The choices are remembered until the Supernote restarts the plugin, so a second fill starts where the first ended.

### Repeat tone (removed)
"Repeat tone" ([[TASK-0010-Repeat-Tone-Menu-Item]]) is no longer in the plugin. [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] removed it, its page and the code only it used. It filled the lassoed lines with the settings the screen would open with, on a small page with the progress bar, and it repeated Edge tone when that was used last. Nothing on the lasso menu said which of the two it would repeat. Its button id, 101, is not used again. `index.js` unregisters that id when the code loads, in case a Supernote still holds the button from an earlier build.

### How the inside is found
The lassoed lines are drawn onto a grid of 2 px cells that covers them plus a margin. Every empty cell that can be reached from the margin without crossing a line is outside. Every other empty cell is inside. If no cell is inside, the screen says the outline has a gap and suggests "Close gaps".

- **Close gaps** widens every line by 2 cells (Small) or 5 cells (Large) on each side before the search, so a gap of about 8 px or 20 px does not leak. The tone is then grown back to the lines.
- **Inner shapes.** A closed shape inside the outline, such as an eye in a face, is one level deeper. "Fill" tones every level. "Skip" tones the odd levels only, so the eye stays empty and a pupil inside it is toned again. "Each" tones every level, each enclosed area as an area of its own, with every line of the drawing as a wall ([[TASK-0017-Each-Enclosed-Area-Shaded-As-Its-Own-Form]]).
- The tone reaches one cell under the lines, so no white gap shows between tone and outline. White tone does not: it stops at the edge of the ink, or it would make the outline thinner ([[TASK-0009-Solid-Pattern-And-White-Shade]]).
- When the lasso holds only tone the plugin drew and no outline, the screen asks for an outline. It does not fall back to reading shapes, because that would read the tone lines as walls ([[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]).
- A thin line inside the area, such as a fold in a sleeve, does not cut the tone lines into pieces: the tone on both sides meets under it.

### How the marks are made
A mark is one straight line with a width. A dot is a line one pixel long, as wide as the dot.

- **Lines.** Parallel lines at the chosen angle. Each line stops half its width short of where the area ends, because the pen's round end adds that much. The line width is 1, 2 or 4 px for Fine, Medium and Coarse. The distance between lines is the width divided by the density, so 2 px lines at 30 % sit 6.7 px apart, and at 100 % they touch and the area is solid.
- **Crossed.** Two sets of lines at right angles. Each set covers `1 − √(1 − density)` of the area, so both together cover the chosen density.
- **Dots.** A square grid of dots, turned by the angle. The centres are 10, 16 or 24 px apart for Fine, Medium and Coarse. The dot diameter is the distance times `√(4 × density / π)`, at most 1.1 times the distance. So a higher density makes bigger dots, as in printed tone. A dot must fit inside the outline: near the edge it is drawn at three quarters or half its size, or left out.
- **Fade.** Since [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]] the screen offers the fades below as Shading: Flat with a side light is the straight fade, Flat with the light at Front the round fade, and Form is Lit; the mirrored fade is no longer offered, and the maths keeps it. The density changes evenly from the chosen value at the start of the fade to the "Fade to" value at its end. A straight fade ends at the side or corner the arrow points to. A mirrored fade runs both ways along the arrow's line, and ends at both sides or on the middle line. A round fade is an ellipse about the middle of the area, and ends at the furthest point of the area or in the middle. Lit follows the walls of the area ([[TASK-0012-Fades-That-Follow-The-Outline]]). With the light at Front it goes by the distance to the nearest wall over the local half-width, the distance from the middle line there to the wall: it ends on the middle line or at the walls (the maths' Outline fade, which the screen no longer lists). With the light at a side it goes by how far a point is from the wall that faces away from the light, measured straight away from it, over twice the local half-width: it is darkest at that wall. Reach, Boundary and Core then shape the shadow ([[FEAT-0004-Shadows-And-The-Light]]). A fade is measured over the filled area itself, so it runs from start to end inside any shape. For dots, each dot gets the size that fits its place, and dots under 1.5 px are left out. For lines that run across a straight or mirrored fade, the distance between lines grows. For other lines, each line is cut off where the tone gets too light for it; lines are cut at different depths in a fixed order (1st, 5th, 3rd, 7th, ...), so the tone thins out evenly. The full rules are on [[TASK-0005-More-Fades-On-A-Fade-Page]].
- **Solid.** Horizontal lines 4 px wide and 3 px apart, so neighbours overlap by 1 px and no paper shows. When the steps leave a strip at the bottom, one more line is put with its ink ending at the bottom edge, so the last gap can be under 3 px. Angle, Density, Size and the fade do not apply. Where the area is narrower than about 5 px no line fits, so a sharp tip can stay unfilled ([[TASK-0009-Solid-Pattern-And-White-Shade]]).

### What is drawn
- The marks go on the chosen layer in one batch, in the chosen shade, with the technical pen.
- Every mark carries the tag `tone-fill` in the element's `userData` field, so the plugin can tell its own tone from the user's lines ([[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]).
- **Old tone: Replace** first removes the old tone on that layer inside the area being filled, so a second fill with other settings replaces the first. Which marks count depends on where the outline is (`replaceRule` in `src/plan.ts`, [[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]]). When every lassoed outline element is on another layer than the tone, every straight line and every bent line (polygon) on the tone layer inside the area is removed, tagged or not; that also removes tone drawn by builds up to 0.1.4, and a straight line or polygon of the user's own on the tone layer inside the area. When the tone layer holds some of the outline, or the outline's layers are not known, only tagged marks are removed: the outline stays, and untagged tone from builds up to 0.1.4 stays too. Handwriting is never removed. **Keep** adds the new marks to what is there.
- **White** ink is opaque. It covers what was drawn before it on the same layer and everything on layers below, and shows nothing on empty paper. Solid white blanks out an area; white lines or dots over a darker tone cut a light pattern into it. For white to cover the drawing, its layer must be above it ([[TASK-0009-Solid-Pattern-And-White-Shade]]).
- The screen closes after every fill. What went wrong is in the device log ([[TASK-0104-The-Screen-Always-Closes-After-Fill]]).
- Each step's time is written to the device log with the prefix `TFTIME`, so a slow fill can be traced over USB. The screen no longer says how long the last fill took ([[TASK-0007-Tidy-The-Main-Screen]]).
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
- The time for a fill is taken as 3 s plus 0.066 s a mark, from the one fill timed on the device (800 marks in 55.8 s, 2026-12-12). The first builds guessed 0.15 s a mark.
- A new layer is added above the drawing. To have the tone under the line art, the user moves the layer down in the Layers panel.
- The plugin shows in notes only.

## Acceptance
- [x] Lassoing a closed freehand outline and tapping "Shape tone" opens the screen, and it says an area was found. Evidence: unit tests 'finds one area the size of a square drawn as four strokes' and 'names the areas found and their size'; on the tablet, [[TST-0006-Install-Published-Release-On-Device]] Evidence of 2026-12-15 22:52 (Edwin did steps 5 to 7: the screen opened and the fill drew).
- [x] "Fill" with Lines, with Crossed and with Dots each fills the inside and stays inside the outline. Evidence: unit tests 'crossed: two directions, about the same ink as lines at the same density', 'caps the dot size at 1.1 times the pitch at 100 %', 'at %i degrees: coarse line ends stay half a line width inside the outer edge of the outline' and the group 'Lines, Crossed and Dots stay inside the outline (FEAT-0001, acceptance criterion 2)' ([[TASK-0049-Shape-Tone-Tests-For-Crossed-Dots-And-Fade-To]]); on the tablet Lines in [[TST-0006-Install-Published-Release-On-Device]] (2026-12-15 22:52) and Dots in [[TST-0002-Tone-Fill-On-Device]] steps 49 and 51 (Edwin: "Step 49 works correctly", "That is all correct").
- [x] A higher density gives visibly darker tone; a fade gets lighter toward the chosen side. Evidence: unit tests 'puts the lines closer together at a higher density and with thicker lines further apart', 'holds the density between 10 % and 100 %', 'moves lines across the fade further apart toward the light side', and the groups '… fading %s: the dark half holds clearly more ink, the light tenth almost none' and '… fading to the corner %s: the dark end is clearly darker, the light end almost empty'.
- [x] Flat shading with the light at a corner and Flat with the light at Front each get lighter where the Shading page says, and "Fade to" 20 % leaves a light tone at the end of the shading (the mirrored fade is no longer offered, [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]). Reworded 2026-12-17: the criterion named the straight, mirrored and round fades of the old Fade page; the screen now offers them as Flat, with a side light or with the light at Front ([[TASK-0031-The-Shading-Page]]). Evidence: unit tests 'Flat with ↖ keeps the "Fade to" tone at the far corner: some ink at 20 %, almost none at 0 % (FEAT-0001, acceptance criterion 4)' ([[TASK-0049-Shape-Tone-Tests-For-Crossed-Dots-And-Fade-To]]), 'moves 45° lines further apart toward the corner they fade to', 'makes dots smaller toward the light side', 'sizes each dot for the density between the two ends' and 'draws Flat with ↖ as the straight fade toward ↖, and Flat with Front as the round fade, with the same profile'; Flat with the light at ↖ was filled on the tablet in [[TST-0002-Tone-Fill-On-Device]] step 51 (Edwin: "That is all correct"). Flat with the light at Front was not filled on the tablet; it differs from the ↖ fill only in which marks the code makes, which the unit tests check, and it is drawn by the same insert.
- [x] An outline with a gap is reported, not filled; "Close gaps" then fills it. Evidence: unit tests 'reports a 6 px gap as open with Close gaps Off and fills it with Small' and 'reports a 16 px gap as open with Small and fills it with Large'.
- [x] A second fill of the same outline with Replace leaves only the new tone, and an outline on the same layer as the tone stays. With the tone on a layer of its own, Replace also removes tone that carries no tag. Evidence: unit tests 'removes old tone near the band with Replace, with the same slack and rule as Shape tone', "with the rule 'all' also removes untagged polygons on the tone layer inside the area" and "keeps an untagged straight line with both ends on the region's edge: the user's outline"; on the tablet Replace removed 923 old marks and the second fill replaced the first ([[TST-0002-Tone-Fill-On-Device]] steps 49 and 51). On 2026-12-17 step 20 passed on the tablet: with the outline and the tone on "Main Layer", the second fill removed exactly the 15 tagged marks of the first, and the outline stayed ([[TST-0002-Tone-Fill-On-Device]] Evidence).
- [x] Solid fills the area evenly with no paper showing; solid white over a black area blanks it and leaves the outline at full width. Evidence: unit tests 'leaves no paper between the lines: every row of the area is under the ink of a line' and 'draws white tone on dark grey, because white on white shows nothing, and every other shade on white'. On 2026-12-17 step 22 passed on the tablet: Edwin confirmed the Solid Black fill and the Solid White fill on the layer above ([[TST-0002-Tone-Fill-On-Device]] Evidence).
- [x] The tone sits on its own layer, and hiding that layer hides the tone. Evidence: the fills of [[TST-0002-Tone-Fill-On-Device]] steps 49 to 51 drew on a layer named "Tone" ("on "Tone" (new layer)" in the device log). On 2026-12-17 step 12 passed on the tablet: the tone is on "Tone" only, and hiding that layer hides all of it ([[TST-0002-Tone-Fill-On-Device]] Evidence).
- [x] The plugin has its own icon in the lasso menu and in the plugin list. Evidence: [[TST-0002-Tone-Fill-On-Device]] step 13 and [[TST-0006-Install-Published-Release-On-Device]] Evidence of 2026-12-15 22:52 (Edwin: the lasso menu shows "Shape tone" and "Edge tone", each with its own picture; the plugin page showed Tone Fill 1.0.0); unit tests 'has each picture as an SVG and as RGBA PNGs of 48, 96 and 144 px, as assets/icon.png has' and 'registers two lasso items in index.js, each with a picture of its own'.
- [x] The main screen shows its six rows and the Fill button without scrolling, and the sample shows the tone as the fill then draws it. Evidence: unit test 'Samples that show what will be drawn (TASK-0027)'; on the tablet [[TST-0002-Tone-Fill-On-Device]] steps 51 and 53 (Edwin 2026-12-15: the screens, texts and sample matched; "There is no scroll on the pages anymore"; the 22:15 screenshot shows the main screen whole).

## Verification
- `docs/images/patterns.png`: nine fills made by the code on the Mac, looked at on 2026-12-12.
- `docs/images/fades.png`: fifteen fades made by the code on the Mac (corner, mirrored and round, and two with "Fade to"), looked at on 2026-12-12.
- [[TST-0001-Unit-Tests]]: the tone maths and the screen's rules, run with `npm test`.
- [[TST-0002-Tone-Fill-On-Device]]: the checks above on Edwin's Supernote. Every hand step has now run; all passed but step 35, which failed in part on 2026-12-17: Shape tone's Close gaps and Inner shapes take 1.6 to 2.7 s to turn black. That is filed as [[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]], to be fixed in 1.0.1 ([[FEAT-0008-Tone-Fill-1-0-1]]); step 35 belongs to [[TASK-0028-A-Tap-Answers-At-Once]] under [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]].
- Full run before the independent review, 2026-12-17: `npm test`, 5 suites, 544 tests passed; `npx tsc --noEmit` clean.
- After the review fixes ([[TASK-0049-Shape-Tone-Tests-For-Crossed-Dots-And-Fade-To]]), 2026-12-17: `npm test`, 5 suites, 557 tests passed; `npx tsc --noEmit` clean.

## Review
**Independent review, round 1 (2026-12-17):** two reviewers, each an independent-reviewer session on claude-opus-5-5 with a clean context, on the same packet (a diff of 16,623 lines, accepted at that size: this feature is most of the plugin). Each worked in its own git worktree. The combined verdict is changes requested, because three statements in this note were false. No defect was found in the code.

As a check that the tests bite, reviewer A broke the tag check in `toneElementsToRemove` (6 tests failed), white tone stopping at the ink (1 failed), the half-width pull-in of line ends (9 failed) and "Fade to" in `fadeOf` (5 failed). Reviewer B broke the same tag check (6 failed), the tone layer in `replaceRule` (2 failed) and Close gaps in `findInside` (3 failed). Every break was undone.

Claims, combined: criteria 1, 3, 5, 6, 7, 8, 9 and 10 hold, their tablet parts on the recorded runs. Criterion 2 held for Lines; no cited test showed Crossed or Dots staying inside. Criterion 4 was **refuted** as written: it was ticked while its own text said it waited for a tablet run, Front has no tablet run, and no test filled Flat with "Fade to" 20 %. Two Scope statements were **refuted**: Replace's rule 'all' removes bent lines (polygons) too, not only straight lines, and "Not in this version" named a fade that follows the outline and patterns beyond four, which the version has.

Findings, all acted on the same day:
- Criteria 2 and 4 now cite tests that fail when the behaviour breaks ([[TASK-0049-Shape-Tone-Tests-For-Crossed-Dots-And-Fade-To]]): Lines, Crossed and Dots stay inside a ball and a bent shape, and Flat with ↖ keeps the "Fade to" tone at the far corner. Criterion 3 cites the tests that show darker tone at a higher density.
- Criterion 4 no longer says it waits for a tablet run; it says Front was not filled on the tablet.
- Scope and "What is drawn" say Replace's rule 'all' removes straight lines and polygons, the user's own included. The comment at `src/supernote.ts` line 559 says so too (TASK-0049).
- "Not in this version" lists only what is left out.

Not acted on, recorded only:
- Both reviewers read the verification gate as needing TST-0002 `passing`. An acceptance test rests at `active` (`tools/instructions/STATUSES.md`), so the gate is met. Its step 35, which failed in part, belongs to [[TASK-0028-A-Tap-Answers-At-Once]] under [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]] and is filed as [[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]].
- Reviewer B noted that TASK-0033 to TASK-0038 and TASK-0046 are in this note's tasks but not described in Scope; they have their own criteria in their task notes.

**Independent review, round 2 (2026-12-17):** one independent-reviewer session (claude-opus-5-5), clean context, its own worktree, on the round-two packet (round one's Review and the source diff since 662ef95). Verdict: approved. All four refuted claims are fixed. To check that the new tests bite, it moved every Crossed and Dots mark 8 px sideways in `toneMarks` (8 tests failed, the 4 Lines cases passed) and set "Fade to" to 0 in `fadeOf` (the Fade to test failed). Both breaks were undone. It also read the corrected Scope, "What is drawn" and the comment at `src/supernote.ts` line 559 against `TONE_GEOMETRIES`.

Independence: fresh context, separate sessions, separate worktrees; not independent of the author's model (claude-opus-5-5).

## Impact analysis
A new project: there are no requirements or earlier features to conflict with.

2026-12-12, for [[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]], [[TASK-0009-Solid-Pattern-And-White-Shade]] and [[TASK-0010-Repeat-Tone-Menu-Item]]: still no `REQ-*` or `ADR-*` notes, so nothing to conflict with. The three change this note's own design ("Old tone", the patterns and shades, the lasso menu), which is updated above. Solid replaces the item "solid grey as one long line" that was set aside; PDFs stay set aside.

## Risks
- [[RISK-0001-A-Fill-May-Take-Too-Long]]
- [[RISK-0002-Device-Calls-Not-Yet-Run]]

## Links
- Perspective Guides, where the idea was reviewed: `../supernote-perspective-guides`, TASK-0056 "Decision record" (cards cd31f679e47e and 918ee62f4083).
