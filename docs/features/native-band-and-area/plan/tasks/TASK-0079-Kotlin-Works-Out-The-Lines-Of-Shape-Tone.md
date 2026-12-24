---
type: "[[task]]"
id: TASK-0079
title: "Kotlin works out the lines of Shape tone"
status: doing
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-24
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
| 07:40:43, one tap, the big curved outline (119,300 cells, one line of 2,568 points) | 4,730 ms | 5,363 ms |
| 07:41:30 to 07:41:48, four taps, same outline | 1,786 to 1,950 ms | 2,310 to 2,489 ms |
| 07:42:31, one tap, same outline | 3,269 ms | 4,310 ms |
| 07:44:51 and 07:46:08, opening on the rectangle (five straight lines), "Loose pen", Size Fine, Density 30 | 5,378 and 5,364 ms | (an opening, no tap) |
| 07:46:21, one tap, same rectangle | 258 ms | 1,016 ms |

The log does not name the settings of a tap. The fill after the first taps used "Loose pen" with Size Fine. The two pictures take 0.3 to 0.9 s after the lines are known, of which 0.1 to 0.25 s is in Kotlin. With 2,713 lines the sample's picture took 773 ms, and only 151 ms of that was drawing. The rest is mostly the lines crossing from JavaScript to Kotlin and the file loading.

Constraints:
- Fill and the two boxes use the same lines, from the same piece of the screen's work (`marks` in `src/plan.ts`). That stays so on both routes.
- The JavaScript stays, as the fall-back and as the rule the Kotlin copies.
- Edge tone's lines (`edgeLines`) stay in JavaScript. This task covers `toneLines`.
- No new package. No other plugin's code or name in the code, its comments or the README.
- The Supernote's feature is "Smart Straight Line". Never write "shape tool".

## Definition of Done
- [x] **A plain Kotlin object works out the lines,** with no Android types, as `ToneFillArea` does. It copies `toneLines` of `src/tone.ts` step by step for every pattern (Lines, Crossed, Layered, Dots, Along, Solid), with the fades (None, Flat, Form and the direction ones), Hand, Toward the light, Reach, Boundary, Core and Inner shapes Each. A comment names the JavaScript function each part copies.
- [x] **The same lines as the JavaScript.** A fixture shared by jest and JUnit, made as `area-fixture.txt` was, holds the JavaScript's answer for each pattern, hand, size and shading on at least four shapes, and an environment variable regenerates it. The two sides give the same number of lines in the same order, with each point within 0.01 page pixel and the same widths. The random numbers of Hand are the same sequence.
- [x] **The area does not cross again.** The module keeps the last few areas it found under a number, as it keeps the bands, and works out the lines from that number. When the number is no longer kept, the area is found again once or JavaScript takes over.
- [x] **The pictures are drawn from the lines Kotlin already holds,** so the lines are not sent back for them. The user's own lines go along once.
- [x] **The answer unpacks quickly.** The lines come to JavaScript packed (as the area and the band do), and the time to unpack 3,000 lines under Hermes on the Mac is measured and written in Notes.
- [x] **When it does not work, the screen still does.** If the module is missing, has another version or answers an error, JavaScript works out the lines as before, and the log says why. An answer for settings that have since changed is dropped, and never shown or filled with.
- [x] **The background's lines** ("Background covers", TASK-0034 and TASK-0036) take the same route.
- [x] **The device log** says `screen: marks native <n> ms (in Kotlin <m> ms)`, and the line "tap to result" names Pattern, Size, Hand, Shading and Density, so a time can be matched with its settings.
- [x] **The comparison on the tablet** (`COMPARE_NATIVE_WITH_JS`) also compares the lines, once after the plugin starts, and logs how many differ. It runs after both pictures are on the screen, so it does not delay the result.
- [x] The module's version goes up on both sides (`ToneFillNative.VERSION`, `NATIVE_VERSION`).
- [x] Changing one rule in Kotlin makes a JUnit test fail. This is tried once, restored, and written in Notes.
- [x] `npm test`, `npx tsc --noEmit`, `npm run lint` and `cd android && sh ./gradlew :app:testDebugUnitTest` pass, and [[TST-0001-Unit-Tests]] has the run.
- [x] On the tablet: "Loose pen" on Edwin's rectangle shows its result in about 2 seconds or less ("tap to result"), and the comparison says that no line differs.

