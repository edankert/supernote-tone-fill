---
type: "[[change]]"
id: CHG-20261214-Background-Under-The-Shaded-Part-Only
title: "Shape tone's Tone page has a Covers row: the background under the whole shape, or under the shaded part only"
status: merged
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
source: ["Edwin, 2026-12-14: \"The background fills the whole shape is this correct, it probably is for the shape fill (although it might be a nice option, shade only)\"", "Edwin, 2026-12-14, cockpit card c1ac91cdd45f: \"Accept — option 1: Yes, add it (Recommended)\""]
commit: "f0e7187"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0037-A-Background-Under-The-Shaded-Part-Only]]", "[[TASK-0034-A-Background-Colour-Under-The-Marks]]", "[[TASK-0036-A-Background-Under-The-Band-Of-Edge-Tone]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]", "[[CHG-20261214-Edge-Tone-Background-And-The-Hold-Seen-Working]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# Shape tone's Tone page has a Covers row: the background under the whole shape, or under the shaded part only

## Summary
If you use build 0.1.17, Shape tone's Tone page has a new row, Covers, under Background. Nothing of build 0.1.17 has run on the Supernote: it is copied to `MyStyle` and waits to be tried. It holds everything of 0.1.16 too. The code is in commit f0e7187 ([[TASK-0037-A-Background-Under-The-Shaded-Part-Only]]); the build's version raise is committed with this note.

## What you see
The Covers row has two choices. "Whole shape" is the start and draws what was drawn before: the background colour under the whole lassoed shape. "Shade only" draws the background only where the chosen Shading gives any shade, and ends it in a hard edge where the shade ends. The lit part of the shape keeps the paper. Use it for a shadow drawn as one cut piece of grey with marks on it.

The row applies when a background is drawn (Background is not None and Pattern is not Solid) and Shading is Flat or Form. Otherwise it is greyed out and the background covers the whole shape. It is remembered with the other settings, and a preset neither sets nor clears it. The Tone row of the main screen adds ", shade only" after the colour when that will be drawn. "Shade only" draws fewer background marks than "Whole shape", so a fill gets no slower.

## Pictures

Made on the Mac by the plugin's own code, not on the Supernote. Rows: Flat and Form, each with the light at the top left and from the front, each with Boundary Soft and Hard. Columns: Dots and Lines, black on light grey and white on dark grey, each Whole shape then Shade only.

![Shape tone's background under the whole shape and under the shaded part only, for Flat and Form shading, Dots and Lines](../images/background-shade-only.png)

## What looks wrong in the picture
- With Boundary Hard, full-size dots sit at the edge and stick out past the grey by up to their radius. White dots on dark grey look bitten off where they cross onto the paper. With Soft the dots shrink to nothing there, so it does not show.
- Flat with a side light gives a clean straight edge. Form with a side light gives a lumpy edge with flat shelves, for example at the lower left of the ball, and a gap at the lower right corner of the rectangle where two shaded parts meet. That is the shape of the Form fade itself; the dots follow it too.
- Enlarged, the edge shows small scallops from the lines' round ends, 3 px apart. At true size they do not show.

## Not yet tried
Everything on the tablet: steps 51 and 52 of [[TST-0002-Tone-Fill-On-Device]] (Shape tone, Shading Flat, a grey background, Covers "Shade only"). Steps 49 and 50 of build 0.1.16 (Edge tone's background) are still untried too. With Soft and Core on, the background reaches 1.25 times the Reach, because that is where the shade ends; this departs from the task's step 4. Edwin is told about the dots and the lumpy edge; none of it blocks.

## Impact
- Shape tone's Tone page: one more row, Covers, under Background. The page already scrolls. The plugin has no `SUR-*` surface notes.
- Shape tone's main screen: the Tone row says ", shade only" when it applies. Edge tone is unchanged.
- No new dependency, permission, environment variable or path. Risk scan: none of the triggers applies. [[RISK-0002-Device-Calls-Not-Yet-Run]] gains one line: "Shade only" has not run on the tablet.

## Verification
- `npx jest --runInBand`: 538 tests, 0 failed (528 before). `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0. Recorded on [[TST-0001-Unit-Tests]].
- Build 0.1.17 (versionCode 17) was made with `npm run build:plugin` and copied with `npm run install:device` (md5 6e4e61c4cf5c3a2fdae67447c837625d on both sides).

## Not proven
Nothing of build 0.1.17 has run on the Supernote, so [[TASK-0037-A-Background-Under-The-Shaded-Part-Only]] stays `doing`, with its device box open, and so does [[FEAT-0001-Tone-Fill-First-Version]].

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: updated
- issues: not-applicable
- tests: updated
- workflows: not-applicable
- decisions: not-applicable
- risks: updated
- changes: new
- snapshot: updated

## Follow-ups
- [ ] Edwin tries build 0.1.17 from `MyStyle` (steps 51 and 52, and 49 and 50 of 0.1.16).
- [ ] Open points for Edwin, none blocking: see the handoff of [[TASK-0004-Run-The-First-Build-On-A-Supernote]].
