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
tasks: ["[[TASK-0117-Check-And-Mend-The-Pages-On-A-Tablet-Held-Sideways]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
related: ["[[FEAT-0017-Tone-Fill-On-A-Nomad-And-An-A5X]]", "[[TASK-0116-The-More-Below-Bar-Has-Bold-Text-In-The-Middle]]"]
---

# Tone Fill works on a tablet held sideways

## Goal
Someone who turns the tablet on its side can use every page of Tone Fill, on a Manta, an A5X and a Nomad. [[FEAT-0017-Tone-Fill-On-A-Nomad-And-An-A5X]] checked these tablets upright only, because sideways was not wanted then. Edwin changed that on 2026-12-30, for all the plugins.

## Scope
- [[TASK-0117-Check-And-Mend-The-Pages-On-A-Tablet-Held-Sideways]]: lay out every page in the three windows turned sideways, and mend what cannot be reached or used.

Out of scope: another arrangement of a page, such as the sample beside the rows. If the check shows that a page needs one, Edwin decides.

## Acceptance
- [ ] In windows of 1365 × 1024 (Manta), 1325 × 994 (A5X) and 998 × 749 units (Nomad), every row of every page can be reached, and nothing passes the right edge or lies over something else.
- [ ] A tablet that is turned while the plugin is loaded still gets whole pages, both ways round.
- [ ] A fill on a page of 2560 × 1920 and of 1872 × 1404 pixels is worked out from that page's own size.
- [ ] Upright, no page is laid out differently than before.
- [ ] Edwin has used Tone Fill sideways on the Manta.
