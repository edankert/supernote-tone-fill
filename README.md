# <img src="assets/icon.svg" alt="" width="40" height="40"> Tone Fill for Supernote

Tone Fill is a plugin for Supernote tablets that fills an area of your drawing with tone, the way manga pages are shaded. You draw a closed outline, select it with the lasso, and tap "Shape tone". The plugin then fills the inside with lines, crossed lines, dots, a solid tone, lines that run along the walls of the area, or crossed lines built up in layers, in the shade and density you choose, on a layer of its own. A second item, "Edge tone", puts tone beside the lines you select instead: on the shaded side of a form, or as the shadow the lines cast, placed by where the light comes from. The lines need not be closed.

![A Supernote page with sixteen fills in four rows of four: a square filled evenly, a square fading to one side, an L-shaped pipe and a bean shape shaded by their outline, in lines, crossed lines, dots, lines that follow the walls and thick lines on a grey background](docs/images/shape-tone-page.png)

*Shape tone fills on a Supernote page.*

## Why tone is made of lines and dots

A Supernote page has no fill and only four pen shades: black, dark grey, light grey and white. So a grey area has to be made the way printed manga makes it: from many small marks that read as grey from a distance. Each line and each dot is one pen stroke on the page, and the Supernote needs a moment for each. The screen tells you before you fill how many marks there will be and about how long it takes. A fill of 1,000 marks takes about 9 seconds, and about 17 seconds when it replaces old tone. The time grows with the number of marks. With "Old tone: Replace" the screen gives both times, because the plugin finds out only during the fill whether there is old tone.

## Fill an outline

1. Draw the outline of the area: freehand, or with straight lines. It must be closed.
2. Select the outline with the lasso. The lasso menu has two items of this plugin, "Shape tone" and "Edge tone", each with a picture of its own (in the "⋯" list when the menu is full).
3. Tap "Shape tone". The screen opens and says what it found, for example "Found 1 closed area, 312 × 280 px."
4. Choose the settings (see below), then tap "Fill" at the top right.
5. The screen closes after every fill, and the tone is on the page. When a fill fails, draws only a part or leaves something undone, the Supernote's own dialog says so over the note. "Close" leaves it at that. "Open again" brings the screen back with your choices, so that you can tap "Fill" again.

![The Shape tone screen: Cancel and Fill in the bar at the top, the message "Found 1 closed area, 1260 × 1810 px. 2688 lines, about 17 seconds, or 25 seconds when it replaces old tone.", two squares with the tone on a winding shape, the whole shape on the left and a part of it at actual size on the right, and the rows Tone, Shading, Close gaps, Inner shapes, Old tone and Layer](docs/images/shape-tone-screen.png)

*The Shape tone screen, with a winding shape and the pattern Along.*

The note and the tablet can each be upright or sideways: the tone has the same size and place on the page.

The Supernote's own undo takes the whole fill away, and redo brings it back. That is one tap when your outline is on the same layer as the tone. When it is on another layer it is two taps: the first only takes back the switch to your own layer, and nothing changes on the page. Your strokes from before the fill can still be undone after it. This works when the fill goes onto the page as one sticker. With "Old tone: Replace", the old tone is taken away first with a lasso, so undo takes one tap more: after the new tone is gone the shape is empty, and the next tap brings the old tone back. The lasso may also catch tone of a neighbouring fill that reaches into the area. That tone is taken away with the old tone and drawn again in the new sticker, so the tap that takes the new tone away takes it away too, and the next tap brings it back. If the page looks half empty after an undo, tap undo once more. When the lasso holds anything else, such as a stroke of yours or a line of another plugin, nothing is taken by the lasso and the fill is drawn the old way. Undo does not work either when the Supernote refuses a step of the sticker. The tone is then drawn the old way, and the Supernote's undo list is emptied. When your outline is on the layer the tone goes on and "Old tone" is on Replace, the screen says so under the title as soon as it opens. You can draw shapes on that layer and fill them, and the first fill can be undone. Filling such a shape again replaces the old tone and empties undo. To keep undo there too, put the outline on another layer than the tone.

Lines inside the outline count too. A closed shape inside the outline, such as an eye in a face, can be filled or left empty ("Inner shapes"). A loose line inside, such as a fold in a sleeve, does not stop the tone, unless you choose Inner shapes Each, which makes every line a wall.

A line you partly erased counts as what is left of it. So you can draw lines past each other at the corners and rub off the ends. If a selected line cannot be read, the screen says so.

