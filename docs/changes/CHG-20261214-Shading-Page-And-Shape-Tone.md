---
type: "[[change]]"
id: CHG-20261214-Shading-Page-And-Shape-Tone
title: "The Fade page is the Shading page (None, Flat, Form), Flat with the light at Front shades in rings, Mirrored is gone, and Tone fill is named Shape tone"
status: merged
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
source: ["Edwin, 2026-12-14: \"Fade shape and the direction seem to clash, not all the options are shapes and can we not handle this with different light options instead? Should the shape not come from the shape itself?\"", "Edwin, 2026-12-14: \"Why do boundary reach and core only influence form, they should also be able to influence flat? Evaluate each of them and suggest.\"", "Edwin, 2026-12-14: \"Flat with light at the front, can we not then have the shade radiant out from the middle or is this too much like the shape?\"", "Edwin, 2026-12-14, on cockpit card 776d9fb72571: \"Yes, build it (Recommended)\" and \"Rename to 'Shape tone'\"", "Edwin, 2026-12-14: \"go for it make it so with the new flat lid from the front option as well.\""]
commit: "0274dd7"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0030-Reach-Boundary-And-Core-On-The-Straight-And-Round-Fades]]", "[[TASK-0031-The-Shading-Page]]", "[[TASK-0032-Tone-Fill-Renamed-Shape-Tone]]", "[[CHG-20261214-Fixes-After-Trying-Build-0-1-11]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# The Fade page is the Shading page (None, Flat, Form), Flat with the light at Front shades in rings, Mirrored is gone, and Tone fill is named Shape tone

## Summary
If you used build 0.1.12, the lasso item "Tone fill" is now called "Shape tone", and its Fade page is now the Shading page. The page has one row, Shading, with None, Flat and Form, where the Fade page had a list of fade shapes. One light pad serves every choice, and Boundary, Reach and Core act on Flat as well as Form. Mirrored and the Direction pad are gone from the screen. Nothing of builds 0.1.12 or 0.1.13 has run on the Supernote: build 0.1.13 is copied to `MyStyle` and waits to be tried. It holds everything of 0.1.12 too. The code is in four commits (e42f5db plans it; 8c93103, 85e19db and 0274dd7 build it); the commit field names the last.

## What behaves differently from build 0.1.12
If you used the Fade page of build 0.1.12, this is where each of its shapes is found now. Open the Shading page and tap the Shading row, then set the Light pad.

| Build 0.1.12 Fade shape | Build 0.1.13: Shading, and the Light pad |
| --- | --- |
| Straight (with a direction) | Flat, with the light at that side or corner |
| Round | Flat, with the light at Front |
| Lit (with an arrow) | Form, with the light at that arrow |
| Outline | Form, with the light at Front |
| None | None |
| Mirrored | Gone. Nothing on the screen draws it. The maths stays in `src/tone.ts`. |

- **Flat** treats the area as one flat surface. With a side light the tone is lightest on the light's side and darkens straight across the area. With the light at Front it shades in rings from the middle of the area, as Round did: light in the middle, dark toward the walls.
- **Form** lets the shadow follow the outline, as Lit and Outline did.
- **Light, "Fade to", Boundary, Reach and Core** now act on both Flat and Form. In build 0.1.12 Boundary, Reach and Core changed only the Lit fade. "Fades toward" applies whenever the light is at Front. Under None, every row but Shading is greyed.
- **Flat starts at Reach Half.** Reach is one value for Flat and Form, and it starts on Half. So a Flat fill with Soft covers half the area, the half away from the light, until Reach is set to All. To get what Straight drew in build 0.1.12, set Reach to All.
- **The Shading row starts on None.** The light starts on the top left.
- **The Direction pad is gone.** The one Light pad replaces it, with eight arrows and Front in the middle.
- **The lasso item is "Shape tone".** The lasso menu item, its screen title and the README say "Shape tone" where they said "Tone fill". The plugin itself keeps the name "Tone Fill", and the tag on drawn marks (`tone-fill`) is unchanged, so Replace still finds tone drawn by every earlier build. The Supernote may keep showing the old name for button id 100; only the device shows which. See "Not proven".
- **The device log lists 22 settings** at each opening, not 23, because Shading took the place of Fade and the Direction.

## What is not fixed
- Settings are still lost when the Supernote restarts the plugin; see [[CHG-20261214-Fixes-After-Trying-Build-0-1-11]].
- The fill is as slow as the device makes it; inserting marks takes about 73 ms a mark.
- Flat does not follow a bent area. On an L-shaped pipe a Flat fill shades straight across both arms. Use Form for a bend.

## Pictures

Made on the Mac by the plugin's own `src/tone.ts`, not on the Supernote ([[TASK-0030-Reach-Boundary-And-Core-On-The-Straight-And-Round-Fades]]).

### Flat and Form side by side
The rows are the four kinds of shading: Flat with the light at the top left (the straight fade), Flat with Front (the round fade), Form with the top left (the Lit fade) and Form with Front (the Outline fade). Each kind has three rows: Soft, Hard, and Soft with Core, all at Reach Half. The columns are three areas, a 300 by 200 rectangle, a ball 240 across and an L-shaped pipe 60 wide, each in lines at 45 degrees and in dots at 50 %. A small sun marks the light; each cell says how many marks it holds.

![Flat and Form shading at Reach Half on a rectangle, a ball and an L-shaped pipe, in lines and in dots, with Soft, Hard and Soft with Core](../images/flat-shading.png)

## Impact
- Shape tone's main screen: the second row is named Shading, and its summary reads for example "Shading Flat", "Light ↖ Top left", "Fade to 0 %", "Reach Half". The plugin has no `SUR-*` surface notes.
- The Shading page replaces the Fade page: the rows are Shading (None, Flat, Form), Light, Fades toward, Fade to, Boundary, Reach and Core. It is about 22 layout units shorter than the Fade page, 1,234 of 1,365.
- Shape tone's sample shows the sun mark for Flat and Form only.
- Edge tone's Light text ends "Shape tone shades by it too."
- The lasso menu: the first item reads "Shape tone".
- No new device call, dependency, permission, environment variable or path. Risk scan: none of the triggers applies.

## Verification
- `npm test`: 4 suites, 492 tests, 0 failed (473 before these three tasks; 484 after TASK-0030, 488 after TASK-0031, 492 after TASK-0032). `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0. Recorded on [[TST-0001-Unit-Tests]].
- Build 0.1.13 (versionCode 13) was made with `npm run build:plugin`. It was copied to `MyStyle` on the Supernote on 2026-12-14 with `npm run install:device` (md5 a10c6974a0aa93e564d565d4d8020c0e on both sides) and replaces build 0.1.12 there.

## Not proven
Nothing of build 0.1.13 has run on the Supernote, so [[TASK-0030-Reach-Boundary-And-Core-On-The-Straight-And-Round-Fades]], [[TASK-0031-The-Shading-Page]], [[TASK-0032-Tone-Fill-Renamed-Shape-Tone]] and [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]] stay `doing`. Open on the device: whether the lasso menu says "Shape tone" (step 36 of [[TST-0002-Tone-Fill-On-Device]]); that the Shading page fits without "▼ More below" and "Front" fits its cell (step 37); how Flat looks on Edwin's drawings, Hard and Core in particular (steps 38 to 40); and that the main screen's Shading summary reads as step 41 says.

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: updated
- issues: not-applicable
- tests: updated
- workflows: not-applicable
- decisions: not-applicable
- risks: not-applicable
- changes: new
- snapshot: updated

## Follow-ups
- [ ] Edwin tries build 0.1.13 from `MyStyle`, and the coordinator reads the device log over USB afterwards (lines starting `TFTIME`).
- [ ] Open questions for Edwin, none blocking: (a) should Flat start at Reach All rather than Half; (b) the page and its main row are named "Shading" by the coordinator; (c) if the Supernote keeps showing "Tone fill" for button id 100, may a later build unregister it first; (d) the samples and the removal of Repeat tone from build 0.1.12 still wait for his word.
