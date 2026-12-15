---
type: "[[task]]"
id: TASK-0044
title: "Prepare the InkHub listing for Edwin to upload Tone Fill"
status: doing
phase:
owner: user:edwin
created: 2026-12-15
updated: 2026-12-15
source: ["Edwin, 2026-12-15: \"let's create a 1.0.0 release and publish it on inkhub, please check the perspectiveguide plugin on how to release these plugins.\""]
parent: "[[FEAT-0007-First-Public-Release]]"
effort: "S"
due: ""
depends: ["[[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]"]
blocks: []
related: ["[[REL-0001-v1.0.0]]"]
tests: ["[[TST-0006-Install-Published-Release-On-Device]]"]
---

# Prepare the InkHub listing for Edwin to upload Tone Fill

InkHub is the Supernote's own plugin directory, and the main way owners will find Tone Fill. The upload is done on the tablet under Edwin's account: InkHub → Upload Item. This task prepares what the form needs; Edwin uploads.

## Definition of Done
- [x] A title picture, `docs/images/inkhub-title-picture.png`, about 1100 px square, is the listing's first picture (Edwin, 2026-12-15: "Also add a cover page like done for the perspective guides"). Like Perspective Guides' title picture: "Tone Fill" in large type, one line under it, a crop of tone on the tablet, and the main features as a short list of bold lead words with a few words each. The features named match the README.
- [x] The description text is written and given to Edwin: what the plugin does, how to start (lasso an outline, tap "Shape tone"; lasso lines, tap "Edge tone"), the main settings in a few lines, the GitHub link, then the line "Developed using an LLM." and the licence line. It has no first person, no "you", calls the Supernote feature "Smart Straight Line", or just "straight lines", as CLAUDE.md requires, and names no other plugin. It is kept in this note so a later edit of the listing can reuse it.
- [x] Up to six pictures, chosen as Edwin answered [[FEAT-0007-First-Public-Release]] open question 5, are cropped to a size the form shows well and copied to the tablet under `Document/ToneFill-InkHub`, numbered in the order they should appear. Each is listed in this note with where it came from.
- [x] The form values are given to Edwin: title "Tone Fill", category Plugins, subcategory as Edwin chose (Drawing recommended), License MIT, Package `ToneFill.snplg` from `MyStyle` (the 1.0.0 build from [[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]), Open Source ticked with the GitHub link.
- [x] The icon InkHub adds to the listing is the one `PluginConfig.json` `iconPath` names, `assets/icon@3x.png` (144 × 144 PNG, checked 2026-12-15). Nothing to change.
- [x] Edwin has tapped Upload, or this note records why not. Typing into the form over adb happens only when Edwin asks for it; tapping Upload is always Edwin's.

## Steps
- [x] Draft the description; check it against Edwin's rules above.
- [x] Prepare and copy the pictures.
- [x] Hand Edwin the form values; type them in only on his request.

## Notes
- 2026-12-15, Edwin: "I have done the upload to inkhub". My Hub on the tablet shows Tone Fill under Published → Under Review, with the title picture as its cover; Edwin used it as the cover, which ticks the first box. The listing becomes public after Supernote's review; check it then.
- 2026-12-15, the form filled over adb on Edwin's request ("The upload page is on the screen, feel free to fill in the information"): Title "Tone Fill", the description below, Category Plugins, Subcategory Drawing, License "MIT License". Edwin picked the package and ticked Open Source; on his request ("Can you add the github link to the last field?") the link field holds `https://github.com/edankert/supernote-tone-fill`. The pictures and Upload are left to Edwin. The package in `MyStyle` is the 1.0.0 build (md5 `2030abf883b56a2b376bab6102a541b7`, the same as `build/outputs/ToneFill.snplg`). The GitHub link in the description works only once [[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]] has published the repo.
- Edwin asked while it was typed: "Is it just manga style tone? I thought it was a little more than that?" The first sentence was rewritten to name all three uses: even tone as in manga, shading from a chosen light, and shadow beside lines.
- Pictures on the tablet in `Document/ToneFill-InkHub`, in order: `1-inkhub-title-picture.png`, `2-shape-tone-page.png`, `3-edge-tone-page.png`, `4-shape-tone-screen.png`, `5-flat-shading.png`, `6-each-area.png`. Each is the file of the same name under `docs/images/`.
- The description as typed into the form:

```text
Tone Fill shades drawings with lines, crossed lines and dots: an even tone as in manga, shading from a chosen light that makes a shape look round, and shadow beside lines. The marks are drawn as real strokes on a layer of their own.

Shape tone: lasso a closed outline and tap Shape tone to fill it.
Edge tone: lasso lines and tap Edge tone to put tone beside them, as the shaded side of a form or a cast shadow.

Features:
- Patterns: lines, crossed lines, dots, solid, lines along the walls of the area, and crossed lines built up in layers; with angle, density, size and pen shade.
- Shading: Flat or Form, fading away from a light on the chosen side.
- Background colour under the marks, over the whole shape or only under the shaded part.
- Inner shapes: filled with the rest, left empty, or each shaded as a form of its own.
- Old tone: replaced inside the outline, or kept with the new tone added.
- A sample at real size, and the number of marks and the time, before the fill.

Limits: a fill is at most 3000 marks and can take a few minutes. Edge tone on a line that spans most of the page takes about half a minute before Fill can be tapped.

Source code and documentation: https://github.com/edankert/supernote-tone-fill

Developed using an LLM.
License: MIT
```
- Perspective Guides' upload (its TASK-0036, 2026-12-10): the form has Plugins with subcategories Writing, Drawing, Reading, Utility, Game and Other, then License and Package. After the upload the form reopens as "Edit Item", where the description can still be corrected.
- Title picture: `docs/images/inkhub-title-picture.png` is made by `scripts/make-title-picture.py` (Python with Pillow, Helvetica). Since 2026-12-15 its crop is three of Edwin's clouds with Edge tone, cut from a tablet screenshot and set side by side (dots on a light grey background, lines, crossed lines). `docs/images/edge-tone-page.png` is the same screenshot: two framed squares and the three clouds. Rerun with another crop: `python3 scripts/make-title-picture.py path/to/crop.png [--box x0,y0,x1,y1]`. The first box is ticked when Edwin accepts the picture.
- `docs/images/shape-tone-screen.png` (2026-12-15): the Shape tone screen from the tablet, Lines 45° at 30 %, scaled to 1100 px wide.
- `docs/images/shape-tone-page.png` (2026-12-15): Edwin's page of sixteen Shape tone fills, cropped from a tablet screenshot to 1100 px wide; it is now the README's first picture, and `edge-tone-page.png` sits in the README's Edge tone section. Retaken after Edwin removed a stray mark under the second square of the first row.
- A Reddit post or a pull request to a plugin list is not part of this task; each is offered to Edwin after the listing appears, and only on his go.
