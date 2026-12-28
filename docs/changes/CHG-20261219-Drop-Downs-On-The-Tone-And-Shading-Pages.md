---
type: "[[change]]"
id: CHG-20261219-Drop-Downs-On-The-Tone-And-Shading-Pages
title: "Preset, Pattern, Angle and Reach are drop-downs"
status: merged
owner: user:edwin
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-19: \"Give the \"More below\" bar its top line, then copy src/DropDown.tsx and its test from supernote-composition-guides and use it for Preset, Pattern, Angle and Reach.\""]
commit: "b8fb15f"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0065-A-Black-Line-Along-The-Top-Of-The-More-Below-Bar]]", "[[TASK-0066-Drop-Downs-For-Preset-Pattern-Angle-And-Reach]]", "[[TASK-0108-The-Findings-Of-The-Drop-Down-Review]]"]
---

# Preset, Pattern, Angle and Reach are drop-downs

## Summary
Since build 1.0.3 (2026-12-19) these four rows show one box with the chosen value, and a tap opens the list of choices. Before, each choice was a button. This note was written afterwards, when the feature closed.

## What a user sees
- **A pick takes two taps** instead of one, and the row is one box high.
- **The Preset box is empty** after Hand or "Toward the light" is changed by hand.
- **"▼ More below"**, where a page is longer than the screen, has a black line along its top.
- **From the next build** the text of the Preset row no longer says "one tap".

## Verification
- [[TST-0001-Unit-Tests]], with tests that pick from each list on the real pages since 2026-12-28.
- Steps 1 to 9 of [[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]] on 1.0.27, 2026-12-24. The line over "▼ More below" was not seen on a tablet; Edwin said "no" to the smaller screen size for it.
- Two review rounds, on the feature note. Approved on 2026-12-28.

## Impact
`src/DropDown.tsx` is a copy shared with Edwin's other plugins. `__tests__/shared-files.test.ts` fails when it changes here.
