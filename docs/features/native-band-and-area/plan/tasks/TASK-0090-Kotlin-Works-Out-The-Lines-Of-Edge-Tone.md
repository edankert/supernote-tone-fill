---
type: "[[task]]"
id: TASK-0090
title: "Kotlin works out the lines of Edge tone"
status: doing
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-24
source: ["Edwin, 2026-12-23: \"Done ... It took very long to read the original page for edge tone, note along was selected as the fill pattern ...\""]
parent: "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"
effort: "L"
due: ""
depends: ["[[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]", "[[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]]"]
blocks: []
related: ["[[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]]", "[[TASK-0078-Kotlin-Draws-The-Tone-In-Both-Pictures]]", "[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]"]
---

# Kotlin works out the lines of Edge tone

Edge tone took 25.5 s to open on Edwin's big shape with the pattern Along. About 16.4 s of that was the comparison with the JavaScript, which [[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]] switches off. About 9 s remain, and the lines are the largest part. JavaScript still works them out for Edge tone. Shape tone's lines come from the plugin's Kotlin module since [[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]]. After this task Edge tone's do too, and they stay the same lines.

**Measured on the tablet, 1.0.19, 2026-12-23, 12:51:59 to 12:52:25** (one outline of 2,568 points, 22,879 cells in the band):

| Part | Time |
| --- | --- |
| The made-up scene, the lasso and the outline | 1.6 s |
| The band: Kotlin 1.1 s, unpacking in JavaScript 1.2 s | 2.3 s |
| The band's share | 0.3 s |
| **The comparison with the JavaScript** | **16.4 s** |
| **The lines, in JavaScript** (Along, Size Fine, Hand Loose) | **4.1 s** |
| Both pictures | 0.5 s |

A tap that changes only the lines took 2.2 s (Crossed) and 3.1 s for them. Three taps on Width and Density together took 11.8 s: each new band came with its lines.

## Constraints
- Fill and both pictures use the same lines, from the same piece of the screen's work (`marks` in `src/plan.ts`).
- The JavaScript stays, as the fall-back and as the rule the Kotlin copies.
- The rules do not change. No new package.
- The made-up scene on the Tone and Shadow pages stays in JavaScript.

## Definition of Done
- [x] **A plain Kotlin object works out the lines of a band,** with no Android types. It copies `edgeLines` of `src/tone.ts` for every pattern, Strokes and Solid included, and shares the code of `ToneFillLines.kt` where the rule is the same. Comments name the JavaScript function each part copies. *`ToneFillEdgeLines.kt`.*
- [x] **The same lines as the JavaScript.** A fixture shared by jest and JUnit covers each pattern, Hand, Size, Toward the light, Shade, Boundary, Core, Shadow and Width, on closed and open lines. Both sides give the same number of lines in the same order, each point within 0.01 page pixel, and the same widths. *`edge-lines-fixture.txt`, 296 cases, passes in jest and in JUnit.*
- [x] **The background's lines** (`edgeBackgroundLines`) take the same route. *`backgroundLines` in Kotlin, asked for by the same call.*
- [x] **The band does not cross again.** The module works from the band it keeps under a number. When it no longer has it, the band is found again once, or JavaScript takes over. *Tests in `native-screen.test.ts`.*
- [x] **JavaScript unpacks only what it uses.** With the lines from Kotlin, the large parts of the band are unpacked only when something asks for them, such as the fall-back. *Counted in `native-screen.test.ts`; see Outcome.*
- [x] **The pictures are drawn from the lines Kotlin holds,** as in Shape tone. *`ToneFillGridModule.kt` keeps the lines under their number, by the same code as Shape tone; the screen passes the number to the pictures. Not seen on the tablet.*
- [x] **When it does not work, the screen still does:** a missing module, another version, or an error gives the JavaScript's lines and a reason in the log. A late answer for older settings is never shown or filled with. *Tests in `native-screen.test.ts`; a missing module or another version takes the check Shape tone already uses.*
- [x] The log says `screen: marks native <n> ms (in Kotlin <m> ms)` for Edge tone too. The module's version goes up on both sides. *Same code as Shape tone; version 9 in `ToneFillNative.kt` and `src/supernote.ts`.*
- [x] Changing one rule in Kotlin makes a JUnit test fail; tried once and put back. *Changed the half gap at a corner in `ToneFillEdgeLines.kt`; the JUnit test failed (138 strokes expected, 137 found). Put back.*
- [x] `npm test`, `npx tsc --noEmit`, `npm run lint` and `cd android && sh ./gradlew :app:testDebugUnitTest` pass, and [[TST-0001-Unit-Tests]] has the run. *Numbers under Outcome.*
- [x] On the tablet: Edge tone with Along on the big shape opens in about 5 s or less. Evidence: 2.6 s on 1.0.23 (density 30, 857 lines), 2026-12-23, 15:56.

## Outcome (2026-12-23, on the Mac; nothing has run on the tablet)

The plugin's Kotlin module now works out Edge tone's lines, and the background's lines, from the band it already holds. The module version is 9. The rules in `src/tone.ts` did not change.

