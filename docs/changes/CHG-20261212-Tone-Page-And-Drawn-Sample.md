---
type: "[[change]]"
id: CHG-20261212-Tone-Page-And-Drawn-Sample
title: "A Tone page, a drawn sample of the tone, and sub-pages that only go back"
status: merged
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, after trying build 0.1.2: \"There is a couple of issues with the tones fill screen, it is still too big (so I would suggest we also create a separate screen/dialog to set the Tone (Pattern/Angle/Density/Size/Shade).\"","Edwin, 2026-12-12: \"I like the idea of a drawn sample, this sounds more user friendly can you implement this first for me to evaluate?\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0006-Tone-Page-And-Named-Values]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# A Tone page, a drawn sample of the tone, and sub-pages that only go back

## Summary
The Tone fill screen has six rows where it had ten, and it shows a drawn sample of the tone. Pattern, Angle, Density, Size and Shade moved to a Tone page, opened from a Tone row. The main screen, the Tone page and the Fade page draw a sample, 480 x 160 page pixels at real size, from the same marks a fill draws. The Tone, Fade and Layer pages have a back arrow and no close button, so the arrow no longer cancels the whole fill by mistake. They have no Fill or Cancel button; each change applies at once. The Tone and Fade rows show their settings as named values. Build 0.1.3 (versionCode 3) holds the change.

## Impact
- The Tone fill screen: the five tone rows left the main screen, the Tone row was added, and the sample sits under the title bar. The Tone and Fade pages show the cost line beside the sample. The plugin has no `SUR-*` surface notes; the screen is described on [[FEAT-0001-Tone-Fill-First-Version]], "The screen".
- The Direction pad's screen-reader words changed from "Up left" to "Top left" and so on.

## Acceptance checks reopened
- [[TST-0002-Tone-Fill-On-Device]], steps 4 to 7 and 14 are reworded and step 19 is new. TST-0002 stays `draft`; nothing of this change has run on a Supernote.

## Unknowns
- Whether the six rows fit without scrolling.
- Whether the sample's thin slanted boxes draw cleanly on the e-ink screen.
- Whether the screen stays quick with up to 1,455 boxes. If not, `SAMPLE_WIDTH_PX` and `SAMPLE_HEIGHT_PX` in `src/plan.ts` make the sample smaller.

## Risk
No new dependency, setting outside the screen, path or permission. None applies.

## Documentation Coverage (All Types Considered)
- features: updated ([[FEAT-0001-Tone-Fill-First-Version]])
- requirements: not-applicable
- tasks: [[TASK-0006-Tone-Page-And-Named-Values]] done
- issues: not-applicable
- tests: updated ([[TST-0001-Unit-Tests]] evidence, [[TST-0002-Tone-Fill-On-Device]] steps)
- workflows: not-applicable
- decisions: not-applicable
- risks: not-applicable
- changes: new (this note)
- snapshot: updated