## Notes
- **On the tablet, 1.0.11, 2026-12-23:** "Loose pen" showed its result in 1,377 ms with Size Medium and 1,627 ms with Size Fine ("tap to result"), in place of 4 to 5 s. Going back to a setting already tried took 513 ms, and Dots 0.6 to 1.1 s. The one comparison after the start had 247 lines on both sides and none differed. It ran on the plain Lines pattern, so the lines of "Loose pen" themselves are compared on the Mac only.
- JavaScript numbers are 64-bit floats: use `Double` for coordinates. `Math.sin`, `cos`, `exp` and `pow` may differ in the last bit between Hermes, Node and Android. Where such a difference could change a choice (a tie, a rounding), say so here.
- Set aside: only porting the pattern Along. It is the slowest one, but the fades cost time with every pattern (on the Mac, Lines takes 22 ms without shading and 49 ms with Form, [[TASK-0076-The-Sample-Answers-Fast-With-Lines-Along-The-Outline]]), and one route for all patterns is easier to check than two.
- **Times on the Mac** (2026-12-23), for a rectangle of 119,798 cells, Size Fine. JavaScript is the median of 3 runs of `toneLines` under Hermes (`hermes -O`, the source compiled with React Native's Babel preset). Unpacking is the median of 5 runs of `linesFromNative` under Hermes. Kotlin is `toneLines` plus `pack` on the Mac's JVM, first run and best of 15.

| Settings | Lines | JavaScript, Hermes | Unpack, Hermes | Kotlin first / best |
|---|---|---|---|---|
| Along 0, density 30, Loose, Breaks up, no shading | 1,652 | 289 ms | 10 ms | 73 / 12 ms |
| Along 0, 30, Loose, Breaks up, Form (outline) | 2,044 | 295 ms | 12 ms | 25 / 9 ms |
| Lines 45, 30, Loose, Breaks up, Form (lit) | 1,560 | 222 ms | 8 ms | 32 / 7 ms |
| Lines 45, 60, Loose, Breaks up, Flat | 4,491 | 189 ms | 23 ms | 46 / 6 ms |
| Lines 45, 30, Loose, Breaks up, no shading | 1,703 | 83 ms | 9 ms | 20 / 4 ms |
| Crossed 45, 50, Loose, Breaks up, round fade | 3,180 | 181 ms | 16 ms | 66 / 6 ms |
| Layered 45, 70, Loose | 5,645 | 251 ms | 29 ms | 11 / 5 ms |
| Dots 45, 30, Loose | 4,775 | 17 ms | 24 ms | 2 / 0.4 ms |

- **Unpacking 3,000 straight lines** (176,000 base64 characters) takes 15 ms under Hermes on the Mac. Most of it is the base64 decode. If the tablet is about 29 times slower than the Mac (TASK-0052's figure), that is about 0.4 s, and 0.8 s for the 5,645 lines of Layered. Dots is cheap to work out in JavaScript (17 ms) and unpacking it costs more (24 ms), so Dots may not get faster on the tablet.
- **Where the two sides can differ.** On these settings Kotlin on the JVM and JavaScript under Hermes gave the same number of lines, with no point more than 0.01 page pixel apart. Ten settings were equal to the last bit. Layered differed by at most 0.0000000000005 pixel. Sine, cosine, arc tangent and power may differ in the last bit between engines. A rounding or a tie on such a value (a floor, ceil or round in the line positions, or two equal distances) could then choose differently, and add, drop or move one line or dot. The fixture and the runs above show no such case. The tablet has not been compared: there both Hermes and Kotlin use Android's maths library, which the JUnit run on the Mac does not.
- **A changed rule fails the test.** Tried on 2026-12-23: swapping the last two values of the Flat fade's line order (`FADE_ORDER`) in `ToneFillLines.kt` made `sameLinesAsTheJavaScriptOnTheSharedFixture` fail. The file was restored.

## Outcome
The module works out the lines of Shape tone and of its background, and the screen uses them with the JavaScript as the fall-back. Nothing has run on the tablet.

- **Added:** `ToneFillLines.kt` (the rule), `toneLines` in `ToneFillGridModule.kt`, the module version 5, `linesFromNative` in `src/tone.ts`, the `marks` route in `src/plan.ts`, and the fixture `lines-fixture.txt` with its jest and JUnit tests (727 cases on five shapes; `UPDATE_LINES_FIXTURE=1` regenerates it).
- **Choices where the note was silent:** the lines are packed as 64-bit floats; the module keeps the last 4 areas; when an area is no longer kept it is found again once, then JavaScript takes over; an area worked out in JavaScript gets its lines in JavaScript; the user's own lines go along inside the request for the lines, and are sent again only if the module has dropped the marks; a late answer is kept under its own settings and never shown under others; the comparison runs 500 ms after both pictures show the lines; "tap to result" names the settings by their internal values. Edge tone and the made-up scene of the sample stay in JavaScript.
- **Fixed on the way:** tapping back to settings the screen already had, while an answer for other settings was still coming, would have made the late answer the current one. This also held for the area.
- **Tests:** `npx jest --silent` 866 passed, 0 failed (15 suites); JUnit 30 passed, 0 failed (5 new in `ToneFillLinesTest`); `npx tsc --noEmit` and `npm run lint` clean. One earlier jest run lost the worker of `note-file.test.ts` to a SIGSEGV; that suite passed alone and in the full runs after it.
- **Not proven without the tablet:** that the box about 2 seconds is met, that no line differs there, and that the bridge code in `ToneFillGridModule.kt` runs. It compiles, and jest tests the screen's side against a stand-in module, but no test calls the Kotlin bridge itself.

## Handoff

**2026-12-23, 08:48. Every box is ticked. It stays open for the walk of [[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]], which covers it.** Edwin used 1.0.11 on the tablet, and "Loose pen" answered in 1.4 to 1.6 s. The numbers are in Notes.

- **After this task:** Fill itself becomes faster, planned in [[FEAT-0014-Fill-Is-Much-Faster]] (commit c3debcf). Edwin, 2026-12-23: "yes, Fill itself should be faster too ... can we not read the page with kotlin as well?" It starts after this task, because both change `src/supernote.ts` and `ToneFillGridModule.kt`. Steps 1 and 2 of [[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]] should go into the same build as this task, 1.0.11, so that Edwin needs one tablet session.
- **Answered by Edwin, 2026-12-23:** the picture of the whole area with its movable frame (1.0.10) is what he meant by "making more of the shape visible on the page and allowing scrolling": "the picture with the movable frame covers exactly that, the text was for a previous version". He also wants both boxes a little smaller: [[TASK-0084-The-Two-Preview-Boxes-Are-A-Little-Smaller]], for the same build.
- **Set aside:** smaller preview boxes to win time. Edwin asked for them only "if this makes it faster", and they would win hardly anything, because the lines are worked out for the whole area.

## Close-out check, 2026-12-24
All boxes are ticked. It stays open because the lines of "Loose pen" were compared with JavaScript on the Mac only; the tablet comparison ran on plain Lines.
