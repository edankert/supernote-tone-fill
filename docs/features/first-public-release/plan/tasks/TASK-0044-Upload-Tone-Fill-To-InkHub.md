---
type: "[[task]]"
id: TASK-0044
title: "Prepare the InkHub listing for Edwin to upload Tone Fill"
status: backlog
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
- [ ] A title picture, `docs/images/inkhub-title-picture.png`, about 1100 px square, is the listing's first picture (Edwin, 2026-12-15: "Also add a cover page like done for the perspective guides"). Like Perspective Guides' title picture: "Tone Fill" in large type, one line under it, a crop of tone on the tablet, and the main features as a short list of bold lead words with a few words each. The features named match the README.
- [ ] The description text is written and given to Edwin: what the plugin does, how to start (lasso an outline, tap "Shape tone"; lasso lines, tap "Edge tone"), the main settings in a few lines, the GitHub link, then the line "Developed using an LLM." and the licence line. It has no first person, no "you", calls the Supernote feature "Smart Straight Line", or just "straight lines", as CLAUDE.md requires, and names no other plugin. It is kept in this note so a later edit of the listing can reuse it.
- [ ] Up to six pictures, chosen as Edwin answered [[FEAT-0007-First-Public-Release]] open question 5, are cropped to a size the form shows well and copied to the tablet under `Document/ToneFill-InkHub`, numbered in the order they should appear. Each is listed in this note with where it came from.
- [ ] The form values are given to Edwin: title "Tone Fill", category Plugins, subcategory as Edwin chose (Drawing recommended), License MIT, Package `ToneFill.snplg` from `MyStyle` (the 1.0.0 build from [[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]), Open Source ticked with the GitHub link.
- [ ] The icon InkHub adds to the listing is the one `PluginConfig.json` `iconPath` names, `assets/icon@3x.png` (144 × 144 PNG, checked 2026-12-15). Nothing to change.
- [ ] Edwin has tapped Upload, or this note records why not. Typing into the form over adb happens only when Edwin asks for it; tapping Upload is always Edwin's.

## Steps
- [ ] Draft the description; check it against Edwin's rules above.
- [ ] Prepare and copy the pictures.
- [ ] Hand Edwin the form values; type them in only on his request.

## Notes
- Perspective Guides' upload (its TASK-0036, 2026-12-10): the form has Plugins with subcategories Writing, Drawing, Reading, Utility, Game and Other, then License and Package. After the upload the form reopens as "Edit Item", where the description can still be corrected.
- Title picture: `docs/images/inkhub-title-picture.png` is made by `scripts/make-title-picture.py` (Python with Pillow, Helvetica). Since 2026-12-15 its crop is three of Edwin's clouds with Edge tone, cut from a tablet screenshot and set side by side (dots on a light grey background, lines, crossed lines). `docs/images/edge-tone-page.png` is the same screenshot: two framed squares and the three clouds. Rerun with another crop: `python3 scripts/make-title-picture.py path/to/crop.png [--box x0,y0,x1,y1]`. The first box is ticked when Edwin accepts the picture.
- `docs/images/shape-tone-screen.png` (2026-12-15): the Shape tone screen from the tablet, Lines 45° at 30 %, scaled to 1100 px wide.
- `docs/images/shape-tone-page.png` (2026-12-15): Edwin's page of sixteen Shape tone fills, cropped from a tablet screenshot to 1100 px wide; it is now the README's first picture, and `edge-tone-page.png` sits in the README's Edge tone section. Retaken after Edwin removed a stray mark under the second square of the first row.
- A Reddit post or a pull request to a plugin list is not part of this task; each is offered to Edwin after the listing appears, and only on his go.
