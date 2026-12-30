---
type: "[[task]]"
id: TASK-0123
title: "Prepare and publish Tone Fill 1.2.0 on GitHub and InkHub"
status: doing
phase:
owner: user:edwin
created: 2026-12-30
updated: 2026-12-30
source: ["Edwin, 2026-12-30: \"yes, prepare the release\""]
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
This task writes the release note, makes the build and prepares the texts and the picture. Publishing waits for Edwin's word, and the InkHub upload is Edwin's own.

## Definition of Done
- [x] [[REL-0003-v1.2.0]] is filled in: features, issues, what was not seen on the tablet, and the text for the release page.
- [x] The build is made with `PLUGIN_VERSION=1.2.0 npm run build:plugin`, holds no local path and no e-mail address, and is on the tablet. Its md5 is in the release note.
- [x] Edwin has done the short check in the release note. Edwin, 2026-12-30: "done"; the log and a screenshot agree.
- [x] `docs/images/shape-tone-screen.png` shows the Shape tone screen of 1.2.0. Taken over USB on 2026-12-30 at 14:24, made 1100 pixels wide, and now in the README too, as the question to Edwin said.
- [x] Edwin has said that it can be published, quoted here. Edwin, 2026-12-30, in the bar: "Yes, publish 1.2.0 on GitHub, with the picture of my drawing".
- [ ] The tag and the GitHub release are up, and the downloaded file has the build's md5.
- [ ] [[TST-0015-Tone-Fill-1-2-0-Installs-From-The-Release-Page]] has passed for 1.2.0.
- [ ] Edwin has uploaded 1.2.0 to InkHub, or this note says why not.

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

New in 1.2.0: tone has the right size and place with the note and the tablet held upright or sideways. A message says so when a fill fails or draws only a part.

Limits: a fill is at most 3000 marks. A fill of 1,000 marks takes about 9 seconds. Replacing tone cannot be undone when the outline, or handwriting inside the shape, is on the tone's layer.

Source code and documentation: https://github.com/edankert/supernote-tone-fill

Developed using an LLM.
License: MIT
```

## The InkHub pictures
The files are under `docs/images/`, in the order of [[TASK-0111-Prepare-And-Publish-Tone-Fill-1-1-0]]. Only the fourth changes: `shape-tone-screen.png`, the Shape tone screen of 1.2.0.

## Handoff
2026-12-30, 14:34. Edwin has said yes to publishing, and publishing is under way.

- **Done:** the release note, the texts, build 1.2.0 (code 55) in `MyStyle` on the Manta.
- **Done too:** Edwin's short check, and the log of it is read. The recorder is stopped.
- **Next:** the steps under "Post-Release Actions" in the release note, in their order. Then the InkHub upload, which is Edwin's.
- **Edwin's decisions:** 2026-12-30: "yes, prepare the release". The number 1.2.0 was the agent's proposal. In the bar: "Yes, publish 1.2.0 on GitHub, with the picture of my drawing".
