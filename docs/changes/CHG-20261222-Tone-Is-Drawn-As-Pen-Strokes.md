---
type: "[[change]]"
id: CHG-20261222-Tone-Is-Drawn-As-Pen-Strokes
title: "Tone is drawn as pen strokes, so a fill takes less than half the time"
status: merged
owner: user:edwin
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-22: \"Implement FEAT-0013 fully.\""]
commit: "38b8f6a"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0013-Tone-Drawn-As-Pen-Strokes]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0072-Replace-Finds-Tone-Drawn-As-Pen-Strokes]]", "[[TASK-0073-Every-Mark-Is-Drawn-As-A-Pen-Stroke]]", "[[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]]"]
---

# Tone is drawn as pen strokes, so a fill takes less than half the time

## Summary
Since build 1.0.7 (2026-12-22) every mark of a tone is a pen stroke. Before, a mark was a straight line or a polygon, which the Supernote writes much more slowly. This note was written afterwards, when the feature closed.

## What a user sees
- **A fill is faster.** On 1.0.8, 1,707 strokes took 19.8 s. On 1.0.5, the sticker of 740 lines alone took 47.5 s.
- **The tone looks right**, with lines, dots, bends and a background (Edwin, 2026-12-22 and 2026-12-24). It was not laid beside tone from 1.0.6 or earlier; Edwin accepted that on 2026-12-28.
- **The lasso takes a mark only when the whole mark is inside it.** A straight line was taken when the lasso touched it.
- **Replace** still finds the straight lines and polygons of earlier builds, and leaves handwriting alone.

## Verification
- [[TST-0001-Unit-Tests]] and the walk of [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]] on 1.0.27, 2026-12-24.
- Two review rounds, on the feature note. Approved on 2026-12-28.

## Impact
More device calls for each mark, recorded in [[RISK-0001-A-Fill-May-Take-Too-Long]]. Tone has the same element type as handwriting, recorded in [[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]].
