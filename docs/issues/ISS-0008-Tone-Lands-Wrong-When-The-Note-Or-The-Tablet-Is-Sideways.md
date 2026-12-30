---
type: "[[issue]]"
id: ISS-0008
title: "Tone comes out small or in the wrong place when the note or the tablet is sideways"
status: fixed
phase:
owner: agent:claude
created: 2026-12-30
updated: 2026-12-30
source: ["The Drawing Guides session, 2026-12-30, on what Edwin saw with Drawing Guides 2.0.1 and 2.0.4 on the Manta; the facts are in supernote-plugins-common, docs/reference/REF-0004"]
reported_by: "agent"
question: ""
severity: high
component: "src/plan.ts (boxFor), src/supernote.ts"
related: ["[[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
tasks: ["[[TASK-0121]]"]
---

# Tone comes out small or in the wrong place when the note or the tablet is sideways

## Problem
Tone Fill puts its marks on the page as one sticker and then moves the sticker's selection box to the right place. Two things go wrong with such a box, seen in Drawing Guides on the Manta. Tone Fill places its sticker with the same sum, so it should have both faults. Nobody had seen them in Tone Fill when this was written.

1. **The tablet is held the other way from the note.** The Supernote makes the whole sticker smaller: marks, pen width and box come out at three quarters of their size. That happens with a sideways note on an upright tablet, and with an upright note on a sideways tablet. `boxFor` keeps the size of the box, so the tone would stay small, in the middle of the outline.
2. **The note is sideways, and the tone is wider than the short side of the page** (1920 pixels on the Manta). The box is measured too narrow. `boxFor` puts its middle on the middle of the marks, so the tone would land too far to the right.

With an upright note on an upright tablet nothing is wrong. That is how Tone Fill has been tried until now.

## Which versions
The published 1.1.0 has the same `boxFor`, so it should have both faults too. No test in this repo shows them: the stand-in for the Supernote in `__tests__/draw.test.ts` always gives a box of the full size.

## What a user can do now
Undo the fill, hold the tablet the same way as the note, and fill again. That helps with the first fault only.

## The repair
Drawing Guides is writing one (its TASK-0180, `src/stickerPlace.ts`): compare the box with the known size of the marks, and ask `resizeLassoRect` for the full size in the right place. 
Its session reported on 2026-12-30 that Edwin saw the repair work on the Manta with Drawing Guides 2.0.5: the lines and the pen width grow back with the box. [[TASK-0121-Tone-Lands-Right-However-Note-And-Tablet-Are-Held]] brings it here. To check with it:
- An earlier note in `boxFor` says that resizing the box makes the marks about 2 % smaller. The repair has to be compared with that.
- Replace puts tone of neighbouring fills back in the same sticker, so those marks shrink and move with it.
- Dots and lines must have the right size and distance after the repair, not only the right outline.

## Fixed
[[TASK-0121-Tone-Lands-Right-However-Note-And-Tablet-Are-Held]] repairs both faults, in build 1.1.2. Edwin tried it on the Manta on 2026-12-30: "done, all checked and they all work". The published 1.1.0 still has both faults.
