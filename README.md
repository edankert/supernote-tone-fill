# <img src="assets/icon.svg" alt="" width="40" height="40"> Tone Fill for Supernote

Tone Fill is a plugin for Supernote tablets that fills an area of your drawing with tone, the way manga pages are shaded. You draw a closed outline, select it with the lasso, and tap "Tone fill". The plugin then fills the inside with lines, crossed lines, dots, a solid tone, lines that run along the walls of the area, or crossed lines built up in layers, in the shade and density you choose, on a layer of its own. A second item, "Edge tone", puts tone beside the lines you select instead: on the shaded side of a form, or as the shadow the lines cast, placed by where the light comes from. The lines need not be closed.

![Nine example fills: lines, crossed lines and dots at several densities and sizes, three of them fading to one side, and one with two inner shapes left empty](docs/images/patterns.png)

*Example fills, drawn by the plugin's own code on a computer.*

This is the first version. It has been tested on a computer but not yet on a Supernote, so times and sizes below are estimates.

## Why tone is made of lines and dots

A Supernote page has no fill and only four pen shades: black, dark grey, light grey and white. So a grey area has to be made the way printed manga makes it: from many small marks that read as grey from a distance. Each line and each dot is one item on the page, and the Supernote needs a moment for each. The screen tells you before you fill how many marks there will be and about how long it takes.

## Fill an outline

1. Draw the outline of the area: freehand, or with straight lines. It must be closed.
2. Select the outline with the lasso. The lasso menu has three items of this plugin: "Tone fill", "Repeat tone" and "Edge tone" (in the "⋯" list when the menu is full).
3. Tap "Tone fill". The screen opens and says what it found, for example "Found 1 closed area, 312 × 280 px."
4. Choose the settings (see below), then tap "Fill".
5. The screen closes and the tone is on the page. If something failed, the screen stays open and says what.

Lines inside the outline count too. A closed shape inside the outline, such as an eye in a face, can be filled or left empty ("Inner shapes"). A loose line inside, such as a fold in a sleeve, does not stop the tone, unless you choose Inner shapes Each, which makes every line a wall.

## Fill another outline with the same tone

The second lasso menu item, "Repeat tone", repeats "Tone fill" or "Edge tone", whichever you used last, on the lines you lasso now, without showing the settings. A change on a screen or a fill counts as use. After Tone fill it uses everything the Tone fill screen would open with: the tone, the fade, the layer, Old tone, Close gaps and Inner shapes. After Edge tone it uses the tone, the light, Shadow, Width, Boundary, Core, Close gaps, Old tone and the layer, and it fills open lines too. Instead of the settings, a page with only the tone and a bar of squares shows while it draws, and it closes by itself when the fill is done.

- The plugin forgets the last tone when the Supernote restarts it. Until you change a setting or fill once, Repeat tone opens the Tone fill settings screen instead, with a line that says so.
- If the outline has a gap or the fill cannot be made, the page says why and stays open. "Settings" opens the settings screen of the same item with the same lines; ✕ leaves without drawing.

## Tone beside a line: Edge tone

"Edge tone" puts tone in a band beside the lines you lasso. Where the band lies depends on where the light comes from and on the kind of shadow: Form, the shaded side of a form, or Cast, the shadow a line throws. With the boundary Soft, the tone is darkest at the line and fades to paper away from it. The lines can be open: a fold in a curtain or a single S-shaped line gets tone too.

1. Draw the lines: freehand, or with Smart Straight Line.
2. Select them with the lasso and tap "Edge tone". The screen says what it found, for example "Found 3 lines and 1 closed area, 420 × 300 px."
3. Choose the settings, then tap "Fill".

The Edge tone screen has five rows: Tone, Shadow, Close gaps, Old tone and Layer. It has no Fade row, because the band is its own fade, and no Inner shapes row, because lines inside a closed outline always count as inside it.

- **Tone.** Opens the same Tone page as Tone fill, with a seventh pattern, Strokes. The tone settings are shared: a change in Edge tone shows in Tone fill and the other way round. "Toward the light" applies to Lines, Crossed, Along and Layered, because the band always fades, unless the boundary is Hard.
- **Strokes.** Short straight strokes that start at the edge of the line's ink and run away from it, slanted a little. Each stroke ends at a length of its own, so they read as hand-drawn hatching beside the line. Density and Size set how close together the strokes are; Hand moves and turns them a little. Angle and "Toward the light" do nothing and are greyed out. Strokes is offered in Edge tone only. Picking it there does not change the pattern Tone fill opens with, and picking another pattern, or a preset that sets one, leaves Strokes. A preset stays chosen when you pick Strokes or leave it.
- **Shadow.** Shows the light, the kind of shadow and the width under a "Change" button, and Boundary and Core when they are Hard and On. A tap opens the Shadow page.
- **Close gaps.** As in Tone fill. Here it decides whether a nearly closed outline counts as closed, so it gets tone inside only.
- **Old tone.** Replace first removes old tone on the tone's layer where the new tone goes, with the same rules as Tone fill. Keep adds the new tone.
- **Layer.** As in Tone fill.

