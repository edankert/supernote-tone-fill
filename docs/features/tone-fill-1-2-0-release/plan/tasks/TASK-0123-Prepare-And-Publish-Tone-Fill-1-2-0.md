---
type: "[[task]]"
id: TASK-0123
title: "Prepare and publish Tone Fill 1.2.0 on GitHub and InkHub"
status: done
phase:
owner: user:edwin
created: 2026-12-30
updated: 2027-01-01
source: ["Chat, 2026-12-30"]
parent: "[[FEAT-0020-Tone-Fill-1-2-0-Release]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[REL-0003-v1.2.0]]", "[[TASK-0111-Prepare-And-Publish-Tone-Fill-1-1-0]]", "[[RISK-0003-Private-Material-In-A-Public-Repo]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0015-Tone-Fill-1-2-0-Installs-From-The-Release-Page]]"]
---

# Prepare and publish Tone Fill 1.2.0 on GitHub and InkHub

## What
This task writes the release note, makes the build and prepares the texts and the picture. Publishing waits for the owner's word, and the InkHub upload is the owner's own.

## Definition of Done
- [x] [[REL-0003-v1.2.0]] is filled in: features, issues, what was not seen on the tablet, and the text for the release page.
- [x] The build is made with `PLUGIN_VERSION=1.2.0 npm run build:plugin`, holds no local path and no e-mail address, and is on the tablet. Its md5 is in the release note.
- [x] The owner has done the short check in the release note. Done 2026-12-30; the log and a screenshot agree.
- [x] `docs/images/shape-tone-screen.png` shows the Shape tone screen of 1.2.0. Taken over USB on 2026-12-30 at 14:24, made 1100 pixels wide, and now in the README too, as the question about publishing said.
- [x] The go to publish is recorded here. Decided 2026-12-30, in the bar: 1.2.0 goes on GitHub, and the picture of the owner's own drawing may be in it.
- [x] The tag and the GitHub release are up, and the downloaded file has the build's md5. Evidence: https://github.com/edankert/supernote-tone-fill/releases/tag/v1.2.0, 2026-12-30.
- [x] [[TST-0015-Tone-Fill-1-2-0-Installs-From-The-Release-Page]] has passed for 1.2.0, on 2026-12-30.
- [x] The owner has uploaded 1.2.0 to InkHub, or this note says why not. Done 2026-12-30: the package and the fourth picture were both replaced.
- [x] The text on the GitHub release page is reworded for users, as decided on 2026-12-30. The owner sees the text before it goes up. The owner saw it and approved it; it went up on 2027-01-01 and was read back the same.

## The InkHub description
InkHub still says "Undo takes a whole fill away, except as said under Limits." The line below is the corrected one. Decided by the owner on 2027-01-01: it goes up with the next version.

```text
Tone Fill shades drawings with lines, crossed lines and dots: an even tone as in manga, shading from a chosen light that makes a shape look round, and shadow beside lines. The marks are drawn as real pen strokes on a layer of their own.

Shape tone: lasso a closed outline and tap Shape tone to fill it.
Edge tone: lasso lines and tap Edge tone to put tone beside them, as the shaded side of a form or a cast shadow.

Features:
- Patterns: lines, crossed lines, dots, solid, lines along the walls of the area, and crossed lines built up in layers; with angle, density, size and pen shade.
- Shading: Flat or Form, darkest away from a light on the chosen side and fading toward it.
- Background colour under the marks, over the whole shape or only under the shaded part.
- Inner shapes: filled with the rest, left empty, or each shaded as a form of its own.
- Old tone: replaced inside the outline, or kept with the new tone added.
- A sample on the drawing itself at actual size, and the number of marks and the time, before the fill.
- Undo normally takes a whole fill away.
- A help page behind the "?".

New in 1.2.0: works in landscape notes, and follows the tablet's orientation when you turn it.

Limits: a fill is at most 3000 marks. A fill of 1,000 marks takes about 9 seconds. Replacing tone cannot be undone when the outline, or handwriting inside the shape, is on the tone's layer.

Source code and documentation: https://github.com/edankert/supernote-tone-fill

Developed using an LLM.
Tested on a Supernote Manta.
License: MIT
```

Required since 2026-12-30: a line that says the plugin was tested on a Manta. It is the same line as in the InkHub text of Drawing Guides 2.1.0.

Decided 2026-12-30: the line "New in 1.2.0" is rewritten for users. It names landscape notes and how the tablet is held, in line with the text of Drawing Guides. The sentence about a failed fill is left out for the same reason.

## The InkHub pictures
The files are under `docs/images/`, in the order of [[TASK-0111-Prepare-And-Publish-Tone-Fill-1-1-0]]. Only the fourth changes: `shape-tone-screen.png`, the Shape tone screen of 1.2.0.

## Handoff
2027-01-01. 1.2.0 is public on GitHub and InkHub, and its GitHub page has the text for users. Round 2 of the review approved [[FEAT-0020-Tone-Fill-1-2-0-Release]], and nothing is left to do here.

- **How the description got into InkHub:** typed over adb on request on 2026-12-30, and read back letter for letter the same. The owner replaced the package and the fourth picture and uploaded it.
- **Decided 2026-12-30:** the release is prepared as 1.2.0, a number the agent proposed. It goes on GitHub, and the picture of the owner's own drawing may be in it.
- **Decided by the owner on 2027-01-01:** the new GitHub text goes up. The InkHub line about undo waits for the next version. The notes and `CLAUDE.md` lose the owner's quotes and name, and go to GitHub as one commit. The history that is already public stays as it is.
