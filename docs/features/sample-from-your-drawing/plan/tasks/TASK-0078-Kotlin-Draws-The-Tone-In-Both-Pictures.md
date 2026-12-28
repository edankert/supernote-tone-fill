---
type: "[[task]]"
id: TASK-0078
title: "Kotlin draws the tone in the sample and in the picture of the whole area"
status: done
phase: 
owner: unassigned
created: 2026-12-22
updated: 2026-12-28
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
- [x] **The module draws.** `ToneFillGridModule` takes the fill's marks (the tone's, the background's and the user's lines, each a line through points with a width) and keeps them under a number, as it keeps the bands. A second call draws a part of the page from them: the corner, the scale, the size in pixels and the colours. It gives back the address of a PNG file and the milliseconds it took. Marks have round ends and smooth edges, and are as wide as the pen draws them (`sampleBar` in `src/plan.ts` is the rule). It works on a thread of its own.
- [x] **Files do not pile up.** They go in the app's cache folder, in a folder of Tone Fill's own, each with a new name, because `Image` keeps pictures by address. Only the last few are kept, and older ones are deleted.
- [x] **Both boxes show their picture,** without Android's fade (`fadeDuration={0}`). The old picture stays until the new one has loaded, so a box never goes empty in between. A picture for settings or a place that has since changed is not shown.
- [x] **When it does not work, the screen still does.** If the module is missing, answers an error, or the picture does not load, the sample draws its marks as before and the overview shows the user's lines without tone. The device log says why, once.
- [x] **Moving the frame does not send the marks again:** only the drawing call runs.
- [x] **The device log** gives the time for each picture, with the part spent in Kotlin, and `tap to result` ends when the sample's new picture is on the screen, so the time is what the user waits.
- [x] The module's version goes up on both sides (`ToneFillNative.VERSION`, `NATIVE_VERSION`).
- [x] What can be tested without Android is plain Kotlin with JUnit tests (`cd android && ./gradlew :app:testDebugUnitTest`). The JavaScript side has jest tests with a fake module: the pictures asked for, a stale answer, the fall-back.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [x] On the tablet: "Loose pen" on Edwin's rectangle shows its result in about 2 seconds or less (`tap to result`), and both boxes show the same tone that Fill draws. Evidence: "Loose pen" answered in 1.4 to 1.6 s on 1.0.11 ([[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]], Notes). On 2026-12-28, after a fill on 1.0.29, Edwin answered "yes" to whether the page looked the same as the two boxes ([[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]], Evidence, step 23). That fill used the pattern Lines, not "Loose pen".

## Outcome
Implemented on 2026-12-22. The Kotlin module now draws the tone as a picture for each box. The tablet has not been run, so the two-second box stays open. The boxes ticked above are proven by the unit tests, the type check and the Kotlin compile, not by a picture on the screen.

- **The module.** `keepMarks` keeps the marks under a number. `drawPart` draws a part of the page from them. Both run on one thread of the pictures' own. The plain part is in `ToneFillPicture.kt`. The version is 4.
- **The screen.** `pictureMarks`, `pictureParts` and `createPictureMaker` in `src/plan.ts` make the decisions. `BoxPicture` in `App.tsx` shows the files. The sample's marks are cut into the window only when the pictures have failed.
- **Bridge.** 1,700 straight marks are 11,900 numbers (about 95 KB as 8-byte numbers), sent once for both boxes. The user's lines add 2 numbers a point and 3 a line.
- **Device log.** `screen: sample picture 180 ms (in Kotlin 45 ms)`, `screen: overview picture 210 ms (in Kotlin 60 ms)`, and on failure `screen: pictures unavailable: <reason>`. The times shown here are examples.
- **Evidence.** `npm test`: 849 tests in 14 suites pass. JUnit: 25 tests pass, 7 of them new. `npx tsc --noEmit` and `npm run lint` are clean. `App.tsx` and the drawing on Android have no automated test.

Choices made where the note was silent:
- A picture is asked for only when the marks belong to the settings on the screen. Until then the previous picture stays.
- Each box has at most one call running. A drag therefore never builds a queue.
- One failure ends the pictures until the next opening. A dropped marks number is sent again once first.
- The module keeps the marks of 3 sends and 4 files of each box.
- The log's total for a picture runs from the call to `onLoad`.
- Before the first picture has loaded, the made-up scene stays in the sample. The frame appears with the sample's picture.

Not checked without the tablet: that the plugin host loads the picture from its cache folder; the times; the look of the drawn marks against Fill's; and whether a box blinks when a page change (main, Tone, Shading, Shadow) mounts it again.

## Risk
A picture of 600 × 600 pixels takes about 1.4 MB while it is drawn, in the process all plugins share. The scan and its result go on [[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]].

## Handoff
- 2026-12-23 00:00: built 1.0.10 (versionCode 29) with [[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]] and [[TASK-0078-Kotlin-Draws-The-Tone-In-Both-Pictures]], and everything in 1.0.9; `COMPARE_NATIVE_WITH_JS` still on. `ToneFill.snplg` is 957,652 bytes, md5 6956a308423bf12459af6a568c8d2853. It was copied to `MyStyle` on the tablet on 2026-12-23 at 07:23, and the md5 is the same there. The tablet calls itself "Supernote Nomad", but its screen is 1920 × 2560 pixels at 300 dpi, the size the boxes were laid out for.
- **Done:** the code of both tasks, checked by the main session. `npm test`: 849 tests in 14 suites. JUnit: 25 tests. The package holds the class `ToneFillPicture`.
- **Tablet run on 1.0.10, 2026-12-23, 07:39 to 07:46** (read from the log while Edwin used it): the plugin host shows the pictures; no line says "pictures unavailable". A picture was on the screen 220 to 390 ms after the frame moved, and 270 to 880 ms after a change of the lines. The box above stays open for its time: "tap to result" was 5.4 and 4.3 s for the slow taps and 2.3 to 2.5 s for four others, because working out the lines takes 1.8 to 5.4 s. [[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]] moves that work to Kotlin.
- **Next:** Edwin says whether both boxes look like the tone on the page and whether they blink. The time is checked again with the build of [[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]].
- **Blocked on:** Edwin's answer about the look, and [[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]] for the time. The last box of [[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]] needs Edwin's answer too.
- **Pages that scroll:** the log shows three lists that no longer fit, by 197, 99 and 32 layout units. It does not name the pages.
- **Edwin's words:** 2026-12-22: "The intention was to have a square (or close to a square) sample and an image of the full sample to guide what is visible in the view port and allow navigation, like was suggested previously (these can be shown at the top?" 2026-12-23, after using 1.0.10: "I am pretty happy but we could make the preview section a little smaller if this makes it faster?"
- **Would smaller boxes be faster?** Hardly. The lines are worked out for the whole area, whatever the size of the boxes, and that is 1.8 to 5.4 s. Drawing the sample's picture took 95 to 226 ms in Kotlin, so boxes a little smaller save a few hundredths of a second. They would shorten the scrolling: the list that is 32 layout units too tall fits with boxes of 532 page pixels, about 45 mm.
- **Set aside:** drawing the marks as screen elements in the square sample, because the strip already took 0.5 to 1.4 seconds for that. Making the squares small enough that no page scrolls (about 345 page pixels), because Edwin found the sample too small.

## Close-out, 2026-12-28
Both halves of the last box are met.