## Fill another outline with the same tone

Lasso the next outline and tap "Shape tone" again. The screen opens with the settings you used last, so Fill draws the same tone. "Edge tone" does the same with its own settings.

## Tone beside a line: Edge tone

"Edge tone" puts tone in a band beside the lines you lasso. Where the band lies depends on where the light comes from and on the kind of shadow: Form, the shaded side of a form, or Cast, the shadow a line throws. With the boundary Soft, the tone is darkest at the line and fades to paper away from it. The lines can be open: a fold in a curtain or a single S-shaped line gets tone too.

![A Supernote page with Edge tone: two framed squares with tone beside the lines inside them and a shadow outside the frame, and three clouds with tone along their inner curves, in dots on a light grey background, in lines, and in crossed lines](docs/images/edge-tone-page.png)

*Edge tone on a Supernote page.*

1. Draw the lines: freehand, or with Smart Straight Line.
2. Select them with the lasso and tap "Edge tone". The screen says what it found, for example "Found 3 lines and 1 closed area, 420 × 300 px."
3. Choose the settings, then tap "Fill" at the top right.

The Edge tone screen has five rows: Tone, Shadow, Close gaps, Old tone and Layer. It has no Shading row, because the band is its own fade, and no Inner shapes row, because lines inside a closed outline always count as inside it.

- **Tone.** Opens the same Tone page as Shape tone, with a seventh pattern, Strokes. The tone settings are shared: a change in Edge tone shows in Shape tone and the other way round. "Toward the light" applies to Lines, Crossed, Along and Layered, because the band always fades, unless the boundary is Hard.
- **Strokes.** Short straight strokes that start at the edge of the line's ink and run away from it, slanted a little. Each stroke ends at a length of its own, so they read as hand-drawn hatching beside the line. Density and Size set how close together the strokes are; Hand moves and turns them a little. Angle and "Toward the light" do nothing and are greyed out. Strokes is offered in Edge tone only. Picking it there does not change the pattern Shape tone opens with, and picking another pattern, or a preset that sets one, leaves Strokes. A preset stays chosen when you pick Strokes or leave it.
- **Shadow.** Shows the light, the kind of shadow and the width under a "Change" button, and Boundary and Core when they are Hard and On. A tap opens the Shadow page.
- **Close gaps.** As in Shape tone. Here it decides whether a nearly closed outline counts as closed, so it gets tone inside only.
- **Old tone.** Replace first removes old tone on the tone's layer where the new tone goes, with the same rules as Shape tone. Keep adds the new tone.
- **Layer.** As in Shape tone.

On the Shadow page:

- **Light.** A pad of eight arrows with "Front" in the middle: where the light comes from. It starts on the top left. The light is one setting for the whole plugin. Shape tone's shading uses the same light, so a change on either screen shows on the other.
- **Shadow.** Form or Cast. It starts on Form. *Form* is the shaded side of a form, on the form itself. Each line gets tone on the side that faces the light, and a closed outline gets tone only inside. So a cloud lit from the top left is shaded inside along its bottom right. With Front, both sides of every line get tone. *Cast* is the shadow a line throws, away from the light. A spot gets tone when a lassoed line lies between it and the light, within the Width. An outline throws no shadow into its own inside, but a loose line inside it does. With Front nothing casts a shadow. For a fold in a curtain or a sleeve, use Cast.
- **Width.** Narrow, Medium or Wide: the tone reaches about 30, 60 or 120 pixels from the line where the line faces the light squarely. It starts on Medium.
- **Boundary.** Soft or Hard. Soft fades out. Hard is one flat tone that stops at a clean line. It starts on Soft, and it is the same setting as the Boundary on Shape tone's Shading page.
- **Core.** Off or On, for Form only. With On the tone is half as dark near the line and darkest in a band further out, just inside the edge of the shadow. It starts on Off, and it is the same setting as the Core on Shape tone's Shading page.

With Solid, Boundary and Core do nothing and are greyed out. Under the title and its messages are two square boxes. The right one is the sample: a piece of your own lines at actual size, in black, with the tone a fill would put beside them with the chosen light, Shadow, Width, Boundary and Core. The left one shows all your lines small, with a frame round the piece the sample shows. The sample starts halfway along the longest line you lassoed. Tap or drag in the left box to move the frame, or drag on the sample to move the piece along your drawing. Tap twice on the sample to bring it back. Until your drawing is worked out both boxes are empty. When no tone lands beside your lines, they show the lines alone, and the message under the title says why. A small sun sits on the side the light comes from: in a corner, in the middle of a side, or in the middle of the sample for Front. So turning the light turns the shading in the sample.

