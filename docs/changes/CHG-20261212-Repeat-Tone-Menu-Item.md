---
type: "[[change]]"
id: CHG-20261212-Repeat-Tone-Menu-Item
title: "The lasso menu has a second item, Repeat tone"
status: merged
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12: \"... Also add a menu option which uses the last picked tone and does not bring up the dialog if this is possible? ...\""]
commit: "12dc655fa6bc3145bcc9efee9709e710d116fbb7"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0010-Repeat-Tone-Menu-Item]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# The lasso menu has a second item, Repeat tone

## Summary
The lasso menu now has two items. "Repeat tone" (button id 101) fills the lassoed outline with the tone picked last, without showing the settings. A small page shows the tone, the "Found ..." line, the cost line and the progress bar while it draws, and closes by itself when the fill is done. The page exists because the SDK has no small dialog, only no screen or a full screen, and a fill takes about half a minute. Build 0.1.5 (versionCode 5) holds the change.

## What "last picked" means
It is the settings the main screen would open with: the tone, the fade, the layer, Old tone, Close gaps and Inner shapes. Every change on the screen and every fill is remembered, in memory only. The Supernote restarts the plugin now and then, and the SDK has no call to save a file, so the tone is forgotten at a restart.

## What the user sees
- With a tone picked since the plugin started, Repeat tone shows the progress page, fills once by itself, and closes.
- With nothing picked since the plugin started, Repeat tone opens the main settings screen, with the line "No tone was picked yet. Repeat tone will use what you choose here."
- When the fill cannot start or fails (an open outline, more than 3,000 marks, no layer to fill on, a device error), the page shows the main screen's message, a "Settings" button that opens the main screen with the same outline, and ✕. The page does not close by itself then. The message "Could not find the layer to fill on. Choose one in Settings." is new, for the case where the remembered layer cannot be found or made.
- A fill with Replace on the outline's own layer is safe without the settings, because Replace removes only tagged tone ([[CHG-20261212-Replace-Removes-Only-Tagged-Tone]]).

## Impact
- The lasso menu: a second item with the same icon. The plugin has no `SUR-*` surface notes.
- A new page, the Repeat tone page, and a new line on the main screen.
- The tone maths and the device calls do not change.

## Unknowns
- Whether the page starts its fill exactly once and closes on its own on the device. Steps 25 to 27 of [[TST-0002-Tone-Fill-On-Device]] check this.

## Acceptance checks reopened
- [[TST-0002-Tone-Fill-On-Device]], step 1 (the lasso menu has two items) and steps 25 to 27. TST-0002 stays `draft`; nothing of this change has run on a Supernote.

## Risk
A second menu item. No new dependency, setting outside the screen, path or permission. The fill time is as before ([[RISK-0001-A-Fill-May-Take-Too-Long]]). None applies.

## Documentation Coverage (All Types Considered)
- features: updated ([[FEAT-0001-Tone-Fill-First-Version]])
- requirements: not-applicable
- tasks: [[TASK-0010-Repeat-Tone-Menu-Item]] done
- issues: not-applicable
- tests: updated ([[TST-0001-Unit-Tests]] evidence, [[TST-0002-Tone-Fill-On-Device]] steps)
- workflows: not-applicable
- decisions: not-applicable
- risks: updated ([[RISK-0002-Device-Calls-Not-Yet-Run]])
- changes: new (this note)
- snapshot: updated