On the Shadow page:

- **Light.** A pad of eight arrows with "Front" in the middle: where the light comes from. It starts on the top left. The light is one setting for the whole plugin. Tone fill's Lit fade uses the same light, so a change on either screen shows on the other.
- **Shadow.** Form or Cast. It starts on Form. *Form* is the shaded side of a form, on the form itself. Each line gets tone on the side that faces the light, and a closed outline gets tone only inside. So a cloud lit from the top left is shaded inside along its bottom right. With Front, both sides of every line get tone. *Cast* is the shadow a line throws, away from the light. A spot gets tone when a lassoed line lies between it and the light, within the Width. An outline throws no shadow into its own inside, but a loose line inside it does. With Front nothing casts a shadow. For a fold in a curtain or a sleeve, use Cast.
- **Width.** Narrow, Medium or Wide: the tone reaches about 30, 60 or 120 pixels from the line where the line faces the light squarely. It starts on Medium.
- **Boundary.** Soft or Hard. Soft fades out. Hard is one flat tone that stops at a clean line. It starts on Soft, and it is the same setting as the Boundary of Tone fill's Lit fade.
- **Core.** Off or On, for Form only. With On the tone is half as dark near the line and darkest in a band further out, just inside the edge of the shadow. It starts on Off, and it is the same setting as the Core of Tone fill's Lit fade.

With Solid, Boundary and Core do nothing and are greyed out. The sample shows the tone below a level line along its top, with the chosen Shadow, Width, Boundary and Core, whatever the light.

When no tone lands beside the lines, the screen says why in place of the line above Fill, and Fill is off:

- Cast with the light at Front: "With the light at Front nothing casts a shadow. Turn the light to a side."
- Cast with a light that gives no shadow, such as lines that run along the light: "No shadow falls from these lines with this light. Turn the light."
- Form with no tone, such as a level line with the light from the side: "No tone lands beside these lines with this light. Turn the light, or set it to Front."

Shadow, Width and Strokes are remembered for Edge tone alone. The light, Boundary, Core and everything else are shared with Tone fill.

## The settings

The first row of the screen is a sample of the tone, drawn at the size it will have on the page. The sample changes with every setting.

Under it the main screen has six rows: Tone, Fade, Close gaps, Inner shapes, Old tone and Layer. The Tone and Fade rows show their settings under a "Change" button, and a tap on either opens a page of its own. On such a page every change takes effect at once, and the arrow at the top left goes back. "Fill" is on the main screen; ✕ at the top left leaves without drawing.

While a fill runs, a bar of squares shows how far it is.

On the Tone page:

