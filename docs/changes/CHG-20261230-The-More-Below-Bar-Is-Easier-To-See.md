---
type: "[[change]]"
id: CHG-20261230-The-More-Below-Bar-Is-Easier-To-See
title: "The More below bar is easier to see"
status: merged
owner: user:edwin
created: 2026-12-30
updated: 2026-12-30
source: ["Edwin, 2026-12-30, passed on by the Comic Panels session: \"can we update all plugins to use this new More below option?\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0116-The-More-Below-Bar-Has-Bold-Text-In-The-Middle]]"]
---

# The More below bar is easier to see

## Summary
The bar "▼ More below" now has bold text in its middle, under a line twice as thick as before. It shows at the foot of a list while a row is hidden under it. It is in the code, and in no build yet: the published 1.1.0 has the old bar.

## What a user sees
- "▼ More below" stands in the middle in bold letters, no longer at the left in normal ones.
- The size of the text, the height of the bar and the moments when it shows are the same.

## Verification
- [[TST-0001-Unit-Tests]]: 1165 tests, 0 failed.
- Not seen on the tablet yet.

## Impact
Edwin's other plugins copy `src/ListWindow.tsx` from this repo.
