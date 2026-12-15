---
type: "[[task]]"
id: TASK-0040
title: "Make the README, the plugin description and the roadmap right for 1.0.0"
status: done
phase:
owner: user:edwin
created: 2026-12-15
updated: 2026-12-15
source: ["Edwin, 2026-12-15: \"let's create a 1.0.0 release and publish it on inkhub, please check the perspectiveguide plugin on how to release these plugins.\""]
parent: "[[FEAT-0007-First-Public-Release]]"
effort: "S"
due: ""
depends: []
blocks: ["[[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]"]
related: ["[[TASK-0004-Run-The-First-Build-On-A-Supernote]]"]
tests: ["[[TST-0006-Install-Published-Release-On-Device]]"]
---

# Make the README, the plugin description and the roadmap right for 1.0.0

A Supernote owner reads the README on GitHub and the description in the plugin list on the tablet. Today the README says the plugin "has been tested on a computer but not yet on a Supernote", which is no longer true, and the plugin description names "Shape tone" but not "Edge tone". This task makes both, and the other files a public reader sees first, right for 1.0.0.

## Definition of Done
- [x] `PluginConfig.json` `desc` names both lasso items and says how to start, in one or two sentences, for example: "Fills a drawn outline with tone, as in manga: lines, crossed lines, dots or solid. Lasso the outline and tap Shape tone, or lasso lines and tap Edge tone for tone beside them." `name`, `pluginID`, `author` and `iconPath` do not change. Seeing it in full on the tablet is part of [[TST-0006-Install-Published-Release-On-Device]].
- [x] `README.md`: the sentence saying the plugin was not tried on a Supernote is gone, and any "estimate" wording that rested on it is checked against [[RISK-0001-A-Fill-May-Take-Too-Long]], "Measured".
- [x] `README.md`: the Install section is one short paragraph pointing to InkHub on the Supernote and to the GitHub release page as the fallback, without the step-by-step install (Edwin, 2026-12-10, for Perspective Guides: "we do not need to spell out how to install this (that is a supernote thing)"). The link uses the repository name Edwin chose ([[FEAT-0007-First-Public-Release]], open question 3).
- [x] `README.md`: the Licence section ends with the line "Developed using an LLM.", as Perspective Guides' README does.
- [x] `README.md`, every described row and value still matches the screen of build 0.1.18 (`src/plan.ts` is the source of the texts). Saved tones are not mentioned.
- [x] `README.md` names no other plugin, and calls the Supernote feature "Smart Straight Line" or "straight lines" (CLAUDE.md, "Project-specific notes").
- [x] The `package.json` `description` matches the plugin of today (it says "with an optional fade"). `ROADMAP.md` "Now" lists the 1.0.0 release instead of the first device run, and "Later" lists saved tones ([[FEAT-0006-Saved-Tones-On-A-Page-Of-The-Note]]).
- [x] `npm test` passes, and `bash tools/scripts/validate-docs.sh` reports no new finding.
- [x] Pictures, when Edwin has answered [[FEAT-0007-First-Public-Release]] open question 5: the README's first picture shows the tablet (a page with fills), cropped to about 800 to 1200 px wide, under `docs/images/`. Done 2026-12-15: `docs/images/shape-tone-page.png`, Edwin's page of sixteen fills taken from the tablet (1100 px wide), opens the README; `edge-tone-page.png` is in the Edge tone section.

## Steps
- [x] Read the README against `src/plan.ts` and fix what differs.
- [x] Rewrite `desc`, the README's first section, Install and Licence.
- [x] Update `package.json` and `ROADMAP.md`.

## Acceptance checks reopened
- None on the screens. The plugin list entry is checked by [[TST-0006-Install-Published-Release-On-Device]].

## Notes
- Do not set `versionName` to 1.0.0 by hand: `npm run build:plugin` would then make 1.0.1. The 1.0.0 build is made in [[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]] with `PLUGIN_VERSION=1.0.0`.
- The README addresses the reader as "you", and that may stay. The rule of no "you" and no first person is for the InkHub text ([[TASK-0044-Upload-Tone-Fill-To-InkHub]]) and the release page.

## Outcome
Done on 2026-12-15, every box ticked. The pictures box was met later the same day (`docs/images/shape-tone-page.png` opens the README, Edwin's answer to open question 5), and [[TST-0006-Install-Published-Release-On-Device]] passed on the published 1.0.0.
- `PluginConfig.json` `desc` now reads "Fills a drawn outline with tone, as in manga: lines, crossed lines, dots or solid. Lasso the outline and tap Shape tone, or lasso lines and tap Edge tone for tone beside them." `name`, `pluginID`, `author`, `iconPath` and `versionName` are unchanged. The test in `__tests__/plan.test.ts` that required the description to end in "tap Shape tone." now requires both "tap Shape tone" and "tap Edge tone".
- `README.md`: the "not yet on a Supernote" paragraph is gone. The estimate wording is checked against [[RISK-0001-A-Fill-May-Take-Too-Long]], "Measured": the screen's estimate stays "about", and a sentence says a fill of 300 marks takes about 35 seconds (11 s fixed plus 0.0784 s a mark, from `src/plan.ts`).
- Install is one paragraph: InkHub on the Supernote, or the releases page. The link uses `edankert/supernote-tone-fill`, which Edwin has not confirmed yet ([[FEAT-0007-First-Public-Release]], open question 3); change it if he picks another name. The InkHub entry has no URL yet, so none is given.
- Licence ends with "Developed using an LLM."
- Rows and values: the choice labels in `src/plan.ts` (patterns, sizes, hands, presets, shades, shading, light, reach, boundary, core, close gaps, inner shapes, old tone, shadow, width) match the README. The text was not read against the running screen. Saved tones are not mentioned. No other plugin is named, and the Supernote feature is written "Smart Straight Line".
- `package.json` `description` now names Edge tone, solid, shading and light. `ROADMAP.md` "Now" lists the 1.0.0 release ([[FEAT-0007-First-Public-Release]]) and "Later" lists saved tones ([[FEAT-0006-Saved-Tones-On-A-Page-Of-The-Note]]).
- Left open: the pictures box. Every picture in `docs/images/` is drawn by the plugin on a computer, and the README says so under each.
