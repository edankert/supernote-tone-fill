---
type: "[[test]]"
id: TST-0014
title: "Tone Fill 1.1.0 from the release page installs and fills an outline"
status: active
owner: user:edwin
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-28: \"yes, prepare the release 1.1.0 I think unless you think this is a 2.0.0 version?\""]
scope: feature
level: acceptance
entrypoint: "GitHub release page, then Settings → Apps → Plugins"
command: ""
last_verified: "2026-12-28"
covers: ["[[FEAT-0016-Tone-Fill-1-1-0-Release]]"]
issues: []
tasks: ["[[TASK-0111-Prepare-And-Publish-Tone-Fill-1-1-0]]"]
artifacts: []
related: ["[[TST-0006-Install-Published-Release-On-Device]]"]
area: "Release"
after: []
---

# Tone Fill 1.1.0 from the release page installs and fills an outline

## Purpose
Shows that the file on the release page is the build that was tried, and that it installs and works.

## Setup
Release v1.1.0 is published on GitHub. The Supernote is connected to the Mac by USB. A note is open with a closed outline on it.

## Steps
1. On the Mac, download `ToneFill.snplg` from the release page and compare its md5 with the one in [[REL-0002-v1.1.0]].
2. Copy the downloaded file to `MyStyle` on the Supernote.
3. Install it: Settings → Apps → Plugins → Select Plugin Package.
4. Open its entry in the plugin list.
5. In the note, lasso the outline, tap "Shape tone", then "Fill".

## Expect
1. The two md5 values are the same.
2. The file is in `MyStyle` with the same md5.
3. The install ends without an error.
4. The entry shows "Tone Fill", version 1.1.0, author "Edwin Dankert".
5. The tone is in the outline, and the screen closed by itself.

## Evidence
- 2026-12-28, steps 1 and 2, by the coordinator: the file downloaded from the release page has md5 2666884558f3e8b9333b05b1e3e800c1, the build's. It was copied to `MyStyle` and has the same md5 there.
- 2026-12-28, steps 3 to 5, Edwin ("done, read the log"): run from 16:35 to 16:38, before publishing, with a file of that same md5. The device log shows Tone Fill, version 1.1.0, versionCode 52, author "Edwin Dankert", and a fill of 120 of 120 lines. They were not repeated with the downloaded copy, because it is the same file byte for byte.
