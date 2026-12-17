---
type: "[[feature]]"
id: FEAT-0004
title: "Shadows and the light: one light for Lit and Edge tone, with reach, a hard or soft boundary, a core shadow and cast shadows"
status: done
phase:
owner: user:edwin
created: 2026-12-13
updated: "2026-12-17"
source: ["Edwin, 2026-12-13: \"Since all of this has to do with shadows, can you consider if we should change anything to allow for the different shadow and light types ... for both the shape fill and the edge shading\"","Edwin, 2026-12-13: \"Can you also consider core shadow?\"","Edwin, 2026-12-13: \"How would the light arrow work? How does this work with the 8 direction buttons, and would it need to be selected each time? Also how would it work with the guides ???\"","Edwin, 2026-12-13: \"But don't we already have that arrow in the settings (apart from front)? Does this replace that?\"","Edwin, 2026-12-13: \"So now we can have a light set to top left and we can outline fade like we have the light set from the front, that feels wrong\"","Edwin, 2026-12-13, after the revised suggestion: \"Go for it, make it so.\""]
goal: "Edwin sets where the light comes from once, a side, a corner or Front, and both the Lit fade of Shape tone and Edge tone shade by it, with a shadow that covers a chosen part of the form, a soft or hard boundary, an optional core shadow, and in Edge tone a cast shadow as well as a form shadow."
requirements: []
tasks: ["[[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]]", "[[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]]", "[[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]]", "[[TASK-0048-A-Cast-Shadow-Test-For-A-Box]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: "round 1: two independent-reviewer sessions (claude-opus-5-5), clean context, each in its own git worktree"
review_date: "2026-12-17"
review_verdict: "approved"
review_round: "1"
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[FEAT-0003-Edge-Tone]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# Shadows and the light: one light for Lit and Edge tone, with reach, a hard or soft boundary, a core shadow and cast shadows

## Goal
The plugin gets one setting for where the light comes from: one of the eight directions, or Front. The Lit fade of Shape tone and the whole of Edge tone shade by it, so the light is set once and both agree. The Outline fade goes from the list of fade shapes, because Lit with the light at Front does what it did. Three new choices shape the shadow itself: how much of the form it covers (Reach, Lit only), whether its edge is soft or hard (Boundary), and whether it has a core shadow (Core). Edge tone also gets a cast shadow: the shadow a line or a closed outline throws away from the light.

Edwin's six prompts of 2026-12-13 are in `source`. The suggestions he saw are in [[TASK-0004-Run-The-First-Build-On-A-Supernote]], "Next Actions (handoff)", the paragraph "Shadow and light kinds (2026-12-13)". Its last sentences, (a) to (d), are the version that stands; the earlier ones were corrected after his fourth and fifth prompts. Two pictures were drawn by quick scripts, not by the plugin's code: `docs/images/shadow-kinds-sketch.png` (form, cast and contact shadows, soft and hard) and `docs/images/core-shadow-sketch.png` (a core shadow on a ball and a pipe). He answered "Go for it, make it so."

**What "make it so" covers (coordinator's assumption, not confirmed by Edwin).** The whole set: the one light with Front, Lit taking over from Outline, Form and Cast in Edge tone, the hard or soft boundary, Reach and Core. Not only the light.

## Why one feature, and why now
This is a new capability across both lasso items, so it is a feature of its own, not more tasks under [[FEAT-0001-Tone-Fill-First-Version]] or [[FEAT-0003-Edge-Tone]]. Nothing of builds 0.1.7 to 0.1.10 has run on the Supernote yet ([[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]], [[TST-0004-Edge-Tone-On-Device]]), so this work adds to builds that are not proven there. Edwin's "Go for it, make it so." starts it anyway, as it did Edge tone.

## Terms used in this feature
- **The light**: one remembered value saying where the light comes from: one of the eight directions of the pad, or Front.
- **Share**: how strong the tone is at a spot, from 1 (the chosen density) to 0 (the "Fade to" density in Shape tone, paper in Edge tone). The tone maths already works this way.
- **s**: where a spot lies across the shadow, from 0 (where the shadow is darkest today) to 1. How s is measured depends on the fade; see "The shadow's profile".
- **Reach, r**: how much of the form lies in shadow, as a part of s: a third, half, most or all.
- **Profile**: the rule that turns s into the share. Today it is always 1 − s.
- **Form shadow**: the shaded side of a form, on the form itself. **Cast shadow**: the shadow an object throws onto what lies behind it, away from the light.

## The light
- One remembered value, the light: one of the eight directions or Front. It says where the light comes from. Default: top left (assumption).
- The Lit fade and Edge tone both read it. "Repeat tone" also used it, until [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] removed Repeat tone.
- The pad is the eight-arrow pad that exists (`FADE_PAD` in `src/plan.ts`), with "Front" in its middle cell.
- Straight and Mirrored keep the Direction value they have today (`fadeDirection`) as their own, so a light at Front still leaves them a direction to fade in. On the Fade page one pad shows: named Direction for Straight and Mirrored (no Front cell), named Light for Lit (with Front). Round has no pad, as today; None neither.
- Straight, Mirrored and Round are plain gradations and do not read the light. The Fade page's texts make clear that only Lit uses it.
- Settings live in memory only (`rememberedSettings`), so no stored value needs converting.

## The fade shapes
- Outline leaves the list. The shapes are None, Straight, Mirrored, Round and Lit.
- Lit with the light at Front shades along all walls with the maths Outline has today. "Fades toward" then applies to Lit with Front as it applied to Outline: Middle gives dark walls (light from the front, the pipe looks round), Edges gives the reverse (a dark middle).
- Picking Front on the Fade page's pad sets "Fades toward" to Middle, so Front looks like light from the front at once (assumption). The user may then pick Edges.
- The internal fade shape `'outline'` stays in `src/tone.ts`; only the screen's list loses it.

## The shadow's profile, for Lit and for Edge tone's Form shadow
How s is measured:
- **Lit with an arrow**: s is 0 at the wall away from the light and 1 at the wall nearest the light. This is the Lit fade's measure today, n / (2w), where n is how far a spot is from the wall away from the light, measured straight away from the light, and w the local half-width.
- **Lit with Front, "Fades toward" Middle**: s is 0 at the wall and 1 at the middle line: d / w, Outline's measure today, where d is the distance to the nearest wall.
- **Lit with Front, "Fades toward" Edges** (the reverse): the same profile with s counted from the middle line instead: s = 1 − d / w.
- **Edge tone, Form**: s is 0 at the line and 1 at the band's edge: d / (W × f^0.8), the band rule of [[TASK-0019-Edge-Tone-Band-And-Its-Fade]].

The three new choices:
- **Reach** (Lit only; a new row): A third (r = 1/3), Half (1/2), Most (2/3), All (1). It is how much of the form lies in shadow. Screen default Half (assumption). In Edge tone the Width plays this part and r is 1.
- **Boundary** (a new row): Soft or Hard. Default Soft.
  - Soft: share = max(0, 1 − s / r). With r = 1 this is exactly today's Lit, today's Outline and today's edge band.
  - Hard: share = 1 where s < r, else 0. One flat tone that stops at a clean line. With Hard, "Toward the light" does not apply.
- **Core** (a new row): Off or On. Default Off. With Core on, the tone is darkest in a band just inside the boundary and half as dense behind it.
  - Hard: share 0 for s ≥ r; 1 for 0.68 r < s < r; 0.5 for s ≤ 0.68 r.
  - Soft: 0 for s ≥ 1.25 r; rising in a straight line from 0 at 1.25 r to 1 at r; 1 from r down to 0.68 r; falling in a straight line to 0.5 at 0.48 r; 0.5 from there to s = 0.
  - In Edge tone's Form shadow the same with r = 1: half as dense at the line, darkest in the outer third of the band.
- Boundary and Core are one value each, shared by Lit and Edge tone (assumption: a drawing has one manner). Reach belongs to Lit.

**What must not change.** Shape tone's marks stay the same for what exists today:
- Lit with an arrow, Reach All, Soft and Core off draws mark for mark what build 0.1.10 draws for Lit with that arrow as its Direction.
- Lit with Front, Reach All, Soft and Core off draws mark for mark what Outline draws today, for both values of "Fades toward".
- The fingerprint tests of build 0.1.8 in `__tests__/tone.test.ts` stay and pass untouched. Shape tone's marks have not changed since 0.1.8.

## Edge tone
- **The Side row goes.** Edge tone reads the light. Today's Side "Both" is the light at Front.
- **A Shadow row: Form or Cast.** Default Form.
  - **Form** is the rule Edge tone has today, with the arrow equal to the light: a spot gets tone when it lies on the light's side of its nearest line, and closed outlines get tone only inside. So a cloud with the light to the top left is shaded inside along its bottom right. With Front, both sides of a line get tone (f = 1), as with Both today.
  - **Cast** is the shadow a line or a closed outline throws away from the light. A spot gets tone when, going from it straight toward the light, a lassoed line is reached within the Width. s = that distance / Width. Soft fades with the distance; Hard is flat. So a fold in a curtain or a sleeve uses Cast: its tone lies on the side away from the light.
  - Two exceptions for Cast. A spot inside an enclosed area gets no cast tone from the wall of an enclosed area: an outline throws no shadow into its own inside. It does get cast tone from a free line inside the area, such as a fold. And with the light at Front there is no cast shadow: the band is empty, and the screen shows the empty-band message with words that fit ("Turn the light to a side.").
  - Core applies to Form, not to Cast.
- **The rows.** Edge tone's main screen cannot take more rows: it is estimated at 1,260 to 1,338 of the screen's 1,365 layout units ([[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]]). So its rows become Tone (a page), Shadow (a new page), Close gaps, Old tone and Layer. The Shadow page holds Light (the pad), Shadow (Form, Cast), Width, Boundary and Core. The main screen's Shadow row shows a summary of that page as the Fade row does (assumption).
- **Default look changes.** Today Edge tone starts on Side Both. With the shared light starting on top left, a first Edge tone fill shades one side, not both (a consequence of the light's default; assumption).

## Tone fill's Fade page
Since [[FEAT-0005-Fixes-After-Trying-Build-0-1-11]], the Shading page has replaced this page's Shape row and its Lit-only rows: Light, Boundary, Reach and Core apply to Flat and Form alike. The text below is the history.

The Fade page gets the rows Boundary, Reach and Core below the four it has. They apply only to Lit and are greyed otherwise. The page should fit without scrolling by the layout estimate that exists (about 1,256 of 1,365 units; [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]] gives the sum). If it does not, a tighter layout comes first; "More below" scrolling exists as the fallback.

**Lit's default look changes.** Reach starts on Half, so a Lit fill with the new defaults shades half the form, where build 0.1.10 shaded all of it. Reach All gives the old look.

## Known limits
- **The cast shadow knows no depth.** It cannot lie on the ground or bend over another object. It is the band behind each line, measured straight away from the light.
- **The light is one value for all notes and is lost when the Supernote restarts the plugin**, as every setting is today.
- **The Perspective Guides plugin shares nothing with this one.** Tone Fill cannot know its vanishing points, so a cast shadow ignores the perspective. Whether a lasso catches guide lines on the Guides layer is a device check.

## Scope
Three tasks, in this order. Each depends on the one before, because all three change `src/tone.ts` or `src/plan.ts` and their tests.

1. [[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]]: the profile (Reach, Boundary, Core) in `src/tone.ts` with unit tests, for Lit with an arrow, Lit with Front (both "Fades toward" values) and Edge tone's Form shadow, and every pattern on it. A picture made with the real code.
2. [[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]]: Edge tone reads the light in `src/tone.ts`: Front, Form and the new Cast shadow, with unit tests and a picture.
3. [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]]: the screen: `src/plan.ts`, `App.tsx`, the README, [[FEAT-0001-Tone-Fill-First-Version]]'s Fade table, the steps of [[TST-0002-Tone-Fill-On-Device]], [[TST-0003-Line-Styles-On-Device]] and [[TST-0004-Edge-Tone-On-Device]] that name Outline, Side, Both or the Lit arrow, and all steps of [[TST-0005-Shadows-And-The-Light-On-Device]].

Not in this feature:
- A light mark drawn on the page and read by the plugin.
- Settings that survive a restart, or a light per note.
- Highlights, reflected light as its own choice, or more than one light.
- Contact shadows as their own kind: the light at Front covers today's Both.

## Acceptance
- [x] The Shading page shows None, Flat and Form in one row; its pad is named Light, with the eight arrows and Front in the middle, and is the same pad as on Edge tone's Shadow page. Reworded 2026-12-17: the Fade page and its shapes were replaced by the Shading page in [[TASK-0031-The-Shading-Page]], so the line now names the current screen. Evidence: unit tests 'The Shading page (TASK-0031)', 'shows the Light pad, named Light, on every choice of Shading' and 'offers the Light pad, eight arrows with Front in the middle, and starts on top left'; the Shading page was seen on the tablet in [[TST-0002-Tone-Fill-On-Device]] steps 51 and 52 (Edwin: "That is all correct", "Step 52 is correct").
- [x] Form with the light at Front, Reach All, Soft, Core off looks as Outline did, for Middle and Edges; picking Front sets "Fades toward" to Middle. Reworded 2026-12-17: the Fade page and its shapes were replaced by the Shading page in [[TASK-0031-The-Shading-Page]], so the line now names the current screen. Evidence: unit tests 'sets "Fades toward" to Middle when Front is picked on the Shading page, and not on the Shadow page' and 'draws Form with Reach All, Soft and no Core mark for mark as the old Lit and Outline fades'. The unit tests are the evidence; no device step checks this on its own.
- [x] Reach A third, Half, Most and All put a third, half, most and all of a ball or pipe in shadow, from the side away from the light. Evidence: unit tests 'Lit with Reach Half on the ball: tone on the half away from the light, none on the half toward it' and 'profileShare gives the four cases, with the worked values of step 4 (r = 0.5)'.
- [x] Hard gives one flat tone that stops at a clean line; "Toward the light" is greyed with Hard. Evidence: unit tests 'Hard and Core shape every pattern: full density up to the boundary, the half tone behind the core' and 'greys "Toward the light" with a Hard boundary, for Flat and Form in Shape tone and in Edge tone'.
- [x] Core On gives a dark band just inside the boundary and half the tone behind it, in Shape tone's Form and in Edge tone's Form shadow. Reworded 2026-12-17: the Fade page and its shapes were replaced by the Shading page in [[TASK-0031-The-Shading-Page]], so the line now names the current screen. Evidence: unit tests 'Hard and Core shape every pattern: full density up to the boundary, the half tone behind the core' and 'Edge tone, Soft with Core: half tone at the line, darkest in the outer part, and the tone ends at the Width (coordinator, 2026-12-13)'. The unit tests are the evidence; no device step checks this on its own.
- [x] Edge tone's main screen has the rows Tone, Shadow, Close gaps, Old tone and Layer; the Shadow page has Light, Shadow, Width, Boundary and Core. Evidence: unit tests 'has the rows Tone, Shadow, Close gaps, Old tone and Layer, and no Shading or Inner shapes row' and 'has a Shadow page with Light, Shadow, Width, Boundary and Core'.
- [x] Edge tone Form with the light at a side, Soft and Core off draws what Side did with the same arrow; with Front, what Both did. Evidence: unit test 'Form with the light ↖ and with Front draws mark for mark what Side ↖ and Side Both drew'.
- [x] Cast puts tone behind a ball, a box and an open line, away from the light, within the Width; none inside a closed outline from its own wall; a fold inside an outline casts inside it. Evidence: unit tests 'puts the cast tone of a closed circle lit from ↖ only outside it, below and to the right, and none inside', 'puts the cast tone of an open S-line only behind it, on the side away from the light' and 'lets a fold line and an inner shape inside an outline cast tone inside it, but not the outline itself', and 'puts the cast tone of a closed box lit from ↖ only outside it, below and to the right within the Width, and none inside' ([[TASK-0048-A-Cast-Shadow-Test-For-A-Box]]).
- [x] Cast with the light at Front shows the empty-band message and Fill is off. Evidence: unit tests 'says why the band is empty, for Cast at Front, Cast and Form, and keeps Fill off' and 'gives no marks for Cast with the light at Front, and tone all round for Form at Front'.
- [x] One light change shows in both Shape tone's Form and Edge tone. Reworded 2026-12-17: the Fade page and its shapes were replaced by the Shading page in [[TASK-0031-The-Shading-Page]], so the line now names the current screen. Evidence: unit test 'starts the shared light on top left, Boundary on Soft, Reach on Half and Core off, and remembers them'. That test also checks that Edge tone (`edgeOptionsOf`) and Shape tone's Form (`fadeOf`) both read the one remembered light. The unit tests are the evidence; no device step checks this on its own.
- [x] The Shading page, the Shadow page and Edge tone's main screen fit without scrolling. Reworded 2026-12-17: the Fade page and its shapes were replaced by the Shading page in [[TASK-0031-The-Shading-Page]], so the line now names the current screen. Evidence: Shape tone's Shading page: [[TST-0002-Tone-Fill-On-Device]] step 53 (Edwin, 2026-12-15: "There is no scroll on the pages anymore"). Shape tone's Shading page, Edge tone's Shadow page and Edge tone's main screen each fit the screen with no "▼ More below", seen on the tablet in [[TST-0005-Shadows-And-The-Light-On-Device]] step 16 (2026-12-17, on the A5 X2; screenshots taken over USB while Edwin held each page open; a Nomad's smaller screen is not checked).
- [x] Every one of the above also works with `BENT_LINE_AS` set to `'pieces'`. Evidence: `BENT_LINE_AS` only chooses how a bent Along line is sent. Unit tests: "draws Along with Hard and with Core as polygons or as straight pieces (BENT_LINE_AS 'pieces'), in Shape tone and Edge tone" and "draws Along in a cast band as polygons or as straight pieces (BENT_LINE_AS 'pieces'), in the band both ways". No tablet step sets it to 'pieces'.

