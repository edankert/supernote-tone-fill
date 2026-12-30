---
type: "[[change]]"
id: CHG-20261230-The-Sample-Fits-After-The-Tablet-Is-Turned
title: "The sample fits after the tablet is turned"
status: merged
owner: user:edwin
created: 2026-12-30
updated: 2026-12-30
source: ["Edwin, 2026-12-30, said in the Comic Panels session, read in REF-0009 of supernote-plugins-common: \"We need to support both orientations\" and \"Also the settings pages all need to support landscape as well. (which means that more will need to support the more below message)\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0117-Check-And-Mend-The-Pages-On-A-Tablet-Held-Sideways]]"]
---

# The sample fits after the tablet is turned

## Summary
The two sample boxes now have the same size however the tablet is held. Before, a Nomad or an A5X that was turned from sideways to upright while Tone Fill was loaded got boxes too large for the screen, and the word "Sample" had no room. It is in the code, and in no build yet: the published 1.1.0 has the fault.

## What a user sees
- Upright, nothing changes.
- Sideways, the boxes on a Nomad and an A5X are a little smaller, so more of the settings shows.

## Verification
- [[TST-0001-Unit-Tests]]: 1227 tests, 0 failed.
- Tested in an estimated layout on the Mac only, not on a tablet.

## Impact
None outside Tone Fill.
