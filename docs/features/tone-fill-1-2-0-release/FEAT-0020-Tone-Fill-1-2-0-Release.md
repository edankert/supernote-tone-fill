---
type: "[[feature]]"
id: FEAT-0020
title: "Tone Fill 1.2.0 is on GitHub and InkHub"
status: doing
phase:
owner: user:edwin
created: 2026-12-30
updated: "2026-12-30"
source: ["Edwin, 2026-12-30: \"yes, prepare the release\""]
goal: "Everyone who has Tone Fill can use it with the note and the tablet held either way, as version 1.2.0."
requirements: []
tasks: ["[[TASK-0123-Prepare-And-Publish-Tone-Fill-1-2-0]]"]
tests: ["[[TST-0015-Tone-Fill-1-2-0-Installs-From-The-Release-Page]]"]
release: "[[REL-0003-v1.2.0]]"
related: ["[[FEAT-0016-Tone-Fill-1-1-0-Release]]", "[[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]"]
---

# Tone Fill 1.2.0 is on GitHub and InkHub

## Goal
The published 1.1.0 puts tone down too small when the tablet is held the other way from the note. Everyone who has it can get the repair, and the other work done since. The route is the one of [[FEAT-0016-Tone-Fill-1-1-0-Release]]: a GitHub release with `ToneFill.snplg`, then Edwin's upload to InkHub.

## Scope
- [[TASK-0123-Prepare-And-Publish-Tone-Fill-1-2-0]]: the release note, the build, the texts and the picture, and publishing after Edwin's word.

Out of scope: any change to what the plugin does.

## Acceptance
- [ ] The GitHub release 1.2.0 is public, and its `ToneFill.snplg` is the build Edwin tried.
- [ ] The file on the release page is the same, byte for byte, as the one Edwin installed and filled an outline with ([[TST-0015-Tone-Fill-1-2-0-Installs-From-The-Release-Page]]).
- [ ] InkHub has 1.2.0, with the new description and the new picture of the Shape tone screen.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-30 (user:edwin)
> May I publish Tone Fill 1.2.0 on GitHub?
> → Accept — option 1: Yes, publish 1.2.0 on GitHub, with the picture of my drawing (proposed)
