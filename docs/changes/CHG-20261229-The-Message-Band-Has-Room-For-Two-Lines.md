---
type: "[[change]]"
id: CHG-20261229-The-Message-Band-Has-Room-For-Two-Lines
title: "The message band has room for two lines"
status: merged
owner: user:edwin
created: 2026-12-29
updated: 2026-12-29
source: ["Edwin, 2026-12-29, passed on by the Comic Panels session: \"use two lines in the other plugins too\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0112-The-Band-Has-Room-For-Two-Lines]]"]
---

# The message band has room for two lines

## Summary
The white band under the title bar is now always at least two lines high. The rows under it no longer move down when a warning or a second line appears. It is in the code, and in no build yet: the published 1.1.0 has a band of one line.

## What a user sees
- An empty band and a band with one line have the same height as one with two lines.
- A longer message still makes the band higher, so nothing is cut off.
- The rows under the band have 26 less in height; they scroll.

## Verification
- [[TST-0001-Unit-Tests]]: 1121 tests, 0 failed.
- Not seen on the tablet yet.

## Impact
`src/Look.tsx` is a copy shared with Edwin's other plugins, and was copied again for this.
