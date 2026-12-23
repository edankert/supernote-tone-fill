---
type: "[[task]]"
id: TASK-0096
title: "The findings of the review of the new look are fixed"
status: done
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-23
source: ["The independent review of FEAT-0015, round 1, 2026-12-23"]
parent: "[[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]]"
effort: "S"
due: ""
depends: ["[[TASK-0092-The-New-Title-Bar-And-The-Message-Band]]", "[[TASK-0093-The-Question-Mark-And-The-Help-Page]]"]
blocks: []
related: []
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The findings of the review of the new look are fixed

A tap on "Cancel" in the same moment as a tap on "Fill" can no longer close the screen while a fill starts. Two guards that already worked get a test, so that a later change can't take them away unseen.

## Definition of Done
- [x] "Cancel" does nothing from the moment a fill starts, also before it turns grey.
- [x] A test fails when a second tap on "Fill" in the same moment starts a second fill, and when "Cancel" then closes the screen. Each guard was taken away once and the test failed.
- [x] A test fails when the help page's pictures are worked out before the page is opened. Tried the same way.
- [x] FEAT-0015 has acceptance criteria and names TST-0001; TST-0001 names FEAT-0015 and the right number of suites.
- [x] The record of TST-0013 says that step 6 was not walked as written.
- [x] A build with these fixes and the new help picture is in `MyStyle`. Evidence: 1.0.24 (versionCode 43), md5 `bcd28b65b87961f83c9be3f6e311c314` on both, 2026-12-23.

## Outcome
Every fix is in build 1.0.24, except the last change to a test, which came after it. What still waits is on [[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]], "What is left".
