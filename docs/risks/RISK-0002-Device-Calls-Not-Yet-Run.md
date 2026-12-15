---
type: "[[risk]]"
id: RISK-0002
title: "Reading lassoed freehand lines and drawing wide marks have not run on a device yet"
status: open
owner: user:edwin
created: 2026-12-12
updated: 2026-12-15
source: ["Edwin, 2026-12-12, cockpit card cd31f679e47e in supernote-perspective-guides: its own plugin in a new repo, \"Yes, probe first\", and on what to fill: \"Not sure, what do the original manga apps do, I assume they draw on a lower layer and then how do they enable this can you review this? Also I am not sure how to actually select a free hand outline ... will need to test? We should be able to use dots ... not sure how to handle gradients as you suggest, I like the lines and crossed lines as well but we probably need to be able to select the density? I think we need lots of options for this to be useful.\"", "Edwin, 2026-12-12: \"Create the Tone Fill project and the initial plugin. (do not use any of the Palette code!)\""]
likelihood: medium
impact: high
mitigation: ["[[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]", "[[TASK-0009-Solid-Pattern-And-White-Shade]]", "[[TASK-0013-Lines-That-Run-Along-The-Walls]]"]
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0002-Line-Styles]]", "[[FEAT-0005-Fixes-After-Trying-Build-0-1-11]]"]
---

# Reading lassoed freehand lines and drawing wide marks have not run on a device yet

