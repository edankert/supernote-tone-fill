---
type: "[[change]]"
id: CHG-20261214-Sleep-Notice-And-Background
title: "A fill says when the tablet's sleep holds it up, and Shape tone's Tone page has a Background row"
status: merged
owner: user:edwin
created: 2026-12-14
updated: 2026-12-14
source: ["Edwin, 2026-12-14, after trying build 0.1.13: \"I noticed that the screen (or at least the progress doesn't refresh unless you tocuh it with a finger or the stylus)\"", "Edwin, 2026-12-14: \"also, I think we are missing now all the fill options, we don't allow to set for different back and foreground colours, I thought this was usually a thing for manga shades where the back ground can be light grey and the foreground white or dark grey or black\"", "Edwin, 2026-12-14: \"Let's make the solid background as suggested.\""]
commit: "2a1c197"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]]", "[[TASK-0034-A-Background-Colour-Under-The-Marks]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]", "[[CHG-20261214-Shading-Page-And-Shape-Tone]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# A fill says when the tablet's sleep holds it up, and Shape tone's Tone page has a Background row

## Summary
If you used build 0.1.13, a fill now tells you when the Supernote's sleep is holding it up, and the Tone page of Shape tone has a new Background row. Nothing of build 0.1.14 has run on the Supernote: it is copied to `MyStyle` and waits to be tried. It holds everything of 0.1.13 too. The code is in two commits: 34c26d5 (the sleep, TASK-0033) and 2a1c197 (the Background, TASK-0034); the commit field names the last. Two commits before them plan the work (4719636 and 56b078f).

## The fill and the tablet's sleep
Edwin saw the progress bar stand still until he touched the screen. The device log of his fill with build 0.1.13 shows why. The tablet goes to sleep about five seconds after the last touch, with the plugin's screen still showing, and nothing runs while it sleeps. That fill drew 1,823 lines and took 12 min 53 s, of which the tablet slept for 406 s while the marks went in and for 193 s while the note reloaded. Awake, a line cost 79 ms, as before. The figures are on [[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]] and [[RISK-0001-A-Fill-May-Take-Too-Long]].

What the screen says now:
- **During a fill**, a line under the bar of squares reads: "The tablet goes to sleep when it is not touched, and the fill waits while it sleeps. Keep the pen near the screen to keep it going." It is always shown.
- **After a fill the tablet slept through**, the result line adds how long, for example "The tablet slept for 6 min 46 s of the 12 min 53 s." The screen no longer closes by itself after such a fill, so the line can be read.
- **The progress bar counts awake time only.** It no longer jumps ahead by the whole time a sleep took when the tablet wakes.
- **The device log** has one line for each sleep ("TFTIME sleep: 298.9 s asleep during draw") and the total at the end of the fill's last line.

The plugin cannot keep the tablet awake. A search of the plugin library and of the plugin host found no call that reaches the host's wake locks: `setFullAuto` does nothing in the host, and the host holds the tablet awake only while a plugin installs. So nothing was built for it, and the line says that keeping the pen near the screen keeps the fill going. That a hovering pen does so is not yet seen on the device; the log shows only that a pen event woke the tablet. TASK-0033's Outcome holds a short report for Supernote, which Edwin may send.

One more change is for later use. A fill of more than 200 marks sends its first 50 marks in an `insertElements` call of their own, and the rest in a second call, and the device log gives the time of each. If a call costs little time beside the time per mark, a later task can send marks in small groups so the progress bar shows marks really drawn.

The same sleep hits other plugins of Edwin. Each has an issue at triage: perspective guides ISS-0003, figure guides ISS-0004 and layer tools ISS-0001, with the suggested fix. See the handoff of [[TASK-0004-Run-The-First-Build-On-A-Supernote]].

## The Background row
The Tone page of Shape tone has a Background row under Shade: None, White, Light grey, Dark grey and Black, shown as squares like Shade's. It starts on None and is remembered with the other settings. Edge tone's Tone page does not show it.

With a colour chosen, one fill first covers the area with that colour and then draws the pattern's marks over it, in the Shade colour. Before, this took two fills: Solid in the background colour, then the pattern with "Old tone: Keep". Both kinds of marks sit on the chosen layer and carry the `tone-fill` tag, so "Old tone: Replace" removes both.

Three uses:
- Light marks on a dark area: white dots on Black for a night sky or snow, white lines for rain or the shine on dark hair.
- Darker marks on a grey area: black lines on Light grey give more steps of grey with fewer marks than dense hatching.
- A White background blanks out what was drawn under the tone.

How it behaves:
- Shading, Density, Hand, Angle and "Toward the light" change the pattern's marks only. Where the pattern fades out, the background stays even.
- With Pattern Solid the row is greyed out, because a solid tone is already one colour.
- When Background and Shade are the same colour the marks would not show, and the row's text says so ("The marks are the colour of the background, so they will not show. Change one."). Fill stays on.
- A preset neither sets nor clears the Background.
- A White background stops at the edge of the outline's ink, like White marks do; the other colours reach just under it, so no paper shows between the outline and a Black background.

What it costs: a background adds about one mark for every 3 px of the area's height. The first line before Fill counts them, for example "412 marks, 96 of them the background, about 43 seconds", and the 3,000-mark limit includes them. The sample draws the background under its marks, and the Tone row of the main screen names it when one is chosen. After a fill the message says "Drew 412 marks", since the marks are of two kinds.

The Tone page now scrolls. With the new row it is about 1,410 layout units high on a 1,365 unit screen, so "▼ More below" shows until the Background row is reached, as the Shading page did before [[TASK-0031-The-Shading-Page]].

## What is not fixed
- Settings are still lost when the Supernote restarts the plugin; see [[CHG-20261214-Fixes-After-Trying-Build-0-1-11]].
- A fill takes as long as the device makes it; awake, inserting a mark takes about 79 ms. A fill left alone is still held up by sleep.
- The Background has no finer stripe angles and no Edge tone version.

## Pictures

Made on the Mac by the plugin's own code (`fillMarks`, `fillGroups` and `drawnGroups`), not on the Supernote ([[TASK-0034-A-Background-Colour-Under-The-Marks]]).

### Marks over each background
The rows are Dots, Lines at 45 degrees and Crossed lines at 45 degrees, each in Shade Black and in White, each with no shading and with Form shading with the light at the top left. The columns are the five backgrounds: None, White, Light grey, Dark grey and Black. Each panel holds a ball 130 px across and a rectangle 130 by 110 px, at Density 30 %, Size Medium, with the number of marks and how many of them are the background. Where Background and Shade match, the panel is one flat colour.

![Dots, lines and crossed lines in Black and in White over each of the five backgrounds, with and without Form shading, on a ball and a rectangle](../images/background-under-marks.png)

## Impact
- Shape tone's Tone page: a ninth row, Background, under Shade, with five squares. The page scrolls to reach it, and shows "▼ More below" until it does. The plugin has no `SUR-*` surface notes.
- While a fill runs, a line about the tablet's sleep shows under the bar of squares; after a fill the tablet slept through, the result line gives the time slept and the screen stays open.
- Shape tone's main screen: the first line before Fill names the background's marks, and the Tone row ends with Background and its colour when one is chosen.
- Shape tone's sample draws the background under its marks.
- No new dependency, permission, environment variable or path. Risk scan: none of the triggers applies. [[RISK-0001-A-Fill-May-Take-Too-Long]] already holds the sleep figures. [[RISK-0002-Device-Calls-Not-Yet-Run]] gains one line: it is unproven that marks sent later in one call are drawn over marks sent earlier, which the Background relies on.

## Verification
- `npx jest --runInBand`: 4 suites, 513 tests, 0 failed (492 before these two tasks). `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0. Recorded on [[TST-0001-Unit-Tests]].
- Build 0.1.14 (versionCode 14) was made with `npm run build:plugin`. It was copied to `MyStyle` on the Supernote on 2026-12-14 with `npm run install:device` (md5 77db508b023512485c77cd6ba82abe90 on both sides) and replaces build 0.1.13 there.

## Not proven
Nothing of build 0.1.14 has run on the Supernote, so [[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]], [[TASK-0034-A-Background-Colour-Under-The-Marks]] and [[FEAT-0001-Tone-Fill-First-Version]] stay `doing`. Open on the device: that the notice and the "slept for" line appear and match the log; whether a pen held near the screen keeps the tablet awake; white dots on a Black background and black lines on a Light grey one look as on the sample; the marks lie over the background; Replace removes both (steps 43 to 45 of [[TST-0002-Tone-Fill-On-Device]]).

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: updated
- issues: not-applicable
- tests: updated
- workflows: not-applicable
- decisions: not-applicable
- risks: updated
- changes: new
- snapshot: updated

## Follow-ups
- [ ] Edwin tries build 0.1.14 from `MyStyle`, and the coordinator reads the device log over USB afterwards (lines starting `TFTIME`).
- [ ] Open questions for Edwin, none blocking: see the handoff of [[TASK-0004-Run-The-First-Build-On-A-Supernote]].
