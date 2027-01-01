---
type: "[[feature]]"
id: FEAT-0020
title: "Tone Fill 1.2.0 is on GitHub and InkHub"
status: done
phase:
owner: user:edwin
created: 2026-12-30
updated: "2027-01-01"
source: ["Chat, 2026-12-30"]
goal: "Everyone who has Tone Fill can use it with the note and the tablet held either way, as version 1.2.0."
requirements: []
tasks: ["[[TASK-0123-Prepare-And-Publish-Tone-Fill-1-2-0]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0015-Tone-Fill-1-2-0-Installs-From-The-Release-Page]]"]
release: "[[REL-0003-v1.2.0]]"
related: ["[[FEAT-0016-Tone-Fill-1-1-0-Release]]", "[[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]"]
reviewed_by: "round 1: two independent-reviewer sessions; round 2: one (all claude-opus-5-6), clean context"
review_date: "2027-01-01"
review_verdict: approved
---

# Tone Fill 1.2.0 is on GitHub and InkHub

## Goal
The published 1.1.0 puts tone down too small when the tablet is held the other way from the note. Everyone who has it can get the repair, and the other work done since. The route is the one of [[FEAT-0016-Tone-Fill-1-1-0-Release]]: a GitHub release with `ToneFill.snplg`, then the owner's upload to InkHub.

## Scope
- [[TASK-0123-Prepare-And-Publish-Tone-Fill-1-2-0]]: the release note, the build, the texts and the picture, and publishing after the owner's word.

Out of scope: any change to what the plugin does.

## Acceptance
- [x] The GitHub release 1.2.0 is public, and its `ToneFill.snplg` is the build the owner tried.
- [x] The file on the release page is the same, byte for byte, as the one the owner installed and filled an outline with ([[TST-0015-Tone-Fill-1-2-0-Installs-From-The-Release-Page]]).
- [x] InkHub has 1.2.0, with the new description and the new picture of the Shape tone screen.

## Verification
- `npm test`, 2026-12-30, on the release commit cc83323 and again on its tag, run by the pre-push check: [[TST-0001-Unit-Tests]] passed, no failure. The last counted run was 25 suites and 1427 tests, after [[TASK-0122-A-Tiny-Fill-Is-Never-Made-Larger-On-A-Guess]]; no code changed between that run and the release.
- The file downloaded from the release page is the build, byte for byte ([[TST-0015-Tone-Fill-1-2-0-Installs-From-The-Release-Page]]).

## Review
Round 1, 2026-12-30, two reviewers with a clean context (model:claude-opus-5-6). **Changes requested**, because of one sentence in the InkHub description. The published file is right, and the package does not change.

| Claim | Verdict |
|---|---|
| The release is public, and its file is the build the owner tried | holds: both reviewers downloaded it, same md5; a bundle rebuilt from the tag is the same too |
| InkHub has 1.2.0, with the new description and picture | not checked: it rests on the owner's report that both were replaced |
| The unit tests fail when what they guard is broken | holds for the four guards that were broken on purpose |
| No source file changed between the build and the tag | holds, by the diff |
| No local path, e-mail address or serial number was published | holds. The reviewers did not know the serial number; the author searched for it in the commits since 1.1.0 and in the unpacked package, and found none |
| The live and the proposed GitHub text, and what this release added to the README, contradict nothing | holds |
| The InkHub description contradicts nothing | **refuted** |

- **Undo is promised too widely on InkHub.** "Undo takes a whole fill away, except as said under Limits" names one exception. The README names two more, a line of another plugin in the lasso and a refused sticker, and [[ISS-0009-Replace-On-A-Sideways-Note-Once-Lost-Its-Undo]] is another. The text in [[TASK-0123-Prepare-And-Publish-Tone-Fill-1-2-0]] now says "Undo normally takes a whole fill away." InkHub keeps the old sentence until the next version, decided by the owner on 2027-01-01.
- Fixed too: [[TST-0001-Unit-Tests]] was missing from this note's tests.
- Left as they are: five change notes say their change is in no build yet. They were true when written, and a released change note stays a record (ADR-0048). [[REL-0003-v1.2.0]] lists them as part of 1.2.0.
- Known, and nothing to change: the dialog after a failed fill was never seen on a tablet, and nothing was reported about undo in step 3 of the short check. [[REL-0003-v1.2.0]] says both.

Round 2, 2027-01-01, one reviewer with a clean context (model:claude-opus-5-6). **Approved.** The corrected undo sentence is right, and the notes say that InkHub gets it with the next version. The live GitHub text is the one in [[REL-0003-v1.2.0]] and promises nothing about undo. The review does not cover [[TASK-0124-The-Shared-Note-Reader-Takes-Resized-Strokes]], which came after the release and is not in the package.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-30 (user:edwin)
> May Tone Fill 1.2.0 be published on GitHub?
> Decided: publish it on GitHub. The picture of the owner's own drawing may be in it.