**Checks:** `npx jest --silent` ran 16 suites and 971 tests, 0 failed. `cd android && sh ./gradlew :app:testDebugUnitTest --rerun-tasks` ran 43 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` are clean.

**What JavaScript still unpacks at once:** the band's size and origin, its count of cells, its bounds, the free ends and the lines of the drawing. The "found" sentence and the made-up scene read these. It unpacks the nearest piece of line per cell, the enclosed cells, the ink cells, the walls, the probes and the band's cells only when something asks. Replace asks for the cells and the nearest pieces. The JavaScript fall-back asks for everything it reads.

**Decisions where this note was silent:**
- The module packs the lines as it packs Shape tone's.
- The band without ink under it (for the background) is asked from the same kept band when both want the same setting.
- With the comparison on, Shape tone's and Edge tone's lines are each compared once. The comparison stays off.

**Last-bit risk:** a run exactly 4 px long is kept or dropped by the last bit of the arithmetic. The fixture found one with Layered at density 70: Node and the Mac's Java differ in the last bit of `pow(0.3, 1/3)`, and one side drew 367 lines, the other 368. `StrictMath.pow` did not change it, so Kotlin uses `kotlin.math.pow`, as `ToneFillLines.kt` does. The fixture's case now uses density 60. On the tablet both sides may use the same Android maths library, but only the comparison on the tablet can show it. `hypot`, `cos`, `sin` and `atan2` could differ in the same way at such a tie.

**Times on the Mac** (a made-up shape of 601 points, not Edwin's): JavaScript under Hermes took 28 to 109 ms for the lines, median of 3, and 1 to 2 ms to unpack Kotlin's answer, median of 5. Kotlin on the Mac's Java took 3 to 6 ms (best of 15, first run 10 to 52 ms) for the band's share, the lines and the packing. These say nothing about the tablet's times, only that unpacking the lines costs little next to working them out.

**Only the tablet can show:** the opening time of about 5 s, that version 9 loads, that the lines equal the JavaScript's there, and how the pictures look.

## Notes
- **On the tablet, 1.0.20, 2026-12-23, 13:14 to 13:16** (the comparison off, the lines still in JavaScript): Edge tone opened on the big shape in 6.3 s with the pattern Lines, of which 0.9 s for the lines. With Along the lines took 2.8 s (Size Medium), 3.2 s (Fine) and 4.0 s (Fine, Density 40) after a tap. With a new band they took 7.9 s and 7.3 s. These are the numbers to compare 1.0.21 with.
- The feature left the lines out on purpose, and named them as the follow-up when they turned out to be the next slow step. They now are.
- **Edwin, 2026-12-23, still on 1.0.20:** "the edge fill feels slower then the shape fill, could this be the case?" and "Also in the preview it feels slower". The log agrees. With Along, Edge tone took 3.3 to 4.6 s from a tap to the result, and Shape tone 1.1 s. The lines were the difference: JavaScript worked out Edge tone's, Kotlin Shape tone's.

## On the tablet, 1.0.21 (2026-12-23, 13:58 to 13:59)
- **Kotlin worked out all lines of Edge tone;** no fall-back in the log. Edge tone opened on the big shape in 4.0 s with the pattern Lines, against 6.3 s on 1.0.20.
- **A tap with Along** took 0.9 s (Medium) and 1.0 s (Fine), against 3.3 and 3.8 s. With a new band, two taps close together took 4.1 s. The lines alone had taken 7.9 s and 7.3 s there; now 1.2 s and 0.9 s.
- **Not measured:** opening with Along already chosen. Its lines took 0.4 s after a tap and those of the pattern Lines 0.24 s at opening, so about 4.2 s is expected. The next opening shows it, because the choice is remembered.
- **The fill** took 29.2 s for 1,371 strokes. [[TASK-0091-Nearby-Tone-Goes-Back-Without-Being-Copied]] takes that up.

## Handoff (2026-12-23, 13:19)
Build 1.0.21 (versionCode 40) is in `MyStyle` on the tablet and pushed. It ran there at 13:58; the results are in the section above. Left to do: read the opening time in the log the next time Edge tone opens with Along.

## Opening with Along, on 1.0.22 (2026-12-23, 14:22:52)
- **Edge tone opened in 5.8 s** on the big shape with Along, Fine, Density 50 and Core, right after a fill. The goal was about 5 s or less, so the last box stays open. The lines took 1.2 s of it and the band 1.0 s, both in Kotlin.
- **The made-up example is now the largest part.** The screen works it out in JavaScript before it reads the selection, and shows it until the user's own drawing is ready. It took about 2.5 s here (its band 1.6 s, its lines 0.9 s), and the reading of the selection waited for it. On the first opening of the day, with the pattern Lines, it took 1.1 s.
- **A way out, not decided:** leave the example out on opening, and leave the two boxes empty until the drawing is ready. Opening should then take about 3.3 s here. [[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]] says the example shows meanwhile, so this is Edwin's choice. Edwin chose it the same day; [[TASK-0095-Edge-Tone-Opens-Without-The-Made-Up-Example]] does it.

## Close-out check, 2026-12-24
All boxes are ticked. It stays open because Edge tone's Kotlin lines were never compared with the JavaScript on the tablet; the comparison was off from 1.0.20.
