---
type: "[[test]]"
id: TST-0015
title: "Tone Fill 1.2.0 from the release page installs and fills an outline"
status: active
owner: user:edwin
created: 2026-12-30
updated: 2026-12-30
source: ["Chat, 2026-12-30, on preparing the release"]
scope: feature
level: acceptance
entrypoint: "GitHub release page, then Settings → Apps → Plugins"
command: ""
last_verified: "2026-12-30"
covers: ["[[FEAT-0020-Tone-Fill-1-2-0-Release]]"]
issues: []
tasks: ["[[TASK-0123-Prepare-And-Publish-Tone-Fill-1-2-0]]"]
artifacts: []
related: ["[[TST-0014-Tone-Fill-1-1-0-Installs-From-The-Release-Page]]"]
area: "Release"
after: []
---

# Tone Fill 1.2.0 from the release page installs and fills an outline

## Purpose
Shows that the file on the release page is the build that was tried, and that it installs and works.

## Setup
Release v1.2.0 is published on GitHub. The Supernote is connected to the Mac by USB. A note is open with a closed outline on it.

## Steps
1. On the Mac, download `ToneFill.snplg` from the release page and compare its md5 with the one in [[REL-0003-v1.2.0]].
2. Copy the downloaded file to `MyStyle` on the Supernote.
3. Install it: Settings → Apps → Plugins → Select Plugin Package.
4. Open its entry in the plugin list.
5. In the note, lasso the outline, tap "Shape tone", then "Fill".

## Expect
1. The two md5 values are the same.
2. The file is in `MyStyle` with the same md5.
3. The install ends without an error.
4. The entry shows "Tone Fill", version 1.2.0, author "Edwin Dankert".
5. The tone is in the outline, and the screen closed by itself.

## Evidence
- 2026-12-30, 14:42, steps 1 and 2, the agent: the file downloaded from https://github.com/edankert/supernote-tone-fill/releases/tag/v1.2.0 has md5 4ffbfbef9b1a95b4e88be51ba0459fa2 and is the same, byte for byte, as the build. The file in `MyStyle` on the Manta has that md5 too, so it was not copied again.
- 2026-12-30, steps 3 to 5, the owner: run from 14:19 to 14:31, before publishing, with the build of md5 4ffbfbef9b1a95b4e88be51ba0459fa2. The plugin list shows version 1.2.0 (passed), and seven fills went in complete.