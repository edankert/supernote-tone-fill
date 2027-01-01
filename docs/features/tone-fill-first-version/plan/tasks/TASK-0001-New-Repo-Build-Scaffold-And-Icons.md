---
type: "[[task]]"
id: TASK-0001
title: "New repo, build scaffold, project notes and icons"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Chat, 2026-12-12, on the idea for the plugin", "Cockpit card cd31f679e47e in supernote-perspective-guides, 2026-12-12, on a plugin of its own and on what to fill", "Chat, 2026-12-12, on starting the project", "Chat, 2026-12-12, on the project icon"]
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
- The repo is created next to Perspective Guides, with git started on `main`. Nothing is pushed and no GitHub repo is made; that waits for the owner's yes.
- The build scaffold is copied from Perspective Guides at its commit of 2026-12-12: the React Native 0.79.2 template folders, `buildPlugin.sh`, `scripts/bump-version.js` with its test, the lint and test settings, and the pinned `sn-plugin-lib` 0.2.5. Every "PerspectiveGuides" name becomes "ToneFill".
- `PluginConfig.json` names the plugin "Tone Fill", with a new `pluginID` and version 0.1.0, so the first build is 0.1.1.
- The project-os tools and templates come along; the snapshot, the brief, the roadmap, the architecture note and the glossary are rewritten for this project. No note of Perspective Guides is carried over.
- `src/geometry.ts` and the head of `src/tone.ts` fix the types and function names that [[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]] and [[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]] both build on.
- Icons, as required on 2026-12-12: the plugin icon `assets/icon.svg` with PNGs of 48, 96 and 144 px, black on transparent in the style of the Supernote's own icons; and `.cockpit/icon.svg`, the tile the owner's cockpit shows for the project.
- A README that says what the plugin does and how to install it.

## Definition of Done
- [x] `npm test` runs in the new repo and passes. 2026-12-12: 4 suites, 121 tests, 0 failed.
- [x] `npm run build:plugin` writes `build/outputs/ToneFill.snplg`. 2026-12-12: build 0.1.1 (versionCode 1), 284,170 bytes.
- [x] The plugin icon exists as SVG and in three PNG sizes, and the cockpit tile exists. `assets/icon.svg`, `icon.png` (48 px), `icon@2x.png` (96 px), `icon@3x.png` (144 px), and `.cockpit/icon.svg`; each was rendered and looked at.
- [x] `bash tools/scripts/validate-docs.sh` passes. It runs at every commit and reported OK.
- [x] No file in the repo names Perspective Guides as this project. A search outside `docs/` and `tools/` finds no mention of it.

## Outcome
Done on 2026-12-12. The repo is at `~/Dev/repos/supernote-tone-fill` with local commits on `main`; nothing is pushed and no GitHub repo exists. The icon is a hand-drawn closed patch filled with "/" tone lines that thin out to the right.

Two rules were added while this was being done, and both are followed:
- Other plugins are named in the docs and nowhere else in the project; what was not used never needs to be mentioned. The README, `CLAUDE.md`, the code and its comments name no other plugin. `CLAUDE.md` states this as a rule for later sessions.
- The sentence on affiliation was questioned. It is not necessary, so the README's Licence section no longer has one.

`.cockpit/` is ignored by git, as in the owner's other repos, so the cockpit tile is on this machine only.
