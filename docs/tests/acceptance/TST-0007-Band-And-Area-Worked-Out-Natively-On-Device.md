---
type: "[[test]]"
id: TST-0007
title: "Edge tone's band and Shape tone's area worked out natively on a Supernote"
status: active
owner: user:edwin
created: 2026-12-18
updated: 2026-12-28
source: ["Edwin, 2026-12-18: \"we have done the probe in the persepective project write up the implementation feature instead\""]
scope: feature
level: acceptance
entrypoint: "Edge tone and Shape tone lasso buttons"
command: ""
last_verified: ""
covers: ["[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]", "[[FEAT-0008-Tone-Fill-1-0-1]]"]
issues: ["[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]"]
tasks: ["[[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]]", "[[TASK-0057-One-Pass-For-The-Marks-Band-And-The-Backgrounds-Band]]", "[[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]]", "[[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]"]
area: "Speed"
after: ["[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0004-Edge-Tone-On-Device]]"]
---

# Edge tone's band and Shape tone's area worked out natively on a Supernote

## Purpose
Shows on the tablet that Tone Fill's Kotlin module loads, finds Edge tone's band beside a page-long line in under 5 seconds and Shape tone's closed area in under half a second, and gives the same cells as the JavaScript. It checks [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]].

## Setup
A build from `npm run build:plugin` with the native module is installed (`npm run install:device`, then Settings → Apps → Plugins). The comparison with the JavaScript is off since 1.0.20. After a change to the Kotlin, set `COMPARE_NATIVE_WITH_JS` in `src/plan.ts` to true for one build; the first area and the first band then take much longer. The Supernote is connected by USB, so the log can be read with `adb logcat`; read it within a minute or two of each step, since the tablet keeps only the last minute or two. On one page:
- one open curved line from the top of the page to the bottom, about 1134 × 1949 px (as in ISS-0001's repro);
- elsewhere, or on a second page, a closed freehand outline about a third of the page wide (as in ISS-0002's repro).

## Steps
1. Restart the plugin, for example by restarting the Supernote, so the log has the lines of the host loading it. In a build that compares, the first band after the start runs the comparison.
2. Lasso the long line and tap "Edge tone". Wait until the band under the title bar gives the count and the time.
3. Tap Width while the screen still says "Working out the tone…". Then tap "Cancel" and open Edge tone on the same lasso again.
4. On the Tone page set Shade White, and set the Background to Dark grey. Go back to the main screen and wait for the count.
5. On the Shadow page set Width Wide, go back and wait for the count; then Width Narrow again, and go back.
6. Lasso the closed outline and tap "Shape tone". Tap Close gaps Small, then Off, then Large; tap Inner shapes Skip, then Fill. Watch when each choice turns black.
7. Tap Fill once on each screen and look at the tone.
8. Read the lines from the log: `adb logcat -d | rg 'TFTIME|nativeCodePackage|getPackages|ClassNotFound|Failed to load'`.

## Expect
- The host log has `load nativeCodePackage` and `getPackages packageName:com.tonefill.` followed by Tone Fill's package, and no ClassNotFound or "Failed to load" lines.
- Each "TFTIME screen: band native N ms" for the long line has N under 5000, and no line says "native unavailable".
- In step 3, Width turns black within a second while the band is still being worked out, and "Cancel" closes the screen at once.
- A choice of Close gaps or Inner shapes tapped before logs "area kept". Each "TFTIME screen: area native N ms" for the outline has N under 500, and each tapped choice turns black within a second. The first area after the plugin is loaded may take about 0.7 s.
- In step 4 the band with Shade White and Background Dark grey is worked out once for the marks and the background: one "band native" line, about as long as the band of step 2, not two ([[TASK-0057-One-Pass-For-The-Marks-Band-And-The-Backgrounds-Band]]).
- In step 5, going back to Width Narrow shows the count at once, and the log says the band was kept rather than giving a new "band native" line ([[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]]).
- In the comparison build: "band compare cells … differ 0" and "area compare cells … differ 0".
- The tone drawn in step 6 looks as it did with build 1.0.0 for the same line and settings.

## Not this check
- How long a fill takes: that is the Supernote writing the marks, [[RISK-0001-A-Fill-May-Take-Too-Long]].
- Whether Edge tone's band is in the right place and fades correctly: that is [[TST-0004-Edge-Tone-On-Device]].
- Whether Shape tone's choices draw what they say: that is [[TST-0002-Tone-Fill-On-Device]].
- The fallback when the module is missing: the jest tests of [[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]] cover it, since `buildPlugin.sh` stops when it would build without the module.

## Evidence (fill after running)
- "Cancel" while the tone is worked out, 2026-12-28, 15:32, build 1.0.31 (versionCode 50), Edwin's tablet, read from the recorded log. **Held.** Edwin opened Edge tone on the 941-point line and tapped "Cancel" 1.2 s later, before the band was found. The screen closed 0.09 s after the lift. The marks were finished after that, with the screen already gone.
- Edge tone, 2026-12-28, 15:28 to 15:29, build 1.0.31 (versionCode 50), Edwin's tablet, read from the recorded log. **Held in part.** The line had 941 points, so it is shorter than the page-long one of step 4.
  - The band took 956 ms at the opening, then 584, 578 and 691 ms after the taps on the Shade row, the Background row and Width. Which tap was which is read from its place on the screen; the next opening, at 15:32, logged Shade White and a Background. So the band took no longer with a background.
  - "Cancel" was not tapped while the tone was worked out. After the tap on Width, Edwin tapped "‹" to leave the Shadow page, while the pictures were still being drawn. "Cancel" came 8 s later. The request was wrong: Width and "Cancel" are not on the same page.
- The first area after loading, 2026-12-28. Asked whether about 0.7 seconds is fine for finding the first shape after the plugin loads, Edwin: "yes". That accepts the 711 ms of 2026-12-24 against the 500 ms of Expect. On build 1.0.29 (versionCode 48), in the recorded log of 2026-12-28, the area of a 1,321-point outline took 642 ms (369 ms in Kotlin) at 10:38, and 155 ms (95 ms in Kotlin) at the next opening at 10:39. The plugin had been loaded more than an hour before the first of the two.
- Steps 2 to 7, 2026-12-24, 13:35 to 14:13, build 1.0.27 (versionCode 46), Edwin's tablet (1920 × 2560), the one walk of [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]], Edwin's answers with the recorded log. **Held in part.**
  - Edwin on walk step 11 (Edge tone on the page-long line, four questions): "yes, yes, yes, yes". On step 3 (the choices of Shape tone): "yes".
  - The long line had 2,005 points. Its band took 1,746 to 2,501 ms (limit 5,000). Width Wide and back to Narrow logged "band kept". No "native unavailable" was found in the log.
  - The closed area took 20 to 420 ms (limit 500), except the first one after the plugin was loaded: 711 ms, of which 570 ms in Kotlin.
  - A tap on the long line reached its result in 0.5 to 4.3 s; the choice itself turned black at once, by Edwin's answer.
  - Not checked: the host's own load lines (step 1 and the first line of Expect), which were not recorded, and the comparison with the JavaScript, which was taken out of the build in 1.0.20.
