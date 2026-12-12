---
type: "[[change]]"
id: CHG-20261212-Tidy-The-Main-Screen
title: "The main screen has a Sample row, Change buttons, one progress bar and a measured fill time"
status: merged
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, after trying build 0.1.3: \"Can you move the \\\"found ...\\\" to the top of the screen, remove the last fill info ... Can we remove the Cancel option (x is enough) ...\"","Edwin, 2026-12-12: \"The estimate for the rendering is totally wrong for the sample :)\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0007-Tidy-The-Main-Screen]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]"]
---

# The main screen has a Sample row, Change buttons, one progress bar and a measured fill time

## Summary
The Tone fill screen is laid out again, and its time estimate now rests on a measured fill. The "Found ..." line stands directly under the title bar, and the "Last fill" line is gone. The sample is a row like the others: "Sample" and a line of text at the left, the sample at the right at the width of the buttons column (780 x 140 page pixels), on the main screen and on the Tone and Fade pages. The Tone and Fade rows have a line of text, a "Change" button, and their settings as named values under the button. There is no Cancel button, and Fill runs across the full width. One bar of 20 squares shows the whole fill; during drawing a clock moves it, because the device draws all marks in one call. The cost line uses 3 s plus 0.066 s a mark, measured on the device (it was a guess of 0.15 s a mark), and on the Tone and Fade pages it stands under the rows and starts with "This fill:". Build 0.1.4 (versionCode 4) holds the change.

## Impact
- The Tone fill screen: see [[FEAT-0001-Tone-Fill-First-Version]], "The screen". The plugin has no `SUR-*` surface notes.
- The cost line now reads shorter times than before: the fill timed on 2026-12-12 (800 marks) took 55.8 s, where the old guess said 120 s. The figure is on [[RISK-0001-A-Fill-May-Take-Too-Long]], "Measured".
- The tone maths and the device calls do not change.

## Acceptance checks reopened
- [[TST-0002-Tone-Fill-On-Device]], steps 3 and 19: the progress bar during a fill, and the layout. TST-0002 stays `draft`; nothing of this change has run on a Supernote.

## Unknowns
- Whether the named values fit on one line under the button.
- Whether the screen stays quick with the wider sample (97 boxes at the start, about 1,035 with fine dots, 2,294 at the most). `SAMPLE_HEIGHT_PX` in `src/plan.ts` makes it lower.
- Whether the clock that moves the bar runs while the device draws. If not, the bar stands at 20 % during drawing.
- The time per mark rests on one fill.

## Risk
No new dependency, setting outside the screen, path or permission. None applies.

## Documentation Coverage (All Types Considered)
- features: updated ([[FEAT-0001-Tone-Fill-First-Version]])
- requirements: not-applicable
- tasks: [[TASK-0007-Tidy-The-Main-Screen]] done
- issues: not-applicable
- tests: updated ([[TST-0001-Unit-Tests]] evidence, [[TST-0002-Tone-Fill-On-Device]] steps)
- workflows: not-applicable
- decisions: not-applicable
- risks: updated ([[RISK-0001-A-Fill-May-Take-Too-Long]])
- changes: new (this note)
- snapshot: updated
