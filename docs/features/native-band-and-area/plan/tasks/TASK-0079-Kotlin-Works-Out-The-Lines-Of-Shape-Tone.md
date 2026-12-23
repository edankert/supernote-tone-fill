---
type: "[[task]]"
id: TASK-0079
title: "Kotlin works out the lines of Shape tone"
status: doing
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-23
source: ["Edwin, 2026-12-22: \"I have filled the rectangle, the previews were alsoe very slow. Can we do something about that?\""]
parent: "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"
effort: "L"
due: ""
depends: ["[[TASK-0052-The-Closed-Area-Search-In-Kotlin]]", "[[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]", "[[TASK-0078-Kotlin-Draws-The-Tone-In-Both-Pictures]]"]
blocks: []
related: ["[[TASK-0076-The-Sample-Answers-Fast-With-Lines-Along-The-Outline]]", "[[TASK-0028-A-Tap-Answers-At-Once]]", "[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]]"]
---

# Kotlin works out the lines of Shape tone

With the preset "Loose pen" the sample still follows a tap only after 4 to 5 seconds. Nearly all of that time goes to working out the lines in JavaScript. After this task the plugin's Kotlin module works them out, as it already does for the closed area, and the lines stay the same.

**Measured on the tablet, build 1.0.10, 2026-12-23** (Edwin's run, read from the log):

| What | Working out the lines | Tap to result |
|---|---|---|
| 07:40:43, one tap, rectangle of 119,300 cells | 4,730 ms | 5,363 ms |
| 07:41:30 to 07:41:48, four taps, same rectangle | 1,786 to 1,950 ms | 2,310 to 2,489 ms |
| 07:42:31, one tap, same rectangle | 3,269 ms | 4,310 ms |
| 07:44:51 and 07:46:08, opening on a shape of five straight lines, "Loose pen", Size Fine, Density 30 | 5,378 and 5,364 ms | (an opening, no tap) |
| 07:46:21, one tap, same shape | 258 ms | 1,016 ms |

The log does not name the settings of a tap. The fill after the first taps used "Loose pen" with Size Fine. The two pictures take 0.3 to 0.9 s after the lines are known, of which 0.1 to 0.25 s is in Kotlin. With 2,713 lines the sample's picture took 773 ms, and only 151 ms of that was drawing. The rest is mostly the lines crossing from JavaScript to Kotlin and the file loading.

Constraints:
- Fill and the two boxes use the same lines, from the same piece of the screen's work (`marks` in `src/plan.ts`). That stays so on both routes.
- The JavaScript stays, as the fall-back and as the rule the Kotlin copies.
- Edge tone's lines (`edgeLines`) stay in JavaScript. This task covers `toneLines`.
- No new package. No other plugin's code or name in the code, its comments or the README.
- The Supernote's feature is "Smart Straight Line". Never write "shape tool".

## Definition of Done
- [ ] **A plain Kotlin object works out the lines,** with no Android types, as `ToneFillArea` does. It copies `toneLines` of `src/tone.ts` step by step for every pattern (Lines, Crossed, Layered, Dots, Along, Solid), with the fades (None, Flat, Form and the direction ones), Hand, Toward the light, Reach, Boundary, Core and Inner shapes Each. A comment names the JavaScript function each part copies.
- [ ] **The same lines as the JavaScript.** A fixture shared by jest and JUnit, made as `area-fixture.txt` was, holds the JavaScript's answer for each pattern, hand, size and shading on at least four shapes, and an environment variable regenerates it. The two sides give the same number of lines in the same order, with each point within 0.01 page pixel and the same widths. The random numbers of Hand are the same sequence.
- [ ] **The area does not cross again.** The module keeps the last few areas it found under a number, as it keeps the bands, and works out the lines from that number. When the number is no longer kept, the area is found again once or JavaScript takes over.
- [ ] **The pictures are drawn from the lines Kotlin already holds,** so the lines are not sent back for them. The user's own lines go along once.
- [ ] **The answer unpacks quickly.** The lines come to JavaScript packed (as the area and the band do), and the time to unpack 3,000 lines under Hermes on the Mac is measured and written in Notes.
- [ ] **When it does not work, the screen still does.** If the module is missing, has another version or answers an error, JavaScript works out the lines as before, and the log says why. An answer for settings that have since changed is dropped, and never shown or filled with.
- [ ] **The background's lines** ("Background covers", TASK-0034 and TASK-0036) take the same route.
- [ ] **The device log** says `screen: marks native <n> ms (in Kotlin <m> ms)`, and the line "tap to result" names Pattern, Size, Hand, Shading and Density, so a time can be matched with its settings.
- [ ] **The comparison on the tablet** (`COMPARE_NATIVE_WITH_JS`) also compares the lines, once after the plugin starts, and logs how many differ. It runs after both pictures are on the screen, so it does not delay the result.
- [ ] The module's version goes up on both sides (`ToneFillNative.VERSION`, `NATIVE_VERSION`).
- [ ] Changing one rule in Kotlin makes a JUnit test fail. This is tried once, restored, and written in Notes.
- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint` and `cd android && sh ./gradlew :app:testDebugUnitTest` pass, and [[TST-0001-Unit-Tests]] has the run.
- [ ] On the tablet: "Loose pen" on Edwin's rectangle shows its result in about 2 seconds or less ("tap to result"), and the comparison says that no line differs.

## Notes
- JavaScript numbers are 64-bit floats: use `Double` for coordinates. `Math.sin`, `cos`, `exp` and `pow` may differ in the last bit between Hermes, Node and Android. Where such a difference could change a choice (a tie, a rounding), say so here.
- Set aside: only porting the pattern Along. It is the slowest one, but the fades cost time with every pattern (on the Mac, Lines takes 22 ms without shading and 49 ms with Form, [[TASK-0076-The-Sample-Answers-Fast-With-Lines-Along-The-Outline]]), and one route for all patterns is easier to check than two.