## Verification
- [[TST-0001-Unit-Tests]]: the profile, the cast shadow and the screen's rules, run with `npm test`. This feature adds its tests to the same suites, as [[FEAT-0003-Edge-Tone]] did.
- [[TST-0005-Shadows-And-The-Light-On-Device]]: the device steps, on Edwin's Supernote. Its steps match what was built, so it is `active`. Step 16, its only hand step, passed on the A5 X2 on 2026-12-17.
- Pictures made by the real code under `docs/images/`, one set by [[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]] and one by [[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]], looked at before each task is reported.
- `App.tsx` has no automated test; the device steps check it.
- Full run, 2026-12-17, before the independent review: `npm test`, 5 suites, 542 tests, all passed; `npx tsc --noEmit`: no errors.

The tasks stayed `doing` after they were built, until their device test ran; they are now `done`.

## Review
**Independent review, round 1 (2026-12-17):** two reviewers, each an independent-reviewer session on claude-opus-5-5 with a clean context, on the same packet. Each worked in its own git worktree. A first attempt had all four reviewers of FEAT-0003 and FEAT-0004 breaking code in the one working copy at once, so their test runs mixed. It was stopped, the code was restored to the commit, and the review was run again. The first packet left out the Shading page, which criteria 1, 2, 5, 10 and 11 now name: it is commit 85e19db, filed under [[TASK-0031-The-Shading-Page]] in FEAT-0005. Its diff was added to the second packet. Neither reviewer refuted a criterion, so the combined verdict is approved.

