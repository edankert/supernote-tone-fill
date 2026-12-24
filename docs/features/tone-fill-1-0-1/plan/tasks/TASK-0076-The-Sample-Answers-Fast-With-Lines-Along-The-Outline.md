---
type: "[[task]]"
id: TASK-0076
title: "The sample answers fast when the tone's lines follow the outline"
status: done
phase: 
owner: unassigned
created: 2026-12-22
updated: 2026-12-24
source: ["Edwin, 2026-12-22: \"I have filled the rectangle, the previews were alsoe very slow. Can we do something about that?\""]
parent: "[[FEAT-0008-Tone-Fill-1-0-1]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]", "[[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]", "[[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]]"]
tests: ["[[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]]"]
---
# The sample answers fast when the tone's lines follow the outline

On build 1.0.8 the sample took 7 to 14 seconds to follow a tap once Pattern was Along (lines that follow the outline; the preset "Loose pen" sets it). With the other patterns it took about half a second. After this task Along answers about as fast as the others, and every tap is a little faster. The tone itself does not change.

## Cause
From the tablet's log of 2026-12-22, 17:26 to 17:29, a rectangle of 126,170 cells (a cell is a 2 × 2 px square of the area):

| Taps | Sample | Marks | Tap to result |
|---|---|---|---|
| 17:27:14 to 17:27:21, three taps | 62 to 131 ms | 105 to 240 ms | 422 to 641 ms |
| 17:27:33 to 17:28:46, four changes | 564 to 1,301 ms | 5,910 to 13,632 ms | 7.6 to 14.5 s |

- **Along goes through the whole area again for every line it draws.** `levelPaths` in `src/tone.ts` looks at every cell to find the few a line crosses. At Density 60 and Size Medium the rectangle has 93 lines, so about 12 million looks. The log does not name the pattern. The fill's 1,707 marks with 3,763 points do: only Along gives bent lines, and so more than two points a mark.
- **The made-up sample is worked out on every tap, though nobody sees it.** Since [[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]] the screen shows the user's own drawing; the made-up scene is only for when no area was found.

## Definition of Done
- [x] Along finds the cells of all its lines in one pass over the area, in Shape tone and in Edge tone.
- [x] The marks are the same as before, number for number: compared with the old code over all patterns, hands and shadings, on several shapes.
- [x] Once the marks of the user's own drawing are ready, the made-up sample is not worked out. When no area is found it still is, with the settings on the screen.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [x] On the tablet: a tap with the preset "Loose pen" on the same rectangle shows its result in about 2 seconds or less (log line "tap to result", [[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]], step 12). Evidence: on 1.0.11, 2026-12-23, "Loose pen" on Edwin's rectangle showed its result in 1,377 ms (Medium) and 1,627 ms (Fine) ([[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]], Notes).

## Outcome
- `tracingWork` in `src/tone.ts` goes over the area once and lists, for each line, the cells it can cross. `levelPaths` then looks at those only.
- Three smaller costs went as well: the fade made a throwaway object for every point it was asked about, a table for lines that break up was built when none did, and every cell cost four extra function calls. The fade is shared, so Shading Form is faster with every pattern.
- `workNeeded` in `src/plan.ts` leaves the made-up sample out while the marks on the screen are the user's own. The area and its marks now come first in the order of work, and the made-up sample last.
- **Same marks:** a script that is not kept compared the old and the new code in 4,536 cases (four shapes, three patterns, all hands, three sizes, six shadings, and 2,160 bands of Edge tone): 906,278 marks, none different. A unit test keeps the fingerprints of 32 fills recorded with the old code.
- **Times on the Mac,** in Hermes, the JavaScript engine the tablet uses, for the rectangle of the log:

| Settings | Before | After |
|---|---|---|
| Along, Loose, Breaks up, Form, Density 60 | 974 ms | 149 ms |
| The same, Size Fine | 1,964 ms | 258 ms |
| Along, Even, no shading | 485 ms | 81 ms |
| Lines, Form | 69 ms | 49 ms |
| Background covers Shade only, the background's own part | 534 ms | 247 ms |
| Lines, no shading (not changed) | 22 ms | 22 ms |

The tablet took 6 to 14 times as long as the Mac for the same work, so 1 to 2 seconds are expected there. That is a guess until it is measured.

## Handoff
- 2026-12-22 17:45: built 1.0.9 (versionCode 28) with [[TASK-0076-The-Sample-Answers-Fast-With-Lines-Along-The-Outline]] and the measured times per mark, `COMPARE_NATIVE_WITH_JS` still on. `ToneFill.snplg` is 947,407 bytes, md5 92dae0b2e0aa5559d34fc58015e9f5a3; the same md5 is in /sdcard/MyStyle/ToneFill.snplg.
- **Done:** the code, its tests and the build. `npm test`: 824 tests in 13 suites.
- **Measured on 1.0.9, 2026-12-23, 06:24 to 06:25** (Edwin's own run, read from the tablet's log afterwards): working out the marks took 2,069 to 2,371 ms. "tap to result" was 2,993 and 3,237 ms for one tap, and 6,530 ms for two taps. On 1.0.8 one change took 7.6 to 14.5 s. The log does not name the settings. The fill after it drew 616 lines with 2,848 points, so the lines were bent, as with "Loose pen". The goal of about 2 seconds is not met on 1.0.9, and about 2.3 of the 3 seconds are the marks, which 1.0.10 does not make faster.
- **Measured on 1.0.10, 2026-12-23:** still 4.3 and 5.4 s for the slow taps, so the last box is not met. [[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]] is the step this note named for that case.
- **Next:** check the last box with the build of [[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]].
- **Blocked on:** the tablet, which only Edwin can use. The last box above needs it. At 2026-12-22 18:13 the log showed that the plugin was loaded again at 18:04:12 and no tap since. The log does not say which version was loaded, so it is not known whether 1.0.9 is installed.
- **The recording on the Mac ended at 19:33:18,** when the tablet's cable came out. After 18:04 it holds one more load of the plugin (18:27:25) and one opening of Shape tone on the same rectangle (18:28:05, 126,170 cells) with the default settings: pattern Lines, Density 30. The marks were there after 4.3 s, and 2.1 s of that was the comparison with JavaScript. No tap, no "Loose pen" and no fill were recorded after it, so the last box is still open. The next run needs the cable in and a new recording: `adb logcat -v time | rg --line-buffered TFTIME`. Edwin was asked to tap "Loose pen", press "+" at Density three times, fill with Replace on, and make one small fill with Dots.
- **Edwin's words:** 2026-12-22: "I have filled the rectangle, the previews were alsoe very slow. Can we do something about that?"
- **Set aside:** turning off `COMPARE_NATIVE_WITH_JS`, which adds about 2 seconds to the first opening after the plugin starts. [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]] still needs it.

## Notes
- Risk scan: no trigger applies. Impact analysis: the project has no `REQ-*` or `ADR-*` notes. [[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]] keeps the made-up scene as the stand-in, and this task keeps that.

## Close-out, 2026-12-24
The walk of 2026-12-24 measured 557 to 1,486 ms from tap to result on the large rectangle, with crossed lines.