When no tone lands beside the lines, the screen says why under the title, and "Fill" is greyed out:

- Cast with the light at Front: "With the light at Front nothing casts a shadow. Turn the light to a side."
- Cast with a light that gives no shadow, such as lines that run along the light: "No shadow falls from these lines with this light. Turn the light."
- Form with no tone, such as a level line with the light from the side: "No tone lands beside these lines with this light. Turn the light, or set it to Front."

Shadow, Width and Strokes are remembered for Edge tone alone. The light, Boundary, Core and everything else are shared with Shape tone.

## The settings

The first row of the screen is the Sample row, with two square boxes. The right one is the sample: a piece of the area you lassoed, drawn at the size it will have on the page, with your own lines in black and the tone and its shading inside them. The left one shows your whole area small, with a frame round the piece the sample shows. The sample starts on the middle of the area; an area smaller than the sample shows whole. Tap in the left box to move the frame there, or drag in it to move the frame with your finger. You can also drag on the sample to move the piece over the area (the picture follows your finger and stops at the edge of the area), and tap twice on it to put it back in the middle. The boxes stay where they are while the settings under them scroll. The piece keeps its place while you change settings, and starts in the middle again when you lasso something else. While the area is still being read, and when none was found, the sample shows a made-up ball and a flat rectangle instead, and the left box is empty. With Flat or Form a small sun, on a round white patch, sits on the side the light comes from, or in the middle for Front. The sample changes with every setting; on a large area, and in Edge tone after a change of the light, Shadow or Width, it keeps showing the previous tone for a moment while the new one is worked out.

Under it the main screen has six rows: Tone, Shading, Close gaps, Inner shapes, Old tone and Layer. The Tone and Shading rows show their settings under a "Change" button, and a tap on either opens a page of its own. On such a page every change takes effect at once, and the arrow at the top left goes back. "Fill" is at the top right of the main screen, and "Cancel" at the top left leaves without drawing. Right under the title stand the messages: what was found, what the fill costs and what went wrong. The "?" there opens a short help page with pictures.

While a fill runs, a bar of squares shows how far it is.

The Supernote goes to sleep 20 seconds after the last touch, even while a fill runs, with the screen still showing. Nothing runs while it sleeps, so the fill waits until a touch or the pen wakes the tablet. In an early version a fill of 1,823 lines took almost 13 minutes instead of about 2½, because the tablet slept for more than half of it.

The plugin asks the tablet to stay awake during a fill by itself. It asks the tablet's vibration service to play a pattern that is silent for the length of the fill, and the service keeps the tablet awake while a pattern plays. The Supernote has no vibration motor, so nothing is felt or heard. When the fill ends, the plugin stops the pattern, and the tablet may sleep again. If the plugin's code stops in the middle of a fill, the pattern ends by itself within 10 minutes.

If that did not work, the screen says so under the bar of squares while a fill runs: "The tablet goes to sleep when it is not touched for 20 seconds, and the fill waits while it sleeps. Keep the pen near the screen, or switch off "No Load Shutdown" in the tablet's Settings, under Battery." The line shows when the plugin could not ask, or when the tablet slept all the same; after such a sleep it shows during every fill until the plugin is loaded again. The bar counts only the time the tablet was awake.

The switch "No Load Shutdown" is in the tablet's Settings, on the Battery page. Switched on, it puts the tablet to sleep after 20 seconds without a touch, and a fill waits while the tablet sleeps. Switch it off before a long fill and the tablet no longer sleeps between touches, so the fill runs through. With it off the tablet stays awake between touches in every app and uses more battery, so you may want to switch it on again after the fill.

On the Tone page:

