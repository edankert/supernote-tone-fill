---
type: "[[feature]]"
id: FEAT-0016
title: "Tone Fill 1.1.0 is on GitHub and InkHub"
status: done
phase:
owner: user:edwin
created: 2026-12-28
updated: "2026-12-30"
reviewed_by: "round 1: two independent-reviewer sessions; round 2: one (all claude-opus-5-6), clean context"
review_date: "2026-12-28"
review_verdict: "approved"
review_round: "2"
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
- [x] The file on the release page is the same, byte for byte, as the one Edwin installed and filled an outline with ([[TST-0014-Tone-Fill-1-1-0-Installs-From-The-Release-Page]]).
- [x] InkHub has 1.1.0, with the corrected description and the new picture of the Shape tone screen. Evidence: Edwin's answer of 2026-12-30, under "Decision record". The listing itself was not looked at by an agent.

## Verification
- `npm test`, 2026-12-28: 22 suites and 1114 tests, 0 failed. The type check and the lint are clean.
- The release: https://github.com/edankert/supernote-tone-fill/releases/tag/v1.1.0. The downloaded `ToneFill.snplg` has md5 2666884558f3e8b9333b05b1e3e800c1, the same as the build on Edwin's tablet.
- The short check on the tablet, five steps, is in [[REL-0002-v1.1.0]].
- InkHub: Edwin, 2026-12-28: "uploaded". The description in the form was read back before the upload. The corrected description, the new picture and the 1.1.0 package: Edwin, 2026-12-30, "Uploaded, with the new picture and the 1.1.0 package". No agent has looked at the listing itself.

## Review
Round 1, 2026-12-28, two reviewers with a clean context. **Changes requested**, because of two sentences in the public texts. The published file is right, and the package does not change.

| Claim | Verdict |
|---|---|
| The release is public, and its file is the build Edwin tried | holds: GitHub's sha256 is the local build's |
| The file installs and fills an outline | holds, on the evidence in [[TST-0014-Tone-Fill-1-1-0-Installs-From-The-Release-Page]] |
| Edwin uploaded 1.1.0 to InkHub | holds, on Edwin's word; the listing was not looked at |
| Only the version changed since build 1.0.32 | holds, by the diff; the two packages were not compared |
| The tests fail when what they guard is broken | holds for the version rules and the limit of 3000 marks, the guards that were broken on purpose |
| The public texts contradict nothing in the README, the code or the notes | **refuted**, twice |

- **Undo was promised too widely**, on GitHub and InkHub. Replacing old tone also empties undo when handwriting inside the shape is on the tone's layer ([[ISS-0006-Handwriting-On-The-Tone-Layer-Keeps-The-Screen-Open-And-Empties-Undo]]), and the screen does not warn about it.
- **The direction of the shading was the wrong way round**, on InkHub only. The tone is darkest away from the light and fades toward it. The sentence came from the text of 1.0.0.

Both texts are corrected in [[REL-0002-v1.1.0]] and [[TASK-0111-Prepare-And-Publish-Tone-Fill-1-1-0]]. With Edwin's yes, the GitHub release page has had the corrected text since 2026-12-28, and it was read back. The corrected InkHub text was typed into the edit form the same day and read back, 1581 of 1581 characters; it is public only after Edwin taps Upload.

Round 2, 2026-12-28, one reviewer with a clean context. **Approved.** Both sentences are fixed: the undo text on the live GitHub page and in the InkHub description, and the direction of the shading in the InkHub description. The reviewer could not see the InkHub listing. The feature stays open until Edwin has uploaded the corrected form with the 1.1.0 package and the new fourth picture.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-30 (user:edwin)
> Is the corrected Tone Fill page uploaded to InkHub?
> → Accept — option 1: Uploaded, with the new picture and the 1.1.0 package