As a check that the tests bite, reviewer A broke four guards and reviewer B five, one at a time. Each break made tests fail: Front setting "Fades toward" to Middle (1 and 3 failed), Hard's flat tone (4 and 9), a closed outline's own wall casting inside it (2 and 2), Cast at Front (2), Reach ignored (9), and "Toward the light" greyed with Hard (1). Every break was undone.

Claims, combined: criteria 2 to 7, 9 and 10 hold by their unit tests. Criterion 1 holds by its unit tests, and the Shading page was seen on the tablet in TST-0002 steps 51 and 52. Criterion 8 held for the ball, the open line, the own wall and the fold; the box had no test, and now has one. Criterion 11 holds on the A5 X2 only. Criterion 12 holds by the unit tests for Along and Cast, and no tablet run used `'pieces'`.

Findings, all acted on the same day:
- Criterion 8 names a box, and no test covered one. One now does ([[TASK-0048-A-Cast-Shadow-Test-For-A-Box]]); it failed with the own-wall guard broken.
- Criteria 1, 2, 5, 10 and 11 were ticked while their text said they still waited for a device run. That phrase is gone. Criteria 2, 5 and 10 now say the unit tests are their evidence and no device step checks them on their own.
- The note said TST-0005 was a draft and the tasks would stay `doing`. TST-0005 is now `active`, and the tasks are `done`.

