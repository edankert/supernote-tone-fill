---
type: "[[risk]]"
id: RISK-0001
title: "A fill may take too long, above all with dots"
status: open
owner: user:edwin
created: 2026-12-12
updated: 2026-12-23
source: ["Edwin, 2026-12-12, cockpit card cd31f679e47e in supernote-perspective-guides: its own plugin in a new repo, \"Yes, probe first\", and on what to fill: \"Not sure, what do the original manga apps do, I assume they draw on a lower layer and then how do they enable this can you review this? Also I am not sure how to actually select a free hand outline ... will need to test? We should be able to use dots ... not sure how to handle gradients as you suggest, I like the lines and crossed lines as well but we probably need to be able to select the density? I think we need lots of options for this to be useful.\"", "Edwin, 2026-12-12: \"Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)\""]
likelihood: high
impact: medium
mitigation: ["[[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[TASK-0010-Repeat-Tone-Menu-Item]]", "[[TASK-0028-A-Tap-Answers-At-Once]]", "[[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]", "[[TASK-0081-Kotlin-Reads-The-Page-And-The-Old-Tone]]", "[[TASK-0082-The-Lasso-Check-Reads-Through-Kotlin]]"]
related: ["[[FEAT-0014-Fill-Is-Much-Faster]]", "[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[FEAT-0003-Edge-Tone]]", "[[FEAT-0004-Shadows-And-The-Light]]", "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"]
---

# A fill may take too long, above all with dots

## Description
Every line and every dot of tone is one element on the page, and the Supernote takes time for each. Perspective Guides measured about 63 ms to make one element, and 48 lines took 4.2 s in one batch. An area a third of the page wide holds about 45 medium lines at 30 %, so roughly 5 to 8 s. The same area in medium dots holds about 350 dots, so close to a minute, and fine dots almost three times that. Edwin asked for dots ("We should be able to use dots"), so slow dots would make the pattern he asked for hard to use. Many elements also make the page heavier for the Supernote to open and redraw; how much is not known.