## Description
The first version leans on things no project of Edwin's has tried on a Supernote:
- `getLassoElements` must hand over the points of lassoed freehand lines. Perspective Guides only ever read lassoed shapes (`getLassoGeometries`) and read freehand lines from the whole page (`getElements`). If the call fails, a freehand outline cannot be filled, which is the main use.
- The points must be in page pixels, as the page-wide read gives them.
- A pen width of several hundred units must draw a line that many pixels wide, at 96 units a pixel. Perspective Guides only drew widths 100 and 200.
- A line one pixel long with a wide pen must come out as a round dot.
- A new layer must be movable under the drawing, or the tone covers the line art.
- The text an element carries in its `userData` field must be kept in the note, and come back from `getElements` and `getLassoElements`. "Old tone: Replace" relies on it from [[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]: it removes only elements tagged `tone-fill`. The SDK docs call the field "Custom user data" and do not say that it is saved. If it is not kept, Replace removes nothing, so tone piles up but no drawing is lost.
- A lassoed element must say which layer it is on in `layerNum`. From [[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]] "Old tone: Replace" uses it to tell whether the outline shares the tone's layer. If the number is missing or wrong for every element, the plugin takes the careful rule and removes only tagged marks; if it were wrong in the other direction, Replace could remove an outline line on the tone layer. The log line "lasso: ... on layers ..." shows what the device gave.
- The Along pattern of [[TASK-0013-Lines-That-Run-Along-The-Walls]] draws each bent line as one `GEO_polygon` element made with `createElement(700)`, with many points. Not yet seen on a device: the largest number of points a polygon takes; how long one polygon takes to make and insert (the screen counts it as one straight line, 0.066 s, until it is measured); whether a polygon that runs along a line and back the same way is drawn as one line or comes out doubled, thicker, filled or smoothed; whether the device closes a polygon by itself; and whether a polygon keeps its `userData` tag, which Replace and the outline read need.
- From [[TASK-0014-Hand-Row-And-Lines-That-Break-Up-Toward-The-Light]], Hand Loose splits each line of Along into strokes, and each stroke is an open bent line, drawn as a polygon there and back. So one Along fill with Loose holds 5 to 12 times as many polygons as with Even (a ball a third of the page wide: 121 against 22). Loose strokes of Lines and Crossed are straight; a bow was tried and dropped, because one small enough to stay clear of the next line could not be seen. Everything above about polygons applies to them. Edwin chose on 2026-12-13 to build the line styles before build 0.1.8 has run on the device ([[FEAT-0002-Line-Styles]]), so every task of that feature must also work with `BENT_LINE_AS` set to `'pieces'`.
- Pen colour 254 (0xFE) must draw opaque white, covering what is under it. The White shade of [[TASK-0009-Solid-Pattern-And-White-Shade]] relies on it. The Geometry type page on docs.supernote.com lists 254 as white; whether it covers the ink below it on the device is not known.
- From [[TASK-0034-A-Background-Colour-Under-The-Marks]], a fill with a Background sends the background's marks first and the pattern's marks after, in one `insertElements` call or two. It is not yet shown that marks sent later in one call are drawn over marks sent earlier. If the device draws them in another order, the background covers the pattern.
- From [[TASK-0035-A-Fill-Keeps-The-Tablet-Awake]], the vibration hold leans on two undocumented things: that the vibration service holds a wake lock while a pattern plays, and that the plugin host carries React Native's vibration module. It is unproven on the tablet.
- 2026-12-14: the vibration hold has now run on the tablet (build 0.1.15, three fills, wake lock held for each; see [[RISK-0001-A-Fill-May-Take-Too-Long]]). From [[TASK-0036-A-Background-Under-The-Band-Of-Edge-Tone]], Edge tone's background is sent first and drawn under the pattern's marks in the same way; that order of drawing is unproven.
- 2026-12-14: from [[TASK-0037-A-Background-Under-The-Shaded-Part-Only]], Shape tone's "Covers: Shade only" (build 0.1.17) has not run on the tablet; neither has build 0.1.16's Edge tone background.
- 2026-12-15: from [[TASK-0038-Background-Covers-On-The-Shading-Page-And-A-List-That-Scrolls-To-Its-End]], build 0.1.18 has not run on the tablet: the "Background covers" row on the Shading page and the lists' new end-of-scroll reading and 40 px of room under the last row are untried. That the scrolling fault came from the 100 ms scroll throttle was read from the code, not seen.

## What the device has shown
2026-12-14, build 0.1.11: the coordinator read the Supernote's log over USB after Edwin tried the build. It held one fill, at 09:25: 316 straight lines with "Old tone: Replace", on a page of 5,931 elements (the times are on [[RISK-0001-A-Fill-May-Take-Too-Long]], "Measured"). What it shows:
- Reading the page (`getElements`), deleting elements (`deleteElements`), making straight lines, inserting them (`insertElements`) and reloading the note (`reloadFile`) all worked.
- The `tone-fill` tag in `userData` is kept in the note: Replace found 841 tagged marks on the page and removed 181 of them.
- Replace used the rule "all", which the plugin picks when the lassoed outline's `layerNum` is not the tone layer.

Still not shown by this log: whether the lassoed lines were freehand or Smart Straight Line shapes, polygons (no Along fill was logged), the widths of wide pens and the roundness of dots, and opaque white. Edwin's report of that day is impressions, not test steps ([[TASK-0004-Run-The-First-Build-On-A-Supernote]], "Next Actions (handoff)").

## Mitigation
- When `getLassoElements` gives nothing usable, the plugin falls back to the lassoed shapes and says so on the screen; it logs what came back ([[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]).
- If freehand lines cannot be read from the lasso, read the whole page with `getElements` and keep the strokes inside the lasso rectangle (`getLassoRect`). That is a follow-up task, decided after the run.
- The device run checks each point above and records it here ([[TASK-0004-Run-The-First-Build-On-A-Supernote]]).
- Every fill with Replace writes to the device log how many elements the page has and how many carry the `tone-fill` tag. A second fill over the first shows whether the tag survives ([[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]).
- How Along draws a bent line is one constant, `BENT_LINE_AS` in `src/plan.ts`: `'polygon'` in the first build, `'pieces'` to draw straight pieces instead. When the device refuses the polygons (the insert fails), the same fill is drawn again as straight pieces in the same run, and the log says so. Each fill logs the time per element for polygons and for straight lines ([[TASK-0013-Lines-That-Run-Along-The-Walls]]).

## Triggers
- The screen says only shapes were used, the tone lands beside the outline, the dots are not round, or the line widths are off.
- The log's `replace:` line shows 0 tagged elements after a fill with the tag, or white tone does not cover the ink under it.
- An Along fill looks doubled, thicker or filled, or the log says "the device refused the polygons".
