---
type: "[[feature]]"
id: FEAT-0017
title: "Tone Fill works on a Nomad and an A5X"
status: doing
phase:
owner: user:edwin
created: 2026-12-29
updated: 2026-12-29
source: ["Edwin, 2026-12-29, 19:01, said in the Comic Panels session and passed on by it: \"Can you make sure none of the other plugins would have issues when running them on the nomad (or A5X)?\""]
goal: "Someone with a smaller Supernote can reach every setting of Tone Fill and gets the same fill as on Edwin's tablet."
requirements: []
tasks: ["[[TASK-0113-Check-And-Mend-The-Pages-On-A-Smaller-Supernote]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
related: ["[[TASK-0112-The-Band-Has-Room-For-Two-Lines]]", "[[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]]"]
---

# Tone Fill works on a Nomad and an A5X

## Goal
Someone with a Nomad or an A5X can use every page of Tone Fill. Both have a smaller screen than Edwin's A5 X2, and pages of 1404 × 1872 pixels.

## Scope
- [[TASK-0113-Check-And-Mend-The-Pages-On-A-Smaller-Supernote]]: go through the checklist for a smaller Supernote, and mend what is wrong.

Out of scope: a tablet held sideways ("There is no need to consider sideways for these pages", Edwin, 2026-12-29), and smaller text or buttons. On a smaller screen a page may scroll (Edwin, 2026-12-17).

## Acceptance
- [x] At 749 × 998 units (Nomad) and 994 × 1325 (A5X), upright, every row of every page can be reached, and nothing passes the right edge or lies over something else.
- [x] A fill on a page of 1404 × 1872 pixels is worked out from that page's own size.
- [x] At 1024 × 1365 units (A5 X2) no page is laid out differently than before, except for a fault that is named in the task.

Edwin has neither tablet, so this is checked in tests on the Mac. What only a real Nomad or A5X can show is listed in the task.

## Verification
- `npm test`, 2026-12-29: 23 suites and 1142 tests, 0 failed. The type check and the lint are clean.
- No fault was found, so no code of the plugin changed. The new test file `__tests__/smaller-screens.test.tsx` lays out every page at the three windows.
- The layout in that test is an estimate, compared with a screenshot of Edwin's A5 X2 in [[TASK-0113-Check-And-Mend-The-Pages-On-A-Smaller-Supernote]]. Nobody has run Tone Fill on a Nomad or an A5X.