## Mitigation
- Planned: the plugin's Kotlin makes the strokes and reads the page, so a fill of 35 s should take about 15 s ([[FEAT-0014-Fill-Is-Much-Faster]], an estimate).
- Under way: draw the marks as pen strokes instead of straight lines. In a test of 100 long lines that took 3.8 s instead of 9.9 s, with the same look ([[FEAT-0013-Tone-Drawn-As-Pen-Strokes]]; supernote-event-probe TST-0018, 2026-12-22).
- The screen says before the fill how many marks it will draw and about how long that takes, and it refuses more than 3000 marks ([[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]).
- The time of each step goes to the device log, so the real cost per mark can be read over USB after a fill ([[TASK-0004-Run-The-First-Build-On-A-Supernote]]).
- A mirrored or round fade toward the middle cuts each line in two where it crosses the light part, so such a fill has more marks than a straight fade of the same area. The cost line shows the count before the fill ([[TASK-0005-More-Fades-On-A-Fade-Page]]).
- "Repeat tone" filled without the settings, but still showed a page with the progress bar, because a fill without any screen would show nothing for half a minute ([[TASK-0010-Repeat-Tone-Menu-Item]]). [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] removed Repeat tone, so every fill now starts from a screen that shows the bar.
- The line styles of [[FEAT-0002-Line-Styles]] draw more elements: Hand Loose draws one line as several strokes ([[TASK-0014-Hand-Row-And-Lines-That-Break-Up-Toward-The-Light]]), Layered adds up to four sets of lines ([[TASK-0015-Layered-Pattern]]), and Inner shapes "Each" can fill a whole drawing in one go ([[TASK-0017-Each-Enclosed-Area-Shaded-As-Its-Own-Form]]). Each task measures its extra marks and writes the number here. A whole drawing can pass 3000 marks; the screen then refuses the fill. Whether that limit changes is not decided.
- Measured for [[TASK-0014-Hand-Row-And-Lines-That-Break-Up-Toward-The-Light]] on the five shapes of `docs/images/hand-and-light.png` (bent pipe, thin-and-wide, ball, ring, cone; Medium, 30 %, 45°). Hand Steady draws as many elements as Even. Hand Loose with Lines draws 1.0 to 2.9 times as many elements as Even (the ball: 130 against 45); its strokes are straight, so the count is the same with polygons and with straight pieces. With Along, Even draws a handful of polygons and Loose 5.5 to 12 times as many (the ball: 121 against 22); drawn as straight pieces, Loose is 1.1 to 1.9 times Even's pieces. With Dots, Loose draws about as many dots as Even. "Toward the light" Breaks up adds the dashes and dots: with Lines at 135° lit from the top left, 1.7 to 4.7 times as many elements as Stops (the ball: 215 against 46).
- Measured for [[TASK-0015-Layered-Pattern]] on the same five shapes, at 90 %, 45° and no fade. Layered draws 1.1 to 1.3 times as many elements as Crossed at 90 %: at Medium the ball has 264 against 206 and the bent pipe 369 against 335; at Fine the ball has 528 against 414. With Hand Loose, Layered draws 1.2 to 2.9 times as many elements as with Even (the ball at Medium: 751 against 264). Every element of Layered is a straight line, so the count is the same with polygons and with straight pieces. With a Lit fade, Breaks up adds about four times the elements of Stops on a ball 260 px across (973 against 225).
- Measured for [[TASK-0017-Each-Enclosed-Area-Shaded-As-Its-Own-Form]]. The figure of `docs/images/each-area.png` (a head, a body and two arms, about 240 × 265 px, with a fold in the body and one sleeve) draws, with Each: 379 dots with Outline toward Middle (Fine, 60 %), 300 dots lit from the top left, and 29 polygons with Along (433 straight pieces with `BENT_LINE_AS` set to `'pieces'`). With Fill the same figure draws 387, 297 and 16 (582 pieces). A whole drawing can pass 3000 marks, and the screen then refuses the fill with its usual advice: a square of 600 × 600 px cut into nine squares draws 3285 fine dots at 60 % with Each (3613 with Fill), and is refused; with Size Coarse it is under the limit. With Each a line of tone stops at every wall, so lines over many areas give more marks: the same nine squares in the default Lines (45°, 30 %, Medium) draw 378 lines with Each against 127 with Fill. At 0.064 s a mark, 3000 marks take about 3 minutes of drawing.
- Edge tone ([[FEAT-0003-Edge-Tone]]) puts marks only in a band beside the lassoed lines, but it does not always draw fewer marks than a Tone fill of the same drawing. The band cuts each tone line and each row of Solid into several pieces. Measured for [[TASK-0019-Edge-Tone-Band-And-Its-Fade]] on the cloud of `docs/images/edge-tone-band.png` (about 490 × 290 px, ten bumps and three inner arcs; Side to the top left, Width Medium, 30 %, size Medium), edge tone against Tone fill: Lines 45° 79 against 63; Lines 0° 72 against 51; Dots 116 against 317; Solid 219 against 110; Along 39 polygons against 16, or 262 straight pieces against 1,193. Finding the band takes 17 ms for that cloud and about 50 ms for a 600 × 600 px outline on the Mac; the Supernote is not measured. The 3000-mark limit applies unchanged.
- Strokes, Edge tone's own pattern ([[TASK-0020-Strokes-Pattern]]), draws one straight element per stroke, the same with polygons and with straight pieces. On the cloud of `docs/images/edge-strokes.png` (the cloud of `docs/images/edge-tone-band.png`, Side to the top left, Width Medium, Size Medium): 131 elements at 30 % Even, 123 at 30 % Loose, 248 at 60 % Even and 222 at 60 % Loose, against 79 for Lines 45° at 30 % in the same band. The S-shaped line with Side Both draws 134 at 30 % and 266 at 60 %. Making the strokes takes 5 to 7 ms for the cloud on the Mac.
- [[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]] (planned 2026-12-20) makes the Tone, Shading and Shadow pages work out the whole fill after each tap, so the sample can show the real tone. Before, only the main screen did. On a large area the sample there answers later, and in Edge tone a change of the light, Shadow or Width waits for the band, about 2 s on a long line ([[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]). The taps still show at once; only the sample waits. The fill itself is no slower, and its marks are ready when the user returns to the main screen.
- If dots are too slow, look for a cheaper dot: one element that draws several dots, or a picture of the tone inserted as an image. Neither is known to work; each would be its own task.

## Measured
The newest figures, for pen strokes on builds 1.0.19 to 1.0.26, are in [[TASK-0083-Time-The-Faster-Fill-On-The-Tablet]], Notes: 785 strokes in 8.8 s without old tone, 2,190 in 20.3 s with Replace. On 1.0.27 (2026-12-24) 2,787 strokes without old tone took 17.1 and 18.9 s, and Edwin finds Replace fast enough. What follows is older and about shapes.

Three fills are timed so far. The first, read from the Supernote's log on 2026-12-12 (fill at 17:38): 800 marks with "Old tone: Replace".

| Step | Time |
| --- | --- |
| Reading the page's elements | 1.6 s |
| Removing 798 old marks | 0.6 s |
| Making 800 marks | 3.2 s (4 ms a mark) |
| Drawing 800 marks in one call | 49.7 s (62 ms a mark) |
| Reloading the note | 0.6 s |
| The whole fill | 55.8 s |

A second fill, device log 2026-12-12 18:49: 527 marks on "Main Layer".

| Step | Time |
| --- | --- |
| Reading the page's elements (`getElements`) | 1,693 ms |
| Removing 5 old marks (`deleteElements`) | 652 ms |
| Making 527 marks (`makeElements`) | 2,203 ms |
| Drawing 527 marks in one call (`insertElements`) | 33,980 ms (64 ms a mark) |
| Reloading the note (`reloadFile`) | 634 ms |
| The whole fill | 39,348 ms |

Drawing took 64 ms a mark, against 62 ms in the first fill. The cost line's estimate, 3 s plus 0.066 s a mark, said 37.8 s for this fill, which is 1.5 s short. (The five "old marks" were the outline's own lines; that defect is fixed by [[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]].)

The cost line on the screen now takes 3 s plus 0.066 s a mark ([[TASK-0007-Tidy-The-Main-Screen]]); the first builds guessed 0.15 s a mark, which said 120 s for this fill. Two fills of 800 and 527 marks drew at 62 and 64 ms a mark, so so far the drawing time grows about evenly with the number of marks. Whether it also grows with what is already on the page is not known. A fill at the limit of 3,000 marks would take about 3 minutes by this figure.

A third fill, build 0.1.11, device log 2026-12-14 09:25, read over USB by the coordinator: 316 straight lines with "Old tone: Replace", on a page of 5,931 elements.

| Step | Time |
| --- | --- |
| Reading the page's elements (`getElements`) | 7,254 ms |
| Removing 181 old marks (`deleteElements`) | 2,918 ms |
| Making 316 straight lines | 1,791 ms (5.7 ms a mark) |
| Inserting 316 straight lines in one call | 22,978 ms (72.7 ms a mark) |
| Reloading the note (`reloadFile`) | 987 ms |
| The whole fill | 36,182 ms |

The Replace line read: rule all, the page has 5,931 elements, 841 tagged tone-fill, 181 removed. Inserting took 23 of the 36 seconds. Inserting a mark took 72.7 ms here against 62 and 64 ms in the two fills of 2026-12-12, and reading the page took 7.3 s against 1.6 and 1.7 s. This page held far more elements, so the time to read the page, and probably the time per inserted mark, grow with what is already on the page. That rests on three fills. The cost line's estimate (3 s plus 0.066 s a mark) said about 24 s for this fill, 12 s short. Edwin also found changing an option on the screen slow; the screen's own timing lines were no longer in the log, so how long a tap took is not measured.

The cost line now takes its figures from this third fill alone ([[TASK-0028-A-Tap-Answers-At-Once]]): 5.7 ms to make a mark and 72.7 ms to insert it, so 0.0784 s a mark, plus 11 s for every fill (7.3 s reading the page, 2.9 s removing old marks, 1.0 s reloading the note). For this fill it says 35.8 s against the 36.2 s measured. These figures rest on one fill, on a page of 5,931 elements. The fills of 2026-12-12, on smaller pages, took 2.9 s for the same fixed steps and 62 to 64 ms a mark, so on a page with little on it the cost line now says too much: about 9 s too much for 50 marks. Reading the page and removing old marks grow with what is on the page.

[[TASK-0028-A-Tap-Answers-At-Once]] also puts timing lines for the screen back into the device log: one "TFTIME screen: &lt;step&gt; &lt;ms&gt; ms" line for each piece of work after a tap, and "TFTIME screen: tap to result &lt;ms&gt; ms, &lt;n&gt; taps". On the Mac, finding the band for a whole page takes about 175 ms, and a tap on Boundary or Core now takes 11 ms instead of 181 ms, because the band is no longer found again. The Supernote's times are not measured yet.

**Build 0.1.13, 2026-12-14: the tablet's sleep, not the cost per mark, made a fill take 12 min 53 s.** One fill of 1,823 straight lines on a page of 3,583 elements, with 845 old marks removed first. Reading the page took 3.9 s, removing the old marks 1.4 s, making the lines 4.8 s (2.6 ms each), putting them in 549.9 s and reloading the note 212.8 s. The device log is silent for 406 s of the 549.9 s and for 193 s of the 212.8 s. The kernel's lines show why: the tablet goes to sleep after the last touch ("Disabling non-boot CPUs" at 19:55:21, last pen event at 19:55:16; corrected on 2026-12-14: the sleep comes 20 s after the last touch, and the gap in this one case is not the whole timer) and wakes on the next pen event (20:00:21). Nothing runs while it sleeps. Awake, putting the lines in took about 144 s, which is 79 ms a line, close to the 72.7 ms of build 0.1.11. So the cost line on the screen is right for a tablet that stays awake (it said about 2 min 35 s) and far off for one that is left alone. With the USB cable in, the tablet still slept, in stretches of 10 to 24 s. [[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]] makes the plugin notice the sleep, say so, and look for a way to keep the tablet awake.

**Correction and the plugin's hold, 2026-12-14 ([[TASK-0035-A-Fill-Keeps-The-Tablet-Awake]]).** The sleep comes 20 seconds after the last touch, not about five as written above (`persist.sys.idle-delay` is 20000). The switch "No Load Shutdown" (Settings, Battery) stops it, at a battery cost: the tablet then stays awake between touches. The plugin's own hold, a silent vibration pattern during the fill, is unproven until a fill has run with build 0.1.15 and the cable out. Checked again at 21:18: between 20:01 and 21:18, on the cable, the power service asked for the sleep 62 times ("autosuspend_idle") and the kernel log shows no suspend after any of them, against a "suspend entry" after each one before the cable went in. So the stretches of 10 to 24 s named above for the time on the cable were quiet stretches of the log, not sleeps.

**Build 0.1.15, 2026-12-14: the hold works; a fill is not cheaper in small groups.** Three fills with the cable out and "No Load Shutdown" on. The vibration service's wake lock was held for each (117, 105 and 84 s), and the kernel suspended only between the fills and 20 s after the last. The last fill drew 1,097 lines in 83.7 s with "asleep 0 ms", which is 67.6 ms a line. The probe call of 50 lines cost 108.2 ms a line and the second call of 1,047 lines 65.6 ms a line, so small groups of marks do not look cheaper per mark. The cost line's estimate holds for a fill nobody touches.

**Build 1.0.8, 2026-12-22: tone drawn as pen strokes costs about a seventh per mark ([[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]]).** One fill of 1,707 strokes (3,763 points) took 19.8 s: 10,960 ms to make them (6.4 ms each) and 6,998 ms to put them on the page as one sticker (4.1 ms each). That is 10.5 ms a mark, against 78.4 ms for shapes. The cost line now uses these figures. It rests on one fill, on a new layer with no old tone to remove.

## Triggers
- The first device run shows more than about 0.2 s a mark, or a page with a few fills opens or turns slowly.