- **Preset.** Plain, Clean lines, Etching or Loose pen, the first row of the Tone page. Picking a preset from its list sets Pattern, Hand and "Toward the light" at once; Density, Size, Shade and the shading stay as they are. *Plain* keeps the pattern and draws exact lines that end where the tone gets too light (Hand Even, Stops). *Clean lines* draws lines at one angle, a little uneven, that break into dashes and dots toward the light (Lines, Steady, Breaks up). *Etching* builds the tone from sets of crossing lines, a little uneven, so a darker tone has more directions of lines (Layered, Steady, Stops). *Loose pen* draws lines that follow the walls, loosely and in separate strokes, breaking up toward the light (Along, Loose, Breaks up). The picked preset stays shown as chosen when you change Pattern, or any other row except Hand and "Toward the light". Changing Hand or "Toward the light" yourself clears it: the box shows no preset until you pick one again, even when the rows happen to equal a preset's. Shape tone and Edge tone show the same chosen preset. Breaking up toward the light needs a fade, so Clean lines and Loose pen show it only with Flat or Form shading.
- **Pattern.** Lines, Crossed (two sets of lines at right angles), Dots, Solid, Along or Layered, picked from a drop-down list. Dots take the longest, because every dot is one mark. Solid covers the area evenly. It is drawn as level lines 4 pixels wide that overlap, because a Supernote page has no fill. With Solid, Angle, Density and Size do nothing and are greyed out, and so is the Shading row on the main screen. For a solid tone that fades, choose Lines at 100 % with Flat or Form shading.
- **Along.** Lines that run parallel to the walls of the area, so on a bent pipe they run the way the pipe goes and turn with every bend. The first line is one gap from the wall, and the next ones follow one gap further in each, until the middle; the outline itself is the line at the wall. Density and Size set the gap and the line width as they do for Lines; Angle does nothing and is greyed out. Every shading works with it: with *Form* and the light at a side the lines run only along the walls away from the light, and thin out toward it; with Form, the light at Front and "Fades toward" Middle they run near the walls and leave the middle empty. In the sample a rectangular area shows rectangles one inside the other, and a round area circles. Each line is drawn as one item on the page, so a fill of a pipe is a handful of items and should take only seconds.
- **Layered.** Crossed lines built up in sets. The lightest tone has one set of lines at the chosen angle. A darker tone adds a second set across it, then a third and a fourth on the two diagonals between those. Without a fade, Density decides how many sets there are: 10 to 30 % gives one, 40 to 60 % two, 70 and 80 % three, 90 and 100 % four. With a fade, each set ends where the tone gets lighter than its own threshold: 5 %, 40 %, 65 % and 85 %. With Hand Even every line of a set ends at that same tone, so each set has a sharp border. With Steady or Loose each line ends at a tone of its own, up to 6 % (Steady) or 10 % (Loose) either side of the threshold, so the border is ragged and neighbouring sets overlap a little, as when hatching by hand. So the tone gets lighter by losing whole directions of lines, not by spreading the lines of a set apart: within a set the lines lie the same distance apart everywhere. Size sets the line width, as for Lines. Hand and "Toward the light" work as they do for Lines: with Breaks up, each set turns into dashes and then dots where it ends. At 90 % Layered draws about 1.1 to 1.3 times as many items as Crossed, so it takes a little longer.
- **Angle.** The direction of the lines, or of the rows of dots: 0°, 45°, 90° or 135°. For Layered it is the angle of the first set. Along has no angle.
- **Density.** How much of the area is covered with ink, from 10 % to 100 %. A higher number gives a darker tone; 100 % with lines is solid.
- **Size.** Fine, Medium or Coarse. For lines it sets the line width (about 1, 2 or 4 pixels); the lines sit closer together when they are thinner, so the tone is as dark. For dots it sets how far apart they are (about 10, 16 or 24 pixels); the density then sets how big each dot is. A dot next to the outline is drawn smaller, or left out, so that it stays inside.
- **Hand.** Even, Steady or Loose. Even draws exact lines and dots, as before. Steady moves each line off its place by up to a quarter of the gap between lines, turns it by up to 2°, and lets it stop up to 6 pixels short of the wall, enough to see on the page. Loose does more of the same, and draws a long line as several straight strokes 50 to 120 pixels long, with small gaps or overlaps between them, each set a little to one side. With dots, Steady and Loose move each dot a little off its grid and vary its size a little. Along's lines move a little toward or away from the wall, and with Loose they are split into strokes too. The unevenness is the same each time you fill the same outline, and the sample shows it. No stroke leaves the outline. Loose draws more items than Even, up to about three times as many with lines and five to twelve times as many with Along, so it takes longer; the screen shows the count. A solid tone has no hand, so the row is greyed out with Solid.
- **Toward the light.** Stops or Breaks up. It decides how a line ends where a fade makes the tone too light for it. With Stops the line simply ends. With Breaks up the last part of the line turns into dashes, shorter and further apart toward the light, and then into dots. This adds many short items. Only a line that ends inside the area because of the fade is broken up: where a fade makes lines lie further apart instead, as level lines across Flat shading with the light at the bottom do, nothing changes. Likewise, if the lines run the same way as the fade's edge, a whole line is dark or light, and Breaks up turns light whole lines into dashes and dots. The row is greyed out with Shading None, with Dots or Solid, and with the boundary Hard, because the tone is then flat up to the boundary.
- **Shade.** Black, dark grey, light grey or white. White ink covers what is under it: what was drawn before it on the same layer, and everything on the layers below. On empty paper it shows nothing. So Solid in white blanks out an area, for example to clear a patch of tone, and white lines or dots over a dark tone cut a light pattern into it, the way manga artists scratch highlights into tone. White tone stops at the edge of the outline's ink, so the outline keeps its full width. The other shades reach just under the outline, so no paper shows between tone and outline. The sample shows white tone on a grey ground.
- **Background.** None, white, light grey, dark grey or black, under Shade, on the Tone page of both Shape tone and Edge tone, which share it. A colour other than None draws a solid tone of that colour under the marks, in the same fill: the solid comes first and the pattern over it. In Edge tone the solid covers the whole band, over its full width, where the pattern only fades out toward the light; with Strokes too. So white dots on black, or black lines on light grey, take one fill. Shading, Density, Hand and "Toward the light" change only the pattern; the background stays even. With Solid the row is greyed out. When Background and Shade are the same colour, the row says the marks will not show. The line under the title counts the background's marks with the others and names them, for example "412 marks, 96 of them the background". Replace removes both. A white background stops at the edge of the outline's ink; the other colours reach just under it. The Tone page now scrolls to show this row.

