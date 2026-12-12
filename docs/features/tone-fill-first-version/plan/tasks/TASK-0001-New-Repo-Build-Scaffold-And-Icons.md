---
type: "[[task]]"
id: TASK-0001
title: "New repo, build scaffold, project notes and icons"
status: doing
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"I have another idea for a plugin, this would fill a selection with a colour or a gradient, similar to how manga used to be 'coloured'. Review and suggest.\"", "Edwin, 2026-12-12, cockpit card cd31f679e47e in supernote-perspective-guides: its own plugin in a new repo, \"Yes, probe first\", and on what to fill: \"Not sure, what do the original manga apps do, I assume they draw on a lower layer and then how do they enable this can you review this? Also I am not sure how to actually select a free hand outline ... will need to test? We should be able to use dots ... not sure how to handle gradients as you suggest, I like the lines and crossed lines as well but we probably need to be able to select the density? I think we need lots of options for this to be useful.\"", "Edwin, 2026-12-12: \"Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)\"", "Edwin, 2026-12-12: \"Make sure to create a project icon\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]]", "[[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]"]
related: []
tests: ["[[TST-0001-Unit-Tests]]"]
---

# New repo, build scaffold, project notes and icons

The Tone Fill plugin gets its own repo, `supernote-tone-fill`, that builds a plugin package and has its own icon.

## What is done here
- The repo is created next to Perspective Guides, with git started on `main`. Nothing is pushed and no GitHub repo is made; that waits for Edwin's word.
- The build scaffold is copied from Perspective Guides at its commit of 2026-12-12: the React Native 0.79.2 template folders, `buildPlugin.sh`, `scripts/bump-version.js` with its test, the lint and test settings, and the pinned `sn-plugin-lib` 0.2.5. Every "PerspectiveGuides" name becomes "ToneFill".
- `PluginConfig.json` names the plugin "Tone Fill", with a new `pluginID` and version 0.1.0, so the first build is 0.1.1.
- The project-os tools and templates come along; the snapshot, the brief, the roadmap, the architecture note and the glossary are rewritten for this project. No note of Perspective Guides is carried over.
- `src/geometry.ts` and the head of `src/tone.ts` fix the types and function names that [[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]] and [[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]] both build on.
- Icons, after Edwin's "Make sure to create a project icon": the plugin icon `assets/icon.svg` with PNGs of 48, 96 and 144 px, black on transparent in the style of the Supernote's own icons; and `.cockpit/icon.svg`, the tile Edwin's cockpit shows for the project.
- A README that says what the plugin does and how to install it.

## Definition of Done
- [ ] `npm test` runs in the new repo and passes.
- [ ] `npm run build:plugin` writes `build/outputs/ToneFill.snplg`.
- [ ] The plugin icon exists as SVG and in three PNG sizes, and the cockpit tile exists.
- [ ] `bash tools/scripts/validate-docs.sh` passes.
- [ ] No file in the repo names Perspective Guides as this project.
