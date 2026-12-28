---
type: "[[change]]"
id: CHG-20261218-Edge-Tone-And-Shape-Tone-Answer-In-Seconds
title: "Edge tone and Shape tone show their tone within seconds"
status: merged
owner: user:edwin
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues.\""]
commit: "e7a3847"
pr: ""
impacts: []
platforms: []
issues: ["[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]"]
features: ["[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0052-The-Closed-Area-Search-In-Kotlin]]", "[[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]", "[[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]", "[[TASK-0106-The-Findings-Of-The-Native-Code-Review]]"]
---

# Edge tone and Shape tone show their tone within seconds

## Summary
Edge tone finds the strip beside a page-long line in about 2 seconds, where it took 29.5. This is so since build 1.0.1 (2026-12-18). This note was written afterwards, when the feature closed.

## What a user sees
- **Edge tone** on a line of 2,005 points: 1.7 to 2.5 s.
- **Shape tone**, a tap on Close gaps or Inner shapes: under half a second to find the area. The first one after the plugin loads takes about 0.7 s, which Edwin accepted.
- **Taps work meanwhile.** "Cancel" closes the screen at once.

## What changed inside
The plugin has a small part of its own in Kotlin, the file `app.npk` in the package. It searches the area and, since 1.0.11 and 1.0.21, works out the lines too. When it fails, JavaScript does the same work, more slowly. A build without this part stops with an error.

## Verification
- [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]] on 1.0.27 and 1.0.31.
- [[TST-0001-Unit-Tests]] and the Kotlin tests, which share their test cases.
- Two review rounds, on the feature note. Approved on 2026-12-28.

## Impact
The Supernote must keep loading the Kotlin part, recorded in [[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]].