On the Shading page:

- **Shading.** None, Flat or Form, in one row. It starts on None, an even tone with no shading; every other row of the page is then greyed out. *Flat* treats the area as one flat surface. With the light at a side or a corner it shades straight across the area: darkest on the side away from the light and lightest on the light's side. With the light at Front it shades in rings around the middle of the area: lighter toward the middle and darker toward the edges ("Fades toward" Middle), or the reverse with Edges. *Form* lets the shadow follow the outline, by how far a point is from the walls of the area, so the shading turns with a bent pipe. With the light at a side, the tone is darkest at the walls that face away from the light. With the light at Front the tone runs along all the walls: darkest at the walls and lighter toward the middle line ("Fades toward" Middle), so a pipe looks round, or the reverse with Edges. Form measures the width of the area where it is, so a thin part and a wide part of one outline each shade over their own width. It suits pipes, balls and blobs, rings (use Inner shapes Skip), cones and bottles, ropes, cables, limbs and hair strands, and it looks best with dots. Flat suits walls, floors, boxes and other flat sides. A solid tone has no shading.
- **Light.** Eight arrows with "Front" in the middle: where the light comes from. It applies to Flat and Form alike. It is the same light Edge tone uses, and it starts on the top left.
- **Fades toward.** Edges or Middle. It applies only with the light at Front. Picking Front sets it to Middle.
- **Fade to.** The density where the shading ends: 0 % fades to nothing, 10 % leaves a light tone.
- **Boundary, Reach and Core.** These apply to Flat and Form alike. *Reach* is how much of the area lies in shadow, from the side away from the light: A third, Half, Most or All. With the light at Front it is measured from the edges for Middle, and from the middle for Edges. Reach starts on Half, so a fresh Flat fill shades only the half of the area away from the light, and the other half gets the "Fade to" tone. Set Reach to All to shade the whole area. *Boundary* is Soft, where the shadow fades out, or Hard, one flat tone that stops at a clean line. *Core* On makes the tone darkest just inside the edge of the shadow and half as dark behind it. Boundary and Core are the same settings as on Edge tone's Shadow page.
- **Background covers.** Whole shape or Shade only, the last row of Shape tone's Shading page, under Core; it starts on Whole shape. With Shade only the background's colour is drawn only where the Shading page puts any shade, and it ends in a hard edge where the shade ends; the lit part keeps the paper. The edge follows Shading, the light, "Fades toward", "Fade to" and Reach, worked out for each of the background's lines. Density, Size, Hand, Angle and "Toward the light" do not move it. With "Fade to" above 0 the shade reaches everywhere, so the background covers the whole shape. The row is greyed out with Shading None, like the other rows of the page. It is also greyed out when no background is drawn, and then it reads "Needs a Background colour. Choose one on the Tone page." When Shade only will be drawn, the main screen's Shading row ends with "Background covers: Shade only". Edge tone has no such row: its background already covers only the band.

