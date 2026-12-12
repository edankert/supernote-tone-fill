# <img src="assets/icon.svg" alt="" width="40" height="40"> Perspective Guides for Supernote

Perspective Guides is a plugin for Supernote tablets that draws perspective guide lines on the page you are working on. You mark where the vanishing points are, select the marks with the lasso, and tap "Draw guides". The plugin then draws light grey lines that fan out from each vanishing point, plus a darker horizon line, so you can sketch a room, a street or a box with the right angles. The lines go on their own layer, so you can hide or delete them in one go. It works in notes and in documents, with straight guides for ordinary perspective and curved guides for a fish-eye look.

![A box drawn in two-point perspective, with grey guide lines fanning out from its two vanishing points](docs/images/two-point-box.png)

*Guides drawn from a box: the plugin found the box's two vanishing points and drew the lines that run to them.*

## Draw guides from your marks

1. Draw the vanishing points as marks on the page, made of straight lines (see "Marks the plugin understands" below).
2. Select the marks with the lasso. When the selection holds straight lines, the lasso menu has a "Draw guides" item (in the "⋯" list when the menu is full). The lasso may also catch some of your sketch lines: the plugin reads only the straight lines and ignores the rest.

   ![A box selected with the lasso, and the lasso menu's list open with the Draw guides item](docs/images/lasso-draw-guides.png)

3. Tap "Draw guides". The guides screen opens and tells you what it found, for example "Found 2 vanishing points".
4. Change a setting if you like (see "The guides screen" below), then tap "Draw".
5. While it draws, the line above the Draw button says what the plugin is doing ("Reading the strokes on Main Layer", "Drawing 47 guides") with a bar of blocks that fills up. A draw takes about 20 seconds. The first draw on a page with a template takes about 45 seconds, because the plugin reads the template first; later draws reuse it until the Supernote restarts the plugin.
6. The screen closes and the guides appear on the page. If some lines could not be drawn, the screen stays open and says so. After a draw with "Old guides" set to Keep, the screen also stays open and says that the old guides were kept.

Drawing again with the same marks replaces the plugin's old guides in that area, unless "Old guides" is set to Keep (see below). Your own lines stay where they are.

### Marks the plugin understands

Every mark is made of straight lines, because straight lines are the only shapes a Supernote draws.

- **A cross (X).** Two short lines that cross each other. The vanishing point is where they cross. Each line may be about 250 pixels long at most (the page is 1920 × 2560 pixels). When one cross is your only mark, its flatter bar sets how far the horizon tilts, to the whole degree the Supernote shows while you draw that line; an X, with both bars at about 45 degrees, keeps a level horizon. The tilt applies to straight guides and to curved guides from that one point (fish-eye): the whole fish-eye picture turns about the cross.
- **A box in perspective.** Draw a box from straight lines, with the sides that run away from you leaning together. The plugin finds the vanishing points where those sides would meet: one, two or three, depending on the box.
- **Two long lines that cross.** The vanishing point is where they cross.
- **A horizon line with lines across it.** If you select more than two loose lines, the flat line that the most others cross is the horizon, and each line that crosses it gives a vanishing point. Lines that fit no mark are left out, and the screen says how many.
- **A frame (a panel).** Draw a level rectangle from four lines joined in a loop, or use a panel from your template. The guides are drawn inside the frame only. A frame you draw yourself wins over a template box.

Do not draw your own marks with the thinnest pen width in black, dark grey or light grey. The plugin takes such a line for one of its own guides and ignores it. Use another pen or a wider width.

The plugin draws its guides in the thinnest pen width and in black, dark grey or light grey. That is how it recognises its own lines when you select a frame that already has guides in it.

![Four panels with straight guides drawn from boxes](docs/images/straight-from-boxes.png)

*Straight guides drawn from box marks. The guides run through the vanishing points that the boxes' sides point to.*

## The guides screen

The screen opens when you tap "Draw guides". At the top it says what it found. Below that is one row for each setting, with its name and one line of explanation. The bullets below explain each row in full. Some rows only appear when they apply to your marks. When the rows do not all fit on the screen, "▼ More below" shows just above the Draw button until you scroll to the end.

![The guides screen: number of lines, line colour, horizon, straight or curved lines, vertical lines, where the guides stop, and the layer, with the Draw button at the bottom](docs/images/guides-screen.png)

- **Old guides.** Shown in notes, as the first row. Replace removes the plugin's old guides in the same area on the layer first. Keep adds the new guides to them, to combine guides from several sets of marks in one panel. A later draw with Replace removes all of them at once, because the plugin cannot tell one set of its guides from another; put a set you want to redraw alone on its own layer. Drawing the same marks twice with Keep draws every line twice. After a draw with Keep the screen stays open and says what it kept, for example "Done. Kept 57 old guides in this panel. Close this screen to see the lines." It starts on Replace, and a choice of Keep stays until the Supernote restarts the plugin. In a document (a PDF) there is no Old guides row, because nothing is removed there.
- **Number of lines.** Sets how many guide lines fan out from each vanishing point. A point on the horizon gets about one and a half times this number, closer together near the horizon. More lines make a denser grid. The upright lines use this number. Use the − and + buttons; the number goes from 4 to 96 in steps of 4, and starts at 24.
- **Line colour.** The colour of the guide lines: black, dark grey or light grey. Light grey is the easiest to draw over. A line of yours drawn with the thinnest pen in black or grey is taken for a guide, so draw your marks with another pen.
- **Horizon.** The horizon is the level line through your vanishing points. It is drawn one shade darker than the guides (black when the guides are dark grey or black). Thick also draws it wider, so it stands out.
- **Lines.** Straight: ordinary perspective, every guide is a ruler line. Curved: fish-eye perspective, guides bend like a wide-angle lens and meet at your vanishing points. With two vanishing points, or three from a box or three crosses, the curves from each point on the horizon sit closer together near the horizon, as the straight lines from those points do. The curves from the point above or below the horizon stay evenly spread.
- **Spokes.** Shown for fish-eye guides from one vanishing point. The spokes are the lines from the vanishing point; like the straight fan, there are about one and a half times "Number of lines" of them, closer together near the horizon. Straight keeps the spokes straight, as a real lens does. Bent curves them for a livelier look; no real lens bends these lines, so Bent is for effect only. It starts on Straight.
- **Bend.** Shown below Spokes while Spokes is Bent. To vertical: every bent spoke curves away from the horizon, toward the upright line through the vanishing point. To horizon: every bent spoke curves the other way, flattening toward the horizon. Either way the spokes next to the horizon and next to the upright line stay almost straight, and those halfway between bend the most. It starts on To vertical, and a choice stays until the Supernote restarts the plugin.
- **Type.** Shown for curved guides from two level vanishing points. 2-point: the curves meet at your two vanishing points, as the two sides of a box do. 4-point: the two points are read as the far left and right of the view, and two more are added above and below the middle, so arcs run through all four.
- **Vertical lines.** Shown for straight guides. Adds straight upright lines, evenly spaced, for walls and posts. When two vanishing points sit at different heights the horizon tilts, and the upright lines lean with it, at right angles to the horizon. With three vanishing points the third point has its own lines, so none are added.
- **Floor grid.** Shown for straight guides when your marks give one or two vanishing points on the horizon, with at most one more point far above or below the panel. On adds lines across the floor below the horizon. They get closer together toward the horizon, the way equal steps on a floor do, so figures standing on one line are the same size. A higher number of lines puts them closer together. The lines from the vanishing points, the horizon and the upright lines are the same with the grid on or off. The lines across stop a little below the horizon, where they would run into each other. When the horizon is below the whole panel there is no floor to draw on, so the lines go on the ceiling instead. The row also shows for curved guides from one point (fish-eye), and for the 4-point curved grid (two points on the horizon with Type: 4-point, not 2-point). There the lines across are arcs through the far left and right of the view, and they take the place of the evenly spread arcs across below the horizon. In the 4-point grid only the arcs inside the circle through the two points are replaced; the arcs beyond it stay evenly spread. It starts Off.
- **Panel edges.** Shown when you did not draw a frame. The row shows the current choice; tap it to open a list in the order of the Layers panel, top layer first, then "Template only", then "None". A layer's name (for example Main Layer): the guides stop at the edges of the panel around your marks, made of the template's boxes plus the straight lines drawn on that layer, and white pen on that layer removes an edge, so you can split or merge the template's boxes. Lines on other layers do not stop the guides. Template only: the template's own boxes. None: the guides cover the whole page. It starts on Main Layer when the page has one.
- **Layer.** Shown in notes. The layer the guides go on. It starts on a layer called "Guides", or on a new layer of that name if the page has none. Tap the row to pick another layer or to type the name of a new one. With "Old guides" on Replace, drawing again removes the plugin's old guides in the same area on that layer; your own lines always stay. Hide the layer in the Layers panel to see your drawing alone. In a document (a PDF) there is no layer row and the guides go on the current layer.
![Four panels with curved guides: two crosses on a horizon, one cross, two crosses off the horizon, and three crosses](docs/images/curved-guides.png)

*Curved guides from crosses. From the top: two crosses on a level horizon, one cross (fish-eye), two crosses that are not level, and three crosses.*

![One panel with fish-eye guides from a single cross](docs/images/fish-eye-one-cross.png)

*One cross with "Lines" set to "Curved" gives fish-eye guides: the lines bend away from the cross like a wide-angle lens.*

The Layers panel of the Supernote shows the plugin's layer. Hide it to see your drawing without the guides.

![The Supernote Layers panel listing the layers Guides, Main Layer and Background Layer](docs/images/layers-panel.png)

## The "Perspective" button in the toolbar

The toolbar has a "Perspective" button in notes and in documents. It opens a smaller screen that draws one fan of lines for one-point perspective, from a vanishing point in the middle of the page, a little above the centre. It has the same "Number of lines", "Line colour" and "Horizon" rows, and a "Draw fan" button. In a note it also has the "Old guides" row, at the top: Replace clears the plugin's "Guides" layer before the fan is drawn, and Keep adds the fan to what is already on that layer. Use it when you want a quick one-point fan and have no marks to draw.

## Install

Install Perspective Guides from InkHub, the Supernote plugin directory, once it is listed there. Until then, download `PerspectiveGuides.snplg` from the [latest release](https://github.com/edankert/supernote-perspective-guides/releases/latest) and install it like any other Supernote plugin.

## Build from source

You need Node 18 or newer, JDK 19 or newer and the Android SDK 35 (see the [Supernote environment guide](https://docs.supernote.com/en/environment.md)).

```bash
npm install
npm test                  # unit tests for the geometry and the screen logic
npm run build:plugin      # raises the version, then writes build/outputs/PerspectiveGuides.snplg
npm run install:device    # copies the package to MyStyle on a Supernote connected by USB (needs adb)
```

Every `npm run build:plugin` raises the version: `versionCode` goes up by one and the last number of `versionName` goes up by one (0.0.4 becomes 0.0.5). Build with `npm run build:plugin`, not with `./buildPlugin.sh` alone, so that every build that reaches a device has a new version.

To build an exact version name, for example for a release, set `PLUGIN_VERSION`:

```bash
PLUGIN_VERSION=1.0.0 npm run build:plugin
```

`versionName` then becomes 1.0.0 in `PluginConfig.json` and `package.json`, and `versionCode` still goes up by one. The value must look like 1.2.3 and may not be lower than the current version.

Where things are:

- `src/perspective.ts` and `src/guides.ts`: the geometry, with no device calls. Unit-tested in `__tests__/`.
- `src/marks.ts`: reads the lasso's shapes as vanishing points, frames and circles.
- `src/plan.ts`: the screen's choices, texts and rules, also unit-tested.
- `src/supernote.ts`: every call to `sn-plugin-lib`.
- `App.tsx`: the plugin screens. `index.js`: registers the two buttons.
- `PluginConfig.json`: the plugin's identity. Keep `pluginID` unchanged, or the device treats a rebuild as a different plugin.

`sn-plugin-lib` is pinned to 0.2.5. Versions 0.1.65 and earlier use digitiser (EMR) coordinates instead of page pixels, and this code assumes pixels. The plugin asks the device for file read and write permission, to read the page and the lasso selection and to add the guides; it has no internet access (see `SECURITY.md`).

## Licence

MIT. See `LICENSE`. Copyright (c) 2026 Edwin Dankert.

Perspective Guides was developed using an LLM.
