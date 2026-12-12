---
type: "[[change]]"
id: CHG-20261212-More-Fades-On-A-Fade-Page
title: "The Fade row opens a Fade page with corners, mirrored and round fades and a Fade to density"
status: merged
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, after the first run on his Supernote: \"It all works extremely well, The only thing I think we need is to allow for top left, top right, bottom left and bottom right (diagonal) as options for the fading.\""]
commit: ""
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0005-More-Fades-On-A-Fade-Page]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]"]
---

# The Fade row opens a Fade page with corners, mirrored and round fades and a Fade to density

## Summary
The Fade row on the Tone fill screen no longer has five buttons. Tapping it opens a Fade page with four rows: Shape (None, Straight, Mirrored, Round), Direction (eight arrows on a 3 × 3 pad), Fades toward (Edges, Middle) and Fade to (0 to 100 %). A fade can now run toward a corner, both ways from the middle line, or as an ellipse about the middle, and it can end at a density other than nothing. The four old fades (Left, Right, Up, Down ending at nothing) give exactly the same marks as before; 2,880 cases were compared old against new. Build 0.1.2 holds the change.

## Impact
- The Tone fill screen: the Fade row now shows the fade in words and opens the Fade page instead of showing five buttons. The Fade page is new and has the same cost line and Fill and Cancel buttons as the main screen. The plugin has no `SUR-*` surface notes, so no screen id links here; the screen is described on [[FEAT-0001-Tone-Fill-First-Version]], "The screen".

## Acceptance checks reopened
- [[TST-0002-Tone-Fill-On-Device]], step 7 is reworded, and steps 14 to 18 are new. TST-0002 stays `draft`; nothing of this change has run on a Supernote.

## Unknowns
- Whether the Supernote's font shows all eight arrows. If one is missing, the pad gets words in its place.
- Lines in a round fade are cut off in rings and look sparser than dots on the Mac picture (`docs/images/fades.png`). To be judged on the device.

## Risk
A mirrored or round fade toward the middle cuts each line in two, so such a fill has more marks. The cost line shows the count before the fill. A line was added to [[RISK-0001-A-Fill-May-Take-Too-Long]].

## Documentation Coverage (All Types Considered)
- features: updated ([[FEAT-0001-Tone-Fill-First-Version]])
- requirements: not-applicable
- tasks: [[TASK-0005-More-Fades-On-A-Fade-Page]] done
- issues: not-applicable
- tests: updated ([[TST-0001-Unit-Tests]] evidence, [[TST-0002-Tone-Fill-On-Device]] steps)
- workflows: not-applicable
- decisions: not-applicable
- risks: updated ([[RISK-0001-A-Fill-May-Take-Too-Long]])
- changes: new (this note)
- snapshot: updated