On the main screen:

- **Close gaps.** Off, Small or Large. Bridges small gaps in the outline (about 8 or 20 pixels), so the tone does not leak out.
- **Inner shapes.** Fill, Skip or Each. Fill tones everything inside the outline as one area: the tone runs under the lines inside it. Skip leaves closed shapes inside it empty. Each fills every enclosed area inside the lasso as an area of its own, so you can shade a whole drawing of many areas in one fill. With Each every line of the drawing is a wall: the tone stops at it, and a loose line, such as a fold in a sleeve, is a wall too. Form and Along then shade each area against its own walls, so a head, a body and two arms each look round on their own. Flat and Form use the one light for every area, so the light comes from the same side for the whole drawing. Flat runs over each area by itself: each area's shading starts and ends inside it. Each fills every level: an eye in a face and a pupil in the eye are each filled. The plugin does not decide which areas are in shadow; lasso only what you want shaded. With Each a line of tone stops at every wall, so a fill of lines over many areas draws more items than Fill: about three times as many for a square cut into nine.
- **Old tone.** Replace first removes the tone inside this outline on the tone's layer, so you can try other settings. When the outline is on another layer than the tone, every straight line and every polygon on the tone's layer inside the outline is removed, and every pen stroke the plugin drew there. When the tone goes on the outline's own layer, only tone the plugin drew is removed, so your outline stays. Your handwriting stays on every layer; tone drawn there by version 0.1.4 or earlier is not recognised and stays. Keep adds the new tone to it.
- **Layer.** The layer the tone goes on, picked on a page of its own. It starts on a layer called "Tone", made if the page has none. Move that layer below your drawing in the Layers panel, and hide it to see the drawing alone. White tone is the exception: keep its layer above the drawing it is meant to cover.

![Fifteen example fades: straight fades toward a corner, mirrored fades toward the edges and toward the middle, and round fades, in lines, crossed lines and dots](docs/images/fades.png)

*Example fades from an earlier version, drawn by the plugin's own code on a computer. Flat shading with Reach All draws the straight ones (the light at a corner) and the round ones (the light at Front). The mirrored fades, toward two opposite sides, are no longer offered.*

![Flat and Form side by side on a rectangle, a ball and an L-shaped pipe, with the light from the top left and at Front, each with Boundary Soft, Hard, and Soft with Core, at Reach Half, in lines and in dots](docs/images/flat-shading.png)

*Flat and Form at Reach Half, with the light from the top left and at Front: Boundary Soft, Hard, and Soft with Core, on a rectangle, a ball and an L-shaped pipe. Drawn by the plugin's own code on a computer.*

![Form shading in dots, with the light at Front and from the top left, on a bent pipe, a pipe that joins a wider part, a ball, a ring and a cone](docs/images/outline-fades.png)

*Form with the light at Front, toward Middle (top), and Form with the light from the top left (bottom), both with Reach All, drawn by the plugin's own code on a computer.*

![The Along pattern on a bent pipe, a pipe that joins a wider part, a ball and a ring: lines that follow the walls, without shading and with Form](docs/images/along-lines.png)

*The Along pattern without shading (top) and with Form, the light from the top left (bottom), drawn by the plugin's own code on a computer.*

![A bent pipe, a pipe that joins a wider part, a ball, a ring and a cone, each in Lines with Hand Even, Steady and Loose, in Dots and Along with Loose, and in Lines with Form lit from the top left under Stops and under Breaks up](docs/images/hand-and-light.png)

*Hand and "Toward the light": Lines with Even, Steady and Loose; Dots and Along with Loose; and Lines at 135° with Form lit from the top left, with Stops and with Breaks up. Drawn by the plugin's own code on a computer.*

![The Layered pattern: a square at 30, 60 and 90 % with one, two and four sets of lines; at 90 % with a straight fade, and Form with the light at Front on a ball and on a bent pipe; and a ball lit from the top left, with Stops, with Breaks up, and with Breaks up and Hand Loose](docs/images/layered.png)

