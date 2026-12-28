---
type: "[[change]]"
id: CHG-20261228-The-Undo-Warning-Has-A-Triangle
title: "The warning about undo has a triangle and bold text"
status: merged
owner: user:edwin
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-28, passed on by the Comic Panels session: \"make sure this new warning message is communicated to the other plugins and implemented there as well in the same way\""]
commit: "ef3fbcd"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0110-A-Warning-Has-A-Triangle-And-Bold-Text]]"]
---

# The warning about undo has a triangle and bold text

## Summary
Since build 1.0.32 the warning "Your outline is on the tone layer. Replacing the tone can't be undone." stands on the first line under the title bar. It is bold, with a black triangle with "!" in front. Before, it was an ordinary line under the cost.

## What a user sees
- What was found and the cost stand under the warning.
- The warning goes away when "Old tone" is set to Keep. It does not show during a fill.
- No other message looks different.

## Verification
- [[TST-0001-Unit-Tests]]: 1114 tests, 0 failed.
- Edwin on the tablet, build 1.0.32: "the warning shows as described".

## Impact
`src/Look.tsx` is a copy shared with Edwin's other plugins, and was copied again for this.
