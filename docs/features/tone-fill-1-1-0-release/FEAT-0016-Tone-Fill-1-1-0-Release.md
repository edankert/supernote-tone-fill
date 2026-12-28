---
type: "[[feature]]"
id: FEAT-0016
title: "Tone Fill 1.1.0 is on GitHub and InkHub"
status: doing
phase:
owner: user:edwin
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-28: \"yes, prepare the release 1.1.0 I think unless you think this is a 2.0.0 version?\""]
goal: "Everyone who has Tone Fill can get the faster fills, the sample of their own drawing and the new screens, as version 1.1.0."
requirements: []
tasks: ["[[TASK-0111-Prepare-And-Publish-Tone-Fill-1-1-0]]"]
release: "[[REL-0002-v1.1.0]]"
related: ["[[FEAT-0007-First-Public-Release]]"]
---

# Tone Fill 1.1.0 is on GitHub and InkHub

## Goal
Everyone who has Tone Fill 1.0.0 can get the work done since then. The route is the one of [[FEAT-0007-First-Public-Release]]: a GitHub release with `ToneFill.snplg`, then Edwin's upload to InkHub.

## Scope
- [[TASK-0111-Prepare-And-Publish-Tone-Fill-1-1-0]]: the release note, the build, the texts and pictures, and publishing after Edwin's word.

Out of scope: any change to what the plugin does.

## Acceptance
- [x] The GitHub release 1.1.0 is public, and its `ToneFill.snplg` is the build Edwin tried.
- [x] The downloaded file installs on the Supernote and fills an outline ([[TST-0014-Tone-Fill-1-1-0-Installs-From-The-Release-Page]]).
- [x] Edwin has uploaded 1.1.0 to InkHub, with the new description and the new picture of the Shape tone screen prepared for it.

## Verification
- `npm test`, 2026-12-28: 22 suites and 1114 tests, 0 failed. The type check and the lint are clean.
- The release: https://github.com/edankert/supernote-tone-fill/releases/tag/v1.1.0. The downloaded `ToneFill.snplg` has md5 2666884558f3e8b9333b05b1e3e800c1, the same as the build on Edwin's tablet.
- The short check on the tablet, five steps, is in [[REL-0002-v1.1.0]].
- InkHub: Edwin, 2026-12-28: "uploaded". The description in the form was read back before the upload. The listing itself was not looked at afterwards.
