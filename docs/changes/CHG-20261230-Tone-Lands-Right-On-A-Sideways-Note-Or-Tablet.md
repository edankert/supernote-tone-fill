---
type: "[[change]]"
id: CHG-20261230-Tone-Lands-Right-On-A-Sideways-Note-Or-Tablet
title: "Tone lands at its size and place on a sideways note or tablet"
status: merged
owner: user:edwin
created: 2026-12-30
updated: 2026-12-30
source: ["The Drawing Guides session, 2026-12-30, on what Edwin saw in that plugin on the Manta"]
commit: "f9dac6f"
pr: ""
impacts: []
platforms: []
issues: ["[[ISS-0008-Tone-Lands-Wrong-When-The-Note-Or-The-Tablet-Is-Sideways]]"]
features: ["[[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0121-Tone-Lands-Right-However-Note-And-Tablet-Are-Held]]"]
---

# Tone lands at its size and place on a sideways note or tablet

## Summary
A fill now has its right size and lies inside its outline, whichever way the note and the tablet are held. Before, the tone came out at three quarters of its size when the tablet was held the other way from the note, and wide tone landed too far to the right on a sideways note. It is in build 1.1.2, which is on Edwin's Manta only. The published 1.1.0 does not have it.

## What a user sees
- The tone fits the outline on an upright and on a sideways note, with the tablet held either way.
- Nothing changes with an upright note on an upright tablet.
- When Replace takes neighbouring tone along with the tablet held the other way, that tone can shift by up to 2 pixels each time.

## Verification
- [[TST-0001-Unit-Tests]]: 1425 tests, 0 failed.
- Edwin tried build 1.1.2 on the Manta on 2026-12-30: "done, all checked and they all work". Nobody has tried it on an A5X or a Nomad.