Not acted on, recorded only:
- `toneRowApplies` in `src/plan.ts` names the four fade shapes one by one, so a fifth shape added later would leave "Toward the light" on with Hard unless it is added there too.
- The code still calls the Shading page `'fade'` (`ScreenPage`, `FadeRowKey`, `pickLight`). Its comment says so; the screen word and the code word differ.
- Criterion 10's test checks that both screens read the one stored light, not that a change redraws the other screen's sample.
- FEAT-0004's evidence leans on TASK-0031, which belongs to FEAT-0005, so a change to the Shading page moves this feature's evidence too.

Independent: fresh context, separate sessions, separate worktrees. Not independent: the model, claude-opus-5-5, is the one that wrote the work.

## Assumptions
Recorded where Edwin's words leave a choice open. Each is the reading his words or the accepted suggestion most directly support; he can dispute any of them.
- **"Make it so" covers the whole set**, not only the light (coordinator).
- **The light starts on top left.**
- **Reach starts on Half** on the screen. So Lit's default look changes; Reach All gives the old one.
- **Picking Front on the Fade page sets "Fades toward" to Middle.** Picking Front on Edge tone's Shadow page does not change it, because Edge tone does not use "Fades toward".
- **Boundary and Core are shared** by Lit and Edge tone; Reach belongs to Lit.
- **The main screen's Shadow row shows a summary**, as the Fade row does.
- **With Soft and Core on, Edge tone's band reaches 1.25 × the Width** where the line faces the light squarely, because the brief sets r = 1 and Soft Core fades out at 1.25 r. The Width row's text ("How far the tone reaches from the line") is then a little short of the truth. See the open questions.
- **The boundary is s < r for Hard with and without Core.** The brief wrote s < r for Hard and s ≤ r for Hard with Core; the two differ only on the line s = r itself.
- **Solid ignores Boundary and Core.** In Shape tone a solid tone has no fade, so the Fade page is closed to it, as today. In Edge tone Solid fills the band of Soft, Core off, and the Boundary and Core rows are greyed for it.