*The Layered pattern at 45°, Medium: without a fade at 30, 60 and 90 % (top); at 90 % with a straight fade (Flat shading, Reach All) and with Form with the light at Front, toward Middle (middle); and Form lit from the top left with Stops, Breaks up, and Breaks up with Hand Loose (bottom). Form with Reach All. Drawn by the plugin's own code on a computer.*

![A figure with a head, a body, two arms and a fold in the body and in one sleeve. Top: Inner shapes Fill, where the tone runs under the inner lines. Bottom: Inner shapes Each, where every area is shaded by itself, in dots with Form with the light at Front toward Middle, in dots with Form lit from the top left, and with Along](docs/images/each-area.png)

*Inner shapes Fill (top) and Each (bottom) on one figure: dots with Form with the light at Front toward Middle, dots with Form lit from the top left (both Reach All), and Along without shading. Drawn by the plugin's own code on a computer.*

## Limits

- Notes only. Tone in PDFs and documents is not in this version.
- Edge tone's Form shadow puts no tone outside a closed outline: a closed outline gets tone only inside. An open line lassoed with it still gets tone on its own side. For a shadow outside the outline, use Cast.
- The cast shadow knows no depth. It cannot lie on the ground or bend over another object: it is the band behind each line, measured straight away from the light.
- The light is one setting for all notes. The plugin forgets it, with every other setting, when the Supernote restarts the plugin.
- Edge tone needs a line where the tone belongs. A cloud drawn with an open bottom gets no tone along the missing bottom.
- A fill of more than 3000 marks is refused; choose a coarser Size or a lower Density.
- Form treats every edge of the area as a wall, the closed end of a pipe too, so the shading turns round that end. With the light at a side, Form is also darker behind a hole or a bend, as a cast shadow with a straight edge, because it measures straight away from the light.
- With Inner shapes Each, the tone stops at the edge of a loose line inside an area, such as a fold, so a sliver of paper up to about 3 pixels wide can show beside it. A line has to stay untoned to keep the two sides apart. At a line between two areas the tone reaches under the line from both sides, as at the outline.
- Flat measures across the whole area, not along it. So on a bent pipe Flat does not follow the pipe: with a side light one arm can lie wholly on the lit side and get no tone, and with Front the rings are centred on the middle of the pipe's bounding box. Use Form for a bent area.
- With Inner shapes Each and Form, a fold is a wall like any other: the side of it that faces away from the light gets the dark tone of a wall, and the other side gets the light tone.
- A whole drawing filled with Each can pass the limit of 3000 marks; the screen then refuses the fill. Choose a coarser Size or a lower Density, or fill the drawing in parts.
- Solid leaves a sharp tip of the outline unfilled where the area is narrower than about 5 pixels, because no line fits there.
- When the outline is on another layer, Replace removes every straight-line item and every polygon on the tone layer that lies inside the outline. Keep your own ruler lines and shapes off that layer. Handwriting on it stays, because Replace takes a pen stroke only when the plugin drew it.
- The Supernote's lasso takes a mark of tone only when the whole mark lies inside it. To select tone by hand, draw the lasso around all of it.
- When you rub out part of a mark with the eraser, Replace may leave the rest of that mark on the page. Undo the erasing first, or rub the rest out too.
- Where the area is narrower than two gaps, such as a sharp tip, Along draws nothing. Where a pipe is a little wider than an even number of gaps, the innermost line runs up and back close to itself along the middle. Its lines may show small kinks of about a pixel, because the distance to the wall is measured on a grid of 2-pixel cells.
- Along draws each line as one pen stroke, and with Hand Loose each stroke of an Along line. If the Supernote refuses pen strokes, the plugin draws the same lines as polygons, and if it refuses those, as short straight pieces.
- Edge tone on a line that spans most of the page takes about 2 to 4 seconds to show its tone, when the screen opens and after a choice that moves the tone, such as the light or Width. The screen answers taps meanwhile.

## Install

Get Tone Fill from InkHub on the Supernote, or download `ToneFill.snplg` from the [releases page on GitHub](https://github.com/edankert/supernote-tone-fill/releases) and install it as any Supernote plugin package.

## Build

Needs Node 18 or newer. `npm ci` once, then:

- `npm test` runs the unit tests.
- `npm run build:plugin` raises the version and writes `build/outputs/ToneFill.snplg`.
- `npm run install:device` copies the package to a Supernote connected by USB.

## Licence

MIT. See `LICENSE`. Copyright (c) 2026 Edwin Dankert.

Developed using an LLM.
