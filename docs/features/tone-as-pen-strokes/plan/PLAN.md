---
type: "[[plan]]"
title: "Tone drawn as pen strokes: delivery plan"
status: active
owner: user:edwin
created: 2026-12-22
updated: 2026-12-22
source: ["Edwin, 2026-12-22: \"Implement FEAT-0013 fully.\""]
implements: ["[[FEAT-0013-Tone-Drawn-As-Pen-Strokes]]"]
related: ["[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
---

# Tone drawn as pen strokes: delivery plan

## Delivery sequence
1. [[TASK-0072-Replace-Finds-Tone-Drawn-As-Pen-Strokes]]: Replace, the lasso check and the copies of nearby tone know pen strokes. Nothing draws them yet, so this step changes nothing on the page.
2. [[TASK-0073-Every-Mark-Is-Drawn-As-A-Pen-Stroke]]: a fill draws pen strokes, with today's shapes as the fallback, and the seconds on the screen follow.
3. [[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]]: README, build, tablet run, and the measured times put in the code.
4. Close-out after the tablet run: a change note, the independent review, and the two risks updated.

## Dependencies
- **Hard:** step 1 before step 2. Otherwise a build could draw tone that Replace cannot find.
- **Soft:** the tablet checks that wait for 1.0.6 (TST-0008, TST-0009, TST-0010) run on the same new build.

## Open questions
- The ones in [[FEAT-0013-Tone-Drawn-As-Pen-Strokes]], "Open questions".