- **Preset.** Plain, Clean lines, Etching or Loose pen, the first row of the Tone page. A tap on a preset sets Pattern, Hand and "Toward the light" at once; Density, Size, Shade and the fade stay as they are. *Plain* keeps the pattern and draws exact lines that end where the tone gets too light (Hand Even, Stops). *Clean lines* draws lines at one angle, a little uneven, that break into dashes and dots toward the light (Lines, Steady, Breaks up). *Etching* builds the tone from sets of crossing lines, a little uneven, so a darker tone has more directions of lines (Layered, Steady, Stops). *Loose pen* draws lines that follow the walls, loosely and in separate strokes, breaking up toward the light (Along, Loose, Breaks up). The tapped preset stays shown as chosen when you change Pattern, or any other row except Hand and "Toward the light". Changing Hand or "Toward the light" yourself clears it: no preset shows as chosen until you tap one again, even when the rows happen to equal a preset's. Tone fill and Edge tone show the same chosen preset. Breaking up toward the light needs a fade, so Clean lines and Loose pen show it only with one.
- **Pattern.** Lines, Crossed (two sets of lines at right angles), Dots, Solid, Along or Layered, in two rows of three. Dots take the longest, because every dot is one mark. Solid covers the area evenly. It is drawn as level lines 4 pixels wide that overlap, because a Supernote page has no fill. With Solid, Angle, Density and Size do nothing and are greyed out, and so is the Fade row on the main screen. For a solid tone that fades, choose Lines at 100 % with a fade.
- **Along.** Lines that run parallel to the walls of the area, so on a bent pipe they run the way the pipe goes and turn with every bend. The first line is one gap from the wall, and the next ones follow one gap further in each, until the middle; the outline itself is the line at the wall. Density and Size set the gap and the line width as they do for Lines; Angle does nothing and is greyed out. Every fade works with it: with *Lit* and the light at a side the lines run only along the walls away from the light, and thin out toward it; with the light at Front and "Fades toward" Middle they run near the walls and leave the middle empty. In the sample a rectangle is filled with rectangles one inside the other. Each line is drawn as one item on the page, so a fill of a pipe is a handful of items and should take only seconds.
- **Layered.** Crossed lines built up in sets. The lightest tone has one set of lines at the chosen angle. A darker tone adds a second set across it, then a third and a fourth on the two diagonals between those. Without a fade, Density decides how many sets there are: 10 to 30 % gives one, 40 to 60 % two, 70 and 80 % three, 90 and 100 % four. With a fade, each set ends where the tone gets lighter than its own threshold: 5 %, 40 %, 65 % and 85 %. With Hand Even every line of a set ends at that same tone, so each set has a sharp border. With Steady or Loose each line ends at a tone of its own, up to 6 % (Steady) or 10 % (Loose) either side of the threshold, so the border is ragged and neighbouring sets overlap a little, as when hatching by hand. So the tone gets lighter by losing whole directions of lines, not by spreading the lines of a set apart: within a set the lines lie the same distance apart everywhere. Size sets the line width, as for Lines. Hand and "Toward the light" work as they do for Lines: with Breaks up, each set turns into dashes and then dots where it ends. At 90 % Layered draws about 1.1 to 1.3 times as many items as Crossed, so it takes a little longer.
- **Angle.** The direction of the lines, or of the rows of dots: 0°, 45°, 90° or 135°. For Layered it is the angle of the first set. Along has no angle.
- **Density.** How much of the area is covered with ink, from 10 % to 100 %. A higher number gives a darker tone; 100 % with lines is solid.
- **Size.** Fine, Medium or Coarse. For lines it sets the line width (about 1, 2 or 4 pixels); the lines sit closer together when they are thinner, so the tone is as dark. For dots it sets how far apart they are (about 10, 16 or 24 pixels); the density then sets how big each dot is. A dot next to the outline is drawn smaller, or left out, so that it stays inside.
- **Hand.** Even, Steady or Loose. Even draws exact lines and dots, as before. Steady moves each line off its place by up to a quarter of the gap between lines, turns it by up to 2°, and lets it stop up to 6 pixels short of the wall, enough to see on the page. Loose does more of the same, and draws a long line as several straight strokes 50 to 120 pixels long, with small gaps or overlaps between them, each set a little to one side. With dots, Steady and Loose move each dot a little off its grid and vary its size a little. Along's lines move a little toward or away from the wall, and with Loose they are split into strokes too. The unevenness is the same each time you fill the same outline, and the sample shows it. No stroke leaves the outline. Loose draws more items than Even, up to about three times as many with lines and five to twelve times as many with Along, so it takes longer; the screen shows the count. A solid tone has no hand, so the row is greyed out with Solid.
- **Toward the light.** Stops or Breaks up. It decides how a line ends where a fade makes the tone too light for it. With Stops the line simply ends. With Breaks up the last part of the line turns into dashes, shorter and further apart toward the light, and then into dots. This adds many short items. Only a line that ends inside the area because of the fade is broken up: where a fade makes lines lie further apart instead, as level lines across a Straight fade toward the bottom do, nothing changes. Likewise, if the lines run the same way as the fade's edge, a whole line is dark or light, and Breaks up turns light whole lines into dashes and dots. The row is greyed out without a fade, with Dots or Solid, and with Lit and the boundary Hard, because the tone is then flat up to the boundary.
- **Shade.** Black, dark grey, light grey or white. White ink covers what is under it: what was drawn before it on the same layer, and everything on the layers below. On empty paper it shows nothing. So Solid in white blanks out an area, for example to clear a patch of tone, and white lines or dots over a dark tone cut a light pattern into it, the way manga artists scratch highlights into tone. White tone stops at the edge of the outline's ink, so the outline keeps its full width. The other shades reach just under the outline, so no paper shows between tone and outline. The sample shows white tone on a grey ground.

