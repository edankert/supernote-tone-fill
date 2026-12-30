---
type: "[[task]]"
id: TASK-0111
title: "Prepare and publish Tone Fill 1.1.0 on GitHub and InkHub"
status: done
phase:
owner: user:edwin
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-28: \"yes, prepare the release 1.1.0 I think unless you think this is a 2.0.0 version?\""]
parent: "[[FEAT-0016-Tone-Fill-1-1-0-Release]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[REL-0002-v1.1.0]]", "[[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]", "[[TASK-0044-Upload-Tone-Fill-To-InkHub]]", "[[RISK-0003-Private-Material-In-A-Public-Repo]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0014-Tone-Fill-1-1-0-Installs-From-The-Release-Page]]"]
---

# Prepare and publish Tone Fill 1.1.0 on GitHub and InkHub

## What
Everyone who has Tone Fill 1.0.0 can get the work done since then. This task writes the release note, makes the build and prepares the texts and pictures. Publishing waits for Edwin's word, and the InkHub upload is Edwin's own.

## Definition of Done
- [x] [[REL-0002-v1.1.0]] is filled in: features, issues, what was not seen on the tablet, and the text for the release page.
- [x] The build is made with `PLUGIN_VERSION=1.1.0 npm run build:plugin`, holds no local path and no e-mail address, and is on the tablet. Its md5 is in the release note.
- [x] Edwin has done the short check in the release note. All five steps held on 2026-12-28, 16:35 to 16:40.
- [x] The InkHub pictures show the new screens. Evidence: the screenshot of 1.1.0 of 2026-12-28, 16:37.
- [x] Edwin has said that it can be published, quoted here. Asked "May I publish it on GitHub if these three steps go well?", Edwin, 2026-12-28: "done, read the log, yes to both".
- [x] The tag and the GitHub release are up, and the downloaded file has the build's md5. Evidence: https://github.com/edankert/supernote-tone-fill/releases/tag/v1.1.0, 2026-12-28.
- [x] [[TST-0014-Tone-Fill-1-1-0-Installs-From-The-Release-Page]] has passed for 1.1.0.
- [x] Edwin has uploaded 1.1.0 to InkHub, or this note says why not. Evidence: Edwin, 2026-12-28: "uploaded, close the release task and start the review".

## The InkHub description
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
- Undo takes a whole fill away, except as said under Limits.
- A help page behind the "?".

New in 1.1.0: much faster fills, a sample of the drawing itself, undo for a whole fill, a help page, and the look of the Supernote's own plugins.

Limits: a fill is at most 3000 marks. A fill of 1,000 marks takes about 9 seconds. Replacing tone cannot be undone when the outline, or handwriting inside the shape, is on the tone's layer.

Source code and documentation: https://github.com/edankert/supernote-tone-fill

Developed using an LLM.
License: MIT
```

## The InkHub pictures
The files are under `docs/images/`. They are on the tablet in `Document/ToneFill-InkHub`, numbered in this order.
1. `inkhub-title-picture.png`: still true.
2. `shape-tone-page.png`: still true.
3. `edge-tone-page.png`: still true.
4. `shape-tone-screen.png`: new on 2026-12-28, the Shape tone screen of 1.1.0.
5. `flat-shading.png`: still true.
6. `each-area.png`: still true.

## Outcome
Tone Fill 1.1.0 is on GitHub since 2026-12-28, and Edwin uploaded it to InkHub the same day. The new description was typed into the InkHub form over USB and read back; it was the text above as it stood then, letter for letter. The review of [[FEAT-0016-Tone-Fill-1-1-0-Release]] found two wrong sentences in it, and the text above has them corrected. The corrected text was typed into the edit form on 2026-12-28, for Edwin to upload. Edwin then said "uploaded". Whether the package and the fourth picture were replaced in the form was not confirmed that day (Edwin confirmed both on 2026-12-30, see [[FEAT-0016-Tone-Fill-1-1-0-Release]]): Edwin was asked to replace both, and the listing was not looked at after the upload.
