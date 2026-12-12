---
type: "[[change]]"
id: CHG-20261212-First-Build-Of-Tone-Fill
title: "First build of Tone Fill: a lassoed outline is filled with lines, crossed lines or dots"
status: merged
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)\"", "Edwin, 2026-12-12: \"Make sure to create a project icon\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0001-New-Repo-Build-Scaffold-And-Icons]]", "[[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]]", "[[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]"]
---

# First build of Tone Fill: a lassoed outline is filled with lines, crossed lines or dots

## Summary
Tone Fill exists as a plugin package, build 0.1.1, in `MyStyle` on Edwin's Supernote. Lassoing a closed outline and tapping "Tone fill" opens a screen with ten settings, and Fill draws the tone on a layer called "Tone". The code is unit-tested on the Mac; nothing has run on the Supernote yet.

## Impact
- No screen changed: the plugin is new, so there is no earlier screen to compare with. Its one screen is described on [[FEAT-0001-Tone-Fill-First-Version]], "The screen".

## Why this needs a device run
Reading lassoed freehand lines, wide pen widths, round dots and the time a fill takes are all untried on a Supernote. [[TASK-0004-Run-The-First-Build-On-A-Supernote]] and [[TST-0002-Tone-Fill-On-Device]] cover them.

## Documentation Coverage (All Types Considered)
- features: new ([[FEAT-0001-Tone-Fill-First-Version]])
- requirements: not-applicable
- tasks: new ([[TASK-0001-New-Repo-Build-Scaffold-And-Icons]], [[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]], [[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]] done; [[TASK-0004-Run-The-First-Build-On-A-Supernote]] open)
- issues: not-applicable
- tests: new ([[TST-0001-Unit-Tests]], [[TST-0002-Tone-Fill-On-Device]])
- workflows: not-applicable
- decisions: not-applicable
- risks: new ([[RISK-0001-A-Fill-May-Take-Too-Long]], [[RISK-0002-Device-Calls-Not-Yet-Run]])
- changes: new (this note)
- snapshot: updated

## Follow-ups
- [ ] Run the build on the Supernote with Edwin ([[TASK-0004-Run-The-First-Build-On-A-Supernote]]).
- [ ] Put the measured time per mark into `src/plan.ts`.