On the Fade page:

- **Fade.** The shapes are None, Straight, Mirrored, Round and Lit. Straight, Mirrored and Round are plain fades across the area; only Lit reads the light. *Straight* fades toward a side or a corner, picked on the Direction pad of eight arrows. *Mirrored* fades toward two opposite sides, or from both sides toward the middle line. *Round* fades from the middle of the area outward, or from its edge inward. "Fade to" sets the density where the fade ends: 0 % fades to nothing, 10 % leaves a light tone. A solid tone has no fade.
- **Lit.** *Lit* shades a form by the light, by how far a point is from the walls of the area, so the shading turns with a bent pipe. With Lit the pad row is named Light: eight arrows with "Front" in the middle. It is the same light Edge tone uses, and it starts on the top left. With an arrow, the tone fades toward the side the light comes from and is darkest at the walls that face away from it. With Front the light falls straight at the page, and the tone runs along all the walls: darkest at the walls and lighter toward the middle line ("Fades toward" Middle), so a pipe looks round, or the reverse with Edges. Picking Front sets "Fades toward" to Middle. Lit measures the width of the area where it is, so a thin part and a wide part of one outline each fade over their own width, and a part that gets narrower, such as a cone, fades over its width at every place. It suits pipes, balls and blobs, rings (use Inner shapes Skip), cones and bottles, ropes, cables, limbs and hair strands. It looks best with dots.
- **Boundary, Reach and Core.** Three rows for Lit only; they are greyed out for the other shapes. *Reach* is how much of the form lies in shadow, from the side away from the light: A third, Half, Most or All. It starts on Half; All shades the whole form, as Lit did before Reach was added. *Boundary* is Soft, where the shadow fades out, or Hard, one flat tone that stops at a clean line. *Core* On makes the tone darkest just inside the edge of the shadow and half as dark behind it. Boundary and Core are the same settings as on Edge tone's Shadow page.

On the main screen:

- **Close gaps.** Off, Small or Large. Bridges small gaps in the outline (about 8 or 20 pixels), so the tone does not leak out.
- **Inner shapes.** Fill, Skip or Each. Fill tones everything inside the outline as one area: the tone runs under the lines inside it. Skip leaves closed shapes inside it empty. Each fills every enclosed area inside the lasso as an area of its own, so you can shade a whole drawing of many areas in one fill. With Each every line of the drawing is a wall: the tone stops at it, and a loose line, such as a fold in a sleeve, is a wall too. Lit and Along then shade each area against its own walls, so a head, a body and two arms each look round on their own. Lit uses the one light for every area, so the light comes from the same side for the whole drawing. Straight, Mirrored and Round run over each area by itself: each area's fade starts and ends inside it. Each fills every level: an eye in a face and a pupil in the eye are each filled. The plugin does not decide which areas are in shadow; lasso only what you want shaded. With Each a line of tone stops at every wall, so a fill of lines over many areas draws more items than Fill: about three times as many for a square cut into nine.
- **Old tone.** Replace first removes the tone inside this outline on the tone's layer, so you can try other settings. When the outline is on another layer than the tone, every straight line and every polygon on the tone's layer inside the outline is removed. When the tone goes on the outline's own layer, only tone the plugin drew is removed, so your outline stays; tone drawn there by version 0.1.4 or earlier is not recognised and stays. Keep adds the new tone to it.
- **Layer.** The layer the tone goes on, picked on a page of its own. It starts on a layer called "Tone", made if the page has none. Move that layer below your drawing in the Layers panel, and hide it to see the drawing alone. White tone is the exception: keep its layer above the drawing it is meant to cover.

![Fifteen example fades: straight fades toward a corner, mirrored fades toward the edges and toward the middle, and round fades, in lines, crossed lines and dots](docs/images/fades.png)

*Example fades, drawn by the plugin's own code on a computer.*

![Lit fades in dots, with the light at Front and from the top left, on a bent pipe, a pipe that joins a wider part, a ball, a ring and a cone](docs/images/outline-fades.png)

*Lit with the light at Front, toward Middle (top), and Lit with the light from the top left (bottom), both with Reach All, drawn by the plugin's own code on a computer.*

![The Along pattern on a bent pipe, a pipe that joins a wider part, a ball and a ring: lines that follow the walls, without a fade and with Lit](docs/images/along-lines.png)

*The Along pattern without a fade (top) and with Lit, the light from the top left (bottom), drawn by the plugin's own code on a computer.*

