---
type: "[[change]]"
id: CHG-20261213-Shadows-And-The-Light
title: "One light for Lit and Edge tone; the Outline shape is gone; shadows get Reach, Boundary and Core; Edge tone can cast a shadow"
status: merged
owner: user:edwin
created: 2026-12-13
updated: 2026-12-13
source: ["Edwin, 2026-12-13: \"Since all of this has to do with shadows, can you consider if we should change anything to allow for the different shadow and light types ... for both the shape fill and the edge shading\"", "Edwin, 2026-12-13: \"Can you also consider core shadow?\"", "Edwin, 2026-12-13: \"So now we can have a light set to top left and we can outline fade like we have the light set from the front, that feels wrong\"", "Edwin, 2026-12-13: \"Go for it, make it so.\""]
commit: "bb5fd0c"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0004-Shadows-And-The-Light]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]]", "[[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]]", "[[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]]", "[[TST-0005-Shadows-And-The-Light-On-Device]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# One light for Lit and Edge tone; the Outline shape is gone; shadows get Reach, Boundary and Core; Edge tone can cast a shadow

## Summary
If you used build 0.1.10, four things behave differently. Nothing of this has run on the Supernote yet. The code is in three commits (61a159a, f61f404 and bb5fd0c); the commit field names the last.

- **The Outline shape is gone from the Fade page.** To get what Outline did, pick Lit and set the light to Front (the middle cell of the light pad). "Fades toward" still chooses dark edges or a dark middle.
- **A Lit fill now covers half the form.** Lit starts with Reach Half, so the tone fills half the form on the side away from the light. Set Reach to All to get the whole form, as before.
- **Edge tone's Side is now the light.** It is the same pad as Tone fill's Lit, and one remembered value serves both screens. What was "Both" is Front. The default light is the top left.
- **Edge tone's Side and Width rows became one Shadow row.** It opens a Shadow page with the light, Shadow (Form or Cast), Width, Boundary and Core.

What is new:

- **Light** ([[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]]). One setting, the eight directions or Front, read by Tone fill's Lit fade and by Edge tone. Picking Front on the Fade page sets "Fades toward" to Middle.
- **Reach** (Lit only): a third, Half, Most or All of the form lies in shadow. Starts on Half.
- **Boundary**: Soft fades out at the edge of the shadow, Hard stops at a clean line. Starts on Soft. "Toward the light" does nothing with Hard, and is greyed.
- **Core**: a darker band just inside the boundary, with half the tone behind it. Starts off. Pictures with Lines, Layered and Dots, each with Soft, Hard, Soft with Core and Hard with Core: `docs/images/shadow-profile-lines.png`, `docs/images/shadow-profile-layered.png` and `docs/images/shadow-profile-dots.png` ([[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]]).
- **Cast shadow** (Edge tone): a spot gets tone when the ray from it toward the light crosses a lassoed line within the Width, so a form throws a shadow outside itself. Form is the shadow of build 0.1.10, inside the form. With Front, Cast draws nothing and the screen says so. Picture: `docs/images/cast-shadow.png` ([[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]]).

The remembered values are lost when the Supernote restarts the plugin, as before. The light, Boundary, Reach and Core are shared by both screens and Repeat tone; Shadow, Width and Strokes belong to Edge tone.

## Pictures

All four are drawn by the plugin's own code on the Mac, not on the Supernote. The light comes from the top left in each.

### Shadow kinds with Lines

Rows: Soft, Hard, Soft with Core, Hard with Core. Columns: a ball with Reach Half, a ball with Reach Most, a pipe lit from the side, a pipe with the light at Front, and a cloud in Edge tone.

![Shadow kinds drawn with Lines](../images/shadow-profile-lines.png)

### Shadow kinds with Layered

The same rows and columns, drawn with the Layered pattern.

![Shadow kinds drawn with Layered](../images/shadow-profile-layered.png)

### Shadow kinds with Dots

The same rows and columns, drawn with Dots.

![Shadow kinds drawn with Dots](../images/shadow-profile-dots.png)

### Cast shadow in Edge tone

Rows: Cast with Soft, Cast with Hard, and Form (blue) drawn together with Cast (grey). Columns: a ball, a box, an open S-shaped line, and an outline with a fold inside it, each with Lines and with Dots.

![Cast shadow in Edge tone](../images/cast-shadow.png)

## Impact
- Tone fill's Fade page: Outline is gone; a Light pad (with Front) for Lit; Boundary, Reach and Core rows for Lit. The plugin has no `SUR-*` surface notes.
- Edge tone's main screen: Tone, Shadow, Close gaps, Old tone and Layer. The new Shadow page holds Light, Shadow, Width, Boundary and Core. The Repeat tone page after Edge tone shows the same values under "Shadow".
- New messages when no tone lands: Cast with Front, Cast otherwise, and Form.
- No new device call. `src/supernote.ts` did not change; marks go in through `drawTone` as before.
- Risk scan: no new dependency, permission, environment variable or path. No Hard, Core or Cast fill drew more than 1.87 times the marks of its Soft or Form twin, so [[RISK-0001-A-Fill-May-Take-Too-Long]] got no new line; polygons stay unproven on [[RISK-0002-Device-Calls-Not-Yet-Run]].

## Known limits
- On a bent pipe lit from the top left, the shadow of the level arm stops short of the corner, because the pipe is wider there. Hard shows it most. A small triangle of shadow sits at the pipe's far end wall.
- Edge tone with Core: the darkest band lies away from the line, so on a cloud's inner arcs it reads as a dark patch floating in the cloud. With Lines it looks busy.
- Layered with Soft at Reach Half already looks nearly hard. With Dots, Hard and Hard with Core draw the same number of dots.
- Cast: where a line runs nearly along the light, its shadow is a thin sliver of short ticks or stray dots. A box's shadow ends in a 45 degree cut at its far corners. Form and Cast drawn together read as two tones whose lines do not line up. Strokes from a bulge can run long across shorter ones, as in Form.
- Replace clears old tone only inside the new band, so a Cast fill after a Form fill leaves the Form tone.

## Verification
- `npm test`: 4 suites, 451 tests, 0 failed (398 before the feature; 420 after TASK-0022, 435 after TASK-0023, 451 after TASK-0024). `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0. Recorded on [[TST-0001-Unit-Tests]]. The fingerprint tests of build 0.1.8's marks pass untouched.
- Time to find a Cast band on the Mac: at most 1.25 times Form's, 58 ms for a 600 x 600 px box with eight wavy lines at Wide. The Supernote is not measured.
- Build 0.1.11 (versionCode 11) was made with `npm run build:plugin` and copied to `MyStyle` on the Supernote (md5 2c63d46b5c501b63ddd2467c27ddaba5 on both sides). It replaces build 0.1.10 there, which Edwin never installed or tried.

## Not proven
Nothing of this build has run on the Supernote. Open on the device: that Front fits its pad cell; that the Shape row's three-plus-two layout and the Reach row's four buttons are not cut off; that the Fade page (about 1,256 of 1,365 layout units), the Shadow page and the main screens fit without scrolling; that the light set on one screen shows on the other; and how long a Cast band takes on a large drawing. The checks are [[TST-0005-Shadows-And-The-Light-On-Device]], not run.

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
- [ ] Edwin installs 0.1.11 from `MyStyle` and runs [[TST-0005-Shadows-And-The-Light-On-Device]], after the steps of [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]] and [[TST-0004-Edge-Tone-On-Device]] that are still open.
- [ ] Open questions for Edwin, none blocking: (a) "make it so" was read as the whole set, including Hard or Soft, Reach, Core and the cast shadow; (b) the defaults are the coordinator's: light top left, Reach Half, Boundary Soft, Core off, Shadow Form; (c) should Replace leave the other shadow kind's tone alone; (d) should the Repeat tone page show the light for fades other than Lit.
