---
type: "[[feature]]"
id: FEAT-0018
title: "Tone Fill works on a tablet held sideways"
status: doing
phase:
owner: user:edwin
created: 2026-12-30
updated: 2026-12-30
source: ["Edwin, 2026-12-30, said in the Comic Panels session, read in REF-0009 of supernote-plugins-common: \"We need to support both orientations\" and \"Also the settings pages all need to support landscape as well. (which means that more will need to support the more below message)\""]
goal: "Someone who holds the tablet sideways can reach every setting of Tone Fill, and a fill fits their page."
requirements: []
tasks: ["[[TASK-0117-Check-And-Mend-The-Pages-On-A-Tablet-Held-Sideways]]", "[[TASK-0118-Every-List-Stands-At-The-Right-Place]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
related: ["[[FEAT-0017-Tone-Fill-On-A-Nomad-And-An-A5X]]", "[[TASK-0116-The-More-Below-Bar-Has-Bold-Text-In-The-Middle]]"]
---

# Tone Fill works on a tablet held sideways

## Goal
Someone who turns the tablet on its side can use every page of Tone Fill, on a Manta, an A5X and a Nomad. [[FEAT-0017-Tone-Fill-On-A-Nomad-And-An-A5X]] checked these tablets upright only, because sideways was not wanted then. Edwin changed that on 2026-12-30, for all the plugins.

## Scope
- [[TASK-0117-Check-And-Mend-The-Pages-On-A-Tablet-Held-Sideways]]: lay out every page in the three windows turned sideways, and mend what cannot be reached or used.
- [[TASK-0118-Every-List-Stands-At-The-Right-Place]]: every page opens at its top, and going back shows the page before where it was left.

Out of scope: another arrangement of a page, such as the sample beside the rows. Edwin put that off to a later release on 2026-12-30 ([[FEAT-0019-A-Sideways-Layout-With-The-Sample-Beside-The-Rows]]).

## Acceptance
- [x] In windows of 1365 × 1024 (Manta), 1325 × 994 (A5X) and 998 × 749 units (Nomad), every row of every page can be reached, and nothing passes the right edge or lies over something else.
- [x] A tablet that is turned while the plugin is loaded still gets whole pages, both ways round. An open drop-down list is the exception, see below.
- [x] A fill on a page of 2560 × 1920 and of 1872 × 1404 pixels is worked out from that page's own size.
- [x] Upright, no page is laid out differently than before.
- [ ] A page opened from a row starts at its top, and going back shows the page before where the user left it.
- [ ] Edwin has used Tone Fill sideways on the Manta.

## Verification
- `npm test`, 2026-12-30: 23 suites and 1227 tests, 0 failed. The type check and the lint are clean.
- One fault was found and mended: the sample boxes were too large after a Nomad or an A5X was turned from sideways to upright. The heights left for the rows are in [[TASK-0117-Check-And-Mend-The-Pages-On-A-Tablet-Held-Sideways]].
- The layout in the tests is an estimate. Nobody has used Tone Fill sideways on a tablet.

## Open
- **A drop-down list that is open while the tablet is turned** can be drawn outside the screen. The fault is in `src/DropDown.tsx`, a file shared with the other plugins, and is mended where that file is written first, in Drawing Guides.