![A bent pipe, a pipe that joins a wider part, a ball, a ring and a cone, each in Lines with Hand Even, Steady and Loose, in Dots and Along with Loose, and in Lines with Lit from the top left under Stops and under Breaks up](docs/images/hand-and-light.png)

*Hand and "Toward the light": Lines with Even, Steady and Loose; Dots and Along with Loose; and Lines at 135° with Lit from the top left, with Stops and with Breaks up. Drawn by the plugin's own code on a computer.*

![The Layered pattern: a square at 30, 60 and 90 % with one, two and four sets of lines; at 90 % with a Straight fade, and Lit with the light at Front on a ball and on a bent pipe; and a ball lit from the top left, with Stops, with Breaks up, and with Breaks up and Hand Loose](docs/images/layered.png)

*The Layered pattern at 45°, Medium: without a fade at 30, 60 and 90 % (top); at 90 % with a Straight fade and with Lit with the light at Front, toward Middle (middle); and lit from the top left with Stops, Breaks up, and Breaks up with Hand Loose (bottom). Lit with Reach All. Drawn by the plugin's own code on a computer.*

![A figure with a head, a body, two arms and a fold in the body and in one sleeve. Top: Inner shapes Fill, where the tone runs under the inner lines. Bottom: Inner shapes Each, where every area is shaded by itself, in dots with Lit with the light at Front toward Middle, in dots lit from the top left, and with Along](docs/images/each-area.png)

*Inner shapes Fill (top) and Each (bottom) on one figure: dots with Lit with the light at Front toward Middle, dots with Lit from the top left (both Reach All), and Along without a fade. Drawn by the plugin's own code on a computer.*

## Limits

- Notes only. Tone in PDFs and documents is not in this version.
- Edge tone's Form shadow puts no tone outside a closed outline: a closed outline gets tone only inside. An open line lassoed with it still gets tone on its own side. For a shadow outside the outline, use Cast.
- The cast shadow knows no depth. It cannot lie on the ground or bend over another object: it is the band behind each line, measured straight away from the light.
- The light is one setting for all notes. The plugin forgets it, with every other setting, when the Supernote restarts the plugin.
- Edge tone needs a line where the tone belongs. A cloud drawn with an open bottom gets no tone along the missing bottom.
- A fill of more than 3000 marks is refused; choose a coarser Size or a lower Density.
- Lit treats every edge of the area as a wall, the closed end of a pipe too, so the shading turns round that end. With the light at a side, Lit is also darker behind a hole or a bend, as a cast shadow with a straight edge, because it measures straight away from the light.
- With Inner shapes Each, the tone stops at the edge of a loose line inside an area, such as a fold, so a sliver of paper up to about 3 pixels wide can show beside it. A line has to stay untoned to keep the two sides apart. At a line between two areas the tone reaches under the line from both sides, as at the outline.
- With Inner shapes Each and Lit, a fold is a wall like any other: the side of it that faces away from the light gets the dark tone of a wall, and the other side gets the light tone.
- A whole drawing filled with Each can pass the limit of 3000 marks; the screen then refuses the fill. Choose a coarser Size or a lower Density, or fill the drawing in parts.
- Solid leaves a sharp tip of the outline unfilled where the area is narrower than about 5 pixels, because no line fits there.
- When the outline is on another layer, Replace removes every straight-line item and every polygon on the tone layer that lies inside the outline. Keep your own ruler lines and shapes off that layer.
- Where the area is narrower than two gaps, such as a sharp tip, Along draws nothing. Where a pipe is a little wider than an even number of gaps, the innermost line runs up and back close to itself along the middle. Its lines may show small kinks of about a pixel, because the distance to the wall is measured on a grid of 2-pixel cells.
- Along draws each line as one polygon, and with Hand Loose each stroke of an Along line. Whether the Supernote draws such a polygon cleanly has not been seen yet; if it refuses one, the plugin draws the same lines as short straight pieces instead.

## Install

1. Copy `ToneFill.snplg` to the `MyStyle` folder on the Supernote.
2. On the Supernote: Settings → Apps → Plugins → Select Plugin Package, and pick the file.

## Build

Needs Node 18 or newer. `npm ci` once, then:

- `npm test` runs the unit tests.
- `npm run build:plugin` raises the version and writes `build/outputs/ToneFill.snplg`.
- `npm run install:device` copies the package to a Supernote connected by USB.

## Licence

MIT. See `LICENSE`. Copyright (c) 2026 Edwin Dankert.