## Open questions for Edwin (none blocks the work)
1. With Soft and Core on, should Edge tone's band end at the Width (r = 0.8, so the fade-out ends at W) instead of 1.25 × W? Built with r = 1 until he answers.
2. Form and Cast drawn together means two fills. With "Old tone: Replace" the second fill may remove tone of the first near the outline, because Replace clears a little round the new band ([[TASK-0021-Edge-Tone-Lasso-Item-And-Screen]], open question). The device test draws the second with Keep. Should Replace leave tone of the other shadow kind alone?

## Constraints every task carries
- Build only with `npm run build:plugin`, never `./buildPlugin.sh` alone; copy with `npm run install:device`; tell Edwin the version. The coordinator makes the build at each task's close-out.
- Other plugins and artists are named only in notes under `docs/`: not in the README, the code, its comments or the screen texts.
- The Supernote's feature for straight lines is "Smart Straight Line"; never write "shape tool".
- Every task works with `BENT_LINE_AS` set to `'pieces'` as well as `'polygon'`.
- No temporary scripts in the repo. Pictures are drawn by a script outside the repo that imports the real code.

## Impact analysis
2026-12-13. There are no `REQ-*` or `ADR-*` notes in this project, so no requirement can conflict. Checked against [[FEAT-0001-Tone-Fill-First-Version]], [[FEAT-0002-Line-Styles]] and [[FEAT-0003-Edge-Tone]], which own the same files:
- **The Fade page and its table on FEAT-0001.** Outline leaves the Shape row, Lit's pad becomes the Light pad, and three rows are added. FEAT-0001's table and its sentence on the Fade row's summary are rewritten by [[TASK-0024-The-Light-And-Shadow-Rows-On-The-Screen]].
- **Lit and the Layered and "Toward the light" work of FEAT-0002.** Lit keeps its maths for Reach All, Soft, Core off, so the pictures of FEAT-0002 stay true for those settings. "Toward the light" is greyed with Hard.
- **Edge tone (FEAT-0003).** Side and its "Both" go; the light replaces them, and Form keeps the rule. The Side pad (`SIDE_PAD`), `EdgeSide`, the Repeat tone row "Side and width" (Repeat tone was later removed by [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]) and the empty-band message change. Its device test [[TST-0004-Edge-Tone-On-Device]] has not run, so its steps are rewritten before it runs, not after.
- **Inner shapes Each.** Lit uses the one light for every area, as it used the one Direction.
- **"Repeat tone"** read the light and the new rows from the remembered settings. [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] later removed it.

No conflict needs Edwin's decision.

## Risks
Risk scan, 2026-12-13: no new dependency, permission, environment variable, setting outside the screen, or path. The mark counts and fill times are covered by [[RISK-0001-A-Fill-May-Take-Too-Long]]. Hard draws every line up to the boundary at full density, so it uses more ink than Soft for the same reach, and Dots keep their full size up to the boundary. That changes the number of marks, not their kind: still straight lines, dots and Along's bent lines, within `MAX_MARKS`. So RISK-0001 gets no new line now; [[TASK-0022-Shadow-Profile-Reach-Boundary-And-Core]] and [[TASK-0023-Edge-Tone-Reads-The-Light-Form-And-Cast]] measure the counts and add a line only if a fill draws more than twice the marks of Soft with the same reach.

## Links
- Plan: `docs/features/shadows-and-light/plan/PLAN.md`
- The pictures Edwin saw: `docs/images/shadow-kinds-sketch.png`, `docs/images/core-shadow-sketch.png`
