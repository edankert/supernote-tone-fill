---
type: "[[change]]"
id: CHG-20261212-Solid-Pattern-And-White-Shade
title: "The Tone page has a Solid pattern and a White shade"
status: merged
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"add a solid fill and a white shade (how does this manifest itself?) ...\""]
commit: "5fe1251fedeae2044f06e91a9e226a525e90a8bc"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0009-Solid-Pattern-And-White-Shade]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# The Tone page has a Solid pattern and a White shade

## Summary
The Tone page now offers a fourth pattern, Solid, and a fourth shade, White. Solid covers the area evenly with horizontal lines 4 px wide and 3 px apart, so neighbouring lines overlap and no paper shows. White uses pen colour 254. Build 0.1.5 (versionCode 5) holds the change.

## What Solid does
- Angle, Density and Size do not apply, so those rows are greyed out on the Tone page. The Fade does not apply either: on the main screen the Fade row is greyed out, does not open, and reads "A solid tone has no fade." The fade settings are kept and come back when the pattern changes. The Tone row shows only Pattern and Shade.
- A solid tone that fades is still possible: Lines at 100 % with a fade.
- A solid fill is many lines. An area 312 x 280 px gets 93 lines, about 9 seconds by the cost line.
- The last line may sit closer than 3 px to the one above, so the bottom edge of the area is covered.
- Where the area is narrower than about 5 px no line fits, so a sharp tip of the outline can stay unfilled.

## What White does
- White ink is opaque. It covers what was drawn before it on the same layer, and everything on layers below. On empty paper it shows nothing.
- Solid white blanks out an area. White lines or dots over a dark or grey area cut a light pattern into it.
- White tone stops at the edge of the outline's ink. Black and grey tone reach one cell (2 px) under the ink so no paper shows, but white there would make the outline thinner. The screen finds the area again when the shade changes to or from White.
- The sample draws white marks on a grey ground (#9d9d9d), because white on white shows nothing.
- With White the Layer row says "White covers the ink on layers below it. Keep this layer above the drawing it covers." For other shades the text is as before.
- The Pattern row has four buttons and the Shade row four squares, the white one with a border. A row may wrap to a second line.

## Impact
- The Tone page (Pattern and Shade rows, greyed rows), the main screen's Fade, Tone and Layer rows, and the Sample row. The plugin has no `SUR-*` surface notes.
- A fill with Solid takes longer than most patterns; the cost line shows it before the fill ([[RISK-0001-A-Fill-May-Take-Too-Long]]).
- Marks drawn in white carry the `tone-fill` tag, so Replace removes them too ([[CHG-20261212-Replace-Removes-Only-Tagged-Tone]]).

## Unknowns
- Whether pen colour 254 draws opaque white on the device. It is on [[RISK-0002-Device-Calls-Not-Yet-Run]].
- How the four buttons and the squares fit the screen. Steps 21 to 24 of [[TST-0002-Tone-Fill-On-Device]] check this.

## Acceptance checks reopened
- [[TST-0002-Tone-Fill-On-Device]], steps 5 and 19 (the Tone page and the sample) and steps 21 to 24. TST-0002 stays `draft`; nothing of this change has run on a Supernote.

## Risk
One unproven device fact (pen colour 254), recorded on [[RISK-0002-Device-Calls-Not-Yet-Run]]. No new dependency, setting outside the screen, path or permission.

## Documentation Coverage (All Types Considered)
- features: updated ([[FEAT-0001-Tone-Fill-First-Version]])
- requirements: not-applicable
- tasks: [[TASK-0009-Solid-Pattern-And-White-Shade]] done
- issues: not-applicable
- tests: updated ([[TST-0001-Unit-Tests]] evidence, [[TST-0002-Tone-Fill-On-Device]] steps)
- workflows: not-applicable
- decisions: not-applicable
- risks: updated ([[RISK-0002-Device-Calls-Not-Yet-Run]])
- changes: new (this note)
- snapshot: updated
