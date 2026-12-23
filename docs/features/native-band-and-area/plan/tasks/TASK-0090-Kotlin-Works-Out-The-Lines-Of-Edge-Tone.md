---
type: "[[task]]"
id: TASK-0090
title: "Kotlin works out the lines of Edge tone"
status: doing
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-23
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
- [ ] **A plain Kotlin object works out the lines of a band,** with no Android types. It copies `edgeLines` of `src/tone.ts` for every pattern, Strokes and Solid included, and shares the code of `ToneFillLines.kt` where the rule is the same. Comments name the JavaScript function each part copies.
- [ ] **The same lines as the JavaScript.** A fixture shared by jest and JUnit covers each pattern, Hand, Size, Toward the light, Shade, Boundary, Core, Shadow and Width, on closed and open lines. Both sides give the same number of lines in the same order, each point within 0.01 page pixel, and the same widths.
- [ ] **The background's lines** (`edgeBackgroundLines`) take the same route.
- [ ] **The band does not cross again.** The module works from the band it keeps under a number. When it no longer has it, the band is found again once, or JavaScript takes over.
- [ ] **JavaScript unpacks only what it uses.** With the lines from Kotlin, the large parts of the band are unpacked only when something asks for them, such as the fall-back.
- [ ] **The pictures are drawn from the lines Kotlin holds,** as in Shape tone.
- [ ] **When it does not work, the screen still does:** a missing module, another version, or an error gives the JavaScript's lines and a reason in the log. A late answer for older settings is never shown or filled with.
- [ ] The log says `screen: marks native <n> ms (in Kotlin <m> ms)` for Edge tone too. The module's version goes up on both sides.
- [ ] Changing one rule in Kotlin makes a JUnit test fail; tried once and put back.
- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint` and `cd android && sh ./gradlew :app:testDebugUnitTest` pass, and [[TST-0001-Unit-Tests]] has the run.
- [ ] On the tablet: Edge tone with Along on the big shape opens in about 5 s or less.

## Notes
- The feature left the lines out on purpose, and named them as the follow-up when they turned out to be the next slow step. They now are.
