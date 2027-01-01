---
type: "[[plan]]"
title: "Shadows and the light plan"
status: done
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Chat, 2026-12-13, on kinds of shadow and light", "Chat, 2026-12-13, on the core shadow", "Chat, 2026-12-13, on how the light arrow works", "Chat, 2026-12-13, on the arrow already in the settings", "Chat, 2026-12-13, on a light at top left beside an Outline fade", "Chat, 2026-12-13, after the revised suggestion"]
implements: ["[[FEAT-0004-Shadows-And-The-Light]]"]
related: []
---

# Shadows and the light plan

## Delivery sequence
1. The shadow's profile in `src/tone.ts` ([[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]]): Reach, Boundary and Core for Lit with an arrow, Lit with Front and Edge tone's band, and what each pattern draws with them. No screen yet; unit tests and pictures show it.
2. Edge tone reads the light ([[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]]), in `src/tone.ts`: the light replaces Side, Front replaces Both, and the Cast shadow is new. It builds on the profile of step 1.
3. The screen ([[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]]): the light and its pad, the Fade page without Outline and with three new rows, Edge tone's Shadow page and row, the texts, what is remembered, and the notes and README that describe them. It needs the maths of steps 1 and 2.

The coordinator makes a build at the close-out of each task with `npm run build:plugin`, copies it with `npm run install:device`, and tells the owner the version. Steps 1 and 2 change nothing the owner can see on the screen, so their builds draw as build 0.1.10 did. Only after step 3 can the owner try the feature on the Supernote ([[TST-0005-Shadows-And-The-Light-On-Device]]).

## Dependencies
- **Hard:** each step depends on the one before.
- **Soft:** the device runs of [[FEAT-0001-Tone-Fill-First-Version]], [[FEAT-0002-Line-Styles]] and [[FEAT-0003-Edge-Tone]]. The yes of 2026-12-13 starts this work without them. Step 3 rewrites the steps of their device tests that name Outline, Side, Both or the Lit arrow, so those tests match the build they will run on.

## Open questions
None that block the work. Two questions for the owner are on [[FEAT-0004-Shadows-And-The-Light]], "Open questions for the owner": how far Edge tone's band reaches with Soft and Core on, and whether Replace should leave tone of the other shadow kind alone. The core's numbers (0.68, 0.48, 0.5, 1.25) are the brief's; the owner tunes them on the device.
