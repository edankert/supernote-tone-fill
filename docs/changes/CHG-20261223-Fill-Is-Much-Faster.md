---
type: "[[change]]"
id: CHG-20261223-Fill-Is-Much-Faster
title: "Fill is much faster"
status: merged
owner: user:edwin
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-23: \"yes, Fill itself should be faster too ... can we not read the page with kotlin as well?\""]
commit: "8818f8a"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0014-Fill-Is-Much-Faster]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]", "[[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]]", "[[TASK-0099-A-New-Shape-Fills-Without-Reading-The-Page]]", "[[TASK-0105-The-Findings-Of-The-Faster-Fill-Review]]"]
---

# Fill is much faster

## Summary
A large fill with Replace takes about 20 seconds, where it took 35. The work was spread over builds 1.0.11 to 1.0.31. This note was written afterwards, when the feature closed.

## What a user sees
- **Fill and Replace finish sooner.** The first goal was 15 seconds. It was not met, and Edwin said on 2026-12-24: "Replace is fast enough".
- **The tone looks the same**, handwriting stays, and undo still works.

## What changed inside
- The plugin's own Kotlin code makes the strokes and writes the sticker (the file that puts all marks on the page at once). JavaScript still does it when Kotlin fails.
- Replace looks only at what its lasso holds, and no longer reads the whole page. A mark of old tone that the lasso misses stays on the page.

## Verification
- [[TST-0012-Faster-Fill-On-Device]] on 1.0.27, 2026-12-24, and one fill and one Replace on 1.0.31, 2026-12-28.
- [[TST-0001-Unit-Tests]] and the Kotlin tests.
- One review round, on the feature note. Approved on 2026-12-28.

## Impact
The plugin calls a class of the library that is not documented for plugins, recorded in [[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]].
