---
type: "[[task]]"
id: TASK-0078
title: "Kotlin draws the tone in the sample and in the picture of the whole area"
status: doing
phase: 
owner: unassigned
created: 2026-12-22
updated: 2026-12-22
source: ["Edwin, 2026-12-22: \"The intention was to have a square (or close to a square) sample and an image of the full sample to guide what is visible in the view port and allow navigation, like was suggested previously (these can be shown at the top?\""]
parent: "[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]"
effort: "M"
due: ""
depends: ["[[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]]"]
blocks: []
related: ["[[TASK-0051-A-Small-Native-Package-In-The-Build]]", "[[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]", "[[TASK-0076-The-Sample-Answers-Fast-With-Lines-Along-The-Outline]]", "[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]"]
tests: ["[[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]]"]
---

# Kotlin draws the tone in the sample and in the picture of the whole area

The plugin's Kotlin module draws the tone as a picture, once for the overview and once for the sample. The screen shows those two pictures in place of one screen element per mark.

**Why:** the screen now draws every mark as its own `View`. For Edwin's rectangle with "Loose pen" that took 0.5 to 1.4 seconds after the marks were known (build 1.0.8, log of 2026-12-22, from "element count" to "tap to result"), and that was only a strip with about a quarter of the area. The square sample holds about three times as many marks and the overview holds all of them, up to 3,000. Drawn the old way, the preview would be slow again right after [[TASK-0076-The-Sample-Answers-Fast-With-Lines-Along-The-Outline]] made it fast.

A picture file shown with React Native's `Image` and a `file://` address already works inside the plugin host: Composition Guides and Comic Panels show the page that way.

Constraints: as on [[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]]. No new package.

## Definition of Done
- [ ] **The module draws.** `ToneFillGridModule` takes the fill's marks (the tone's, the background's and the user's lines, each a line through points with a width) and keeps them under a number, as it keeps the bands. A second call draws a part of the page from them: the corner, the scale, the size in pixels and the colours. It gives back the address of a PNG file and the milliseconds it took. Marks have round ends and smooth edges, and are as wide as the pen draws them (`sampleBar` in `src/plan.ts` is the rule). It works on a thread of its own.
- [ ] **Files do not pile up.** They go in the app's cache folder, in a folder of Tone Fill's own, each with a new name, because `Image` keeps pictures by address. Only the last few are kept, and older ones are deleted.
- [ ] **Both boxes show their picture,** without Android's fade (`fadeDuration={0}`). The old picture stays until the new one has loaded, so a box never goes empty in between. A picture for settings or a place that has since changed is not shown.
- [ ] **When it does not work, the screen still does.** If the module is missing, answers an error, or the picture does not load, the sample draws its marks as before and the overview shows the user's lines without tone. The device log says why, once.
- [ ] **Moving the frame does not send the marks again:** only the drawing call runs.
- [ ] **The device log** gives the time for each picture, with the part spent in Kotlin, and `tap to result` ends when the sample's new picture is on the screen, so the time is what the user waits.
- [ ] The module's version goes up on both sides (`ToneFillNative.VERSION`, `NATIVE_VERSION`).
- [ ] What can be tested without Android is plain Kotlin with JUnit tests (`cd android && ./gradlew :app:testDebugUnitTest`). The JavaScript side has jest tests with a fake module: the pictures asked for, a stale answer, the fall-back.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [ ] On the tablet: "Loose pen" on Edwin's rectangle shows its result in about 2 seconds or less (`tap to result`), and both boxes show the same tone that Fill draws.

## Risk
A picture of 600 × 600 pixels takes about 1.4 MB while it is drawn, in the process all plugins share. The scan and its result go on [[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]].
