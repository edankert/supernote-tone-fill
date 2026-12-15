---
type: "[[task]]"
id: TASK-0040
title: "Make the README, the plugin description and the roadmap right for 1.0.0"
status: backlog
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
- [ ] `PluginConfig.json` `desc` names both lasso items and says how to start, in one or two sentences, for example: "Fills a drawn outline with tone, as in manga: lines, crossed lines, dots or solid. Lasso the outline and tap Shape tone, or lasso lines and tap Edge tone for tone beside them." `name`, `pluginID`, `author` and `iconPath` do not change. Seeing it in full on the tablet is part of [[TST-0006-Install-Published-Release-On-Device]].
- [ ] `README.md`: the sentence saying the plugin was not tried on a Supernote is gone, and any "estimate" wording that rested on it is checked against [[RISK-0001-A-Fill-May-Take-Too-Long]], "Measured".
- [ ] `README.md`: the Install section is one short paragraph pointing to InkHub on the Supernote and to the GitHub release page as the fallback, without the step-by-step install (Edwin, 2026-12-10, for Perspective Guides: "we do not need to spell out how to install this (that is a supernote thing)"). The link uses the repository name Edwin chose ([[FEAT-0007-First-Public-Release]], open question 3).
- [ ] `README.md`: the Licence section ends with the line "Developed using an LLM.", as Perspective Guides' README does.
- [ ] `README.md`, every described row and value still matches the screen of build 0.1.18 (`src/plan.ts` is the source of the texts). Saved tones are not mentioned.
- [ ] `README.md` names no other plugin, and calls the Supernote feature "Smart Straight Line" or "straight lines" (CLAUDE.md, "Project-specific notes").
- [ ] The `package.json` `description` matches the plugin of today (it says "with an optional fade"). `ROADMAP.md` "Now" lists the 1.0.0 release instead of the first device run, and "Later" lists saved tones ([[FEAT-0006-Saved-Tones-On-A-Page-Of-The-Note]]).
- [ ] `npm test` passes, and `bash tools/scripts/validate-docs.sh` reports no new finding.
- [ ] Pictures, when Edwin has answered [[FEAT-0007-First-Public-Release]] open question 5: the README's first picture shows the tablet (a page with fills), cropped to about 800 to 1200 px wide, under `docs/images/`.

## Steps
- [ ] Read the README against `src/plan.ts` and fix what differs.
- [ ] Rewrite `desc`, the README's first section, Install and Licence.
- [ ] Update `package.json` and `ROADMAP.md`.

## Acceptance checks reopened
- None on the screens. The plugin list entry is checked by [[TST-0006-Install-Published-Release-On-Device]].

## Notes
- Do not set `versionName` to 1.0.0 by hand: `npm run build:plugin` would then make 1.0.1. The 1.0.0 build is made in [[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]] with `PLUGIN_VERSION=1.0.0`.
- The README addresses the reader as "you", and that may stay. The rule of no "you" and no first person is for the InkHub text ([[TASK-0044-Upload-Tone-Fill-To-InkHub]]) and the release page.
