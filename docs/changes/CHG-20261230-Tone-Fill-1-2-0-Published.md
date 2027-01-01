---
type: "[[change]]"
id: CHG-20261230-Tone-Fill-1-2-0-Published
title: "Tone Fill 1.2.0 is public on GitHub"
status: merged
owner: user:edwin
created: 2026-12-30
updated: 2026-12-30
source: ["Chat, 2026-12-30"]
commit: "cc83323"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0020-Tone-Fill-1-2-0-Release]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0123-Prepare-And-Publish-Tone-Fill-1-2-0]]"]
---

# Tone Fill 1.2.0 is public on GitHub

## Summary
Anyone can download Tone Fill 1.2.0 since 2026-12-30, at https://github.com/edankert/supernote-tone-fill/releases/tag/v1.2.0. Tone now has the right size and place with the note and the tablet held upright or sideways. [[REL-0003-v1.2.0]] lists everything in it.

## What a user sees
- **On GitHub:** the release "Tone Fill 1.2.0" with `ToneFill.snplg`, and a picture of the Shape tone screen in the README.
- **On the Supernote:** 1.2.0 installs over 1.1.0 and 1.0.0.
- **On InkHub:** The owner uploaded 1.2.0 on 2026-12-30, with a new description, the new package and the new picture of the Shape tone screen.

## Verification
- [[TST-0015-Tone-Fill-1-2-0-Installs-From-The-Release-Page]].
- [[TST-0001-Unit-Tests]]: run again by the pushes of the commit and of the tag, no failure.

## Impact
No screen changed: 1.2.0 has the code the owner tried in the short check.
