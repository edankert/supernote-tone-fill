---
type: "[[plan]]"
title: "Faster Fill: delivery plan"
status: active
owner: user:edwin
created: 2026-12-23
updated: 2026-12-23
source: ["Edwin, 2026-12-23, asked whether Fill, and not only the preview, should be faster: \"yes, Fill itself should be faster too ... can we not read the page with kotlin as well?\""]
implements: ["[[FEAT-0014-Fill-Is-Much-Faster]]"]
related: ["[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]", "[[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]"]
---

# Faster Fill: delivery plan

## Delivery sequence
1. **Strokes** ([[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]), in three steps:
   1. JavaScript makes the strokes side by side. This is safe and quick to build, and it is the fall-back for the rest.
   2. A trial build. Fills of at most 100 marks are made through Kotlin, and larger ones through JavaScript. Edwin makes one small fill and one Replace over it. The log shows whether the tag comes back, and how long the library calls take by themselves.
   3. When the trial passes, every fill goes through Kotlin.
2. **The page and the old tone's points** ([[TASK-0081-Kotlin-Reads-The-Page-And-The-Old-Tone]]).
3. **What the lasso holds** ([[TASK-0082-The-Lasso-Check-Reads-Through-Kotlin]]).
4. **Replace without reading the page** ([[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]]), added after the trial. It is built before the rest of 1 to 3.
5. **The tablet run** ([[TASK-0083-Time-The-Faster-Fill-On-The-Tablet]]): the times, the seconds on the screen, and [[TST-0012-Faster-Fill-On-Device]].
6. Close-out: a change note, the independent review, and the risks updated.

## What the trial decides
| The trial shows | Then |
| --- | --- |
| The module cannot be reached, the tag does not come back, or the log says "treat as host identity" | Kotlin makes no calls to the library. Step 1.1 ships alone, steps 2 and 3 are cancelled except for the lookup set in [[TASK-0082-The-Lasso-Check-Reads-Through-Kotlin]], and a fill like the measured one takes about 28 s (an estimate). |
| The tag comes back, and `getElements` through Kotlin saves at least 1 s | Step 2 as written. |
| The tag comes back, and `getElements` saves less than 1 s | JavaScript keeps calling `getElements`. Kotlin reads only the points, by the elements' ids. |
| `getLassoElements` through Kotlin saves less than 1 s | Step 3 is only the lookup set. |

**What it showed (1.0.11, 2026-12-23).** The trial has passed: Kotlin reaches the library, there is no host identity, and the tag came back on all 52 strokes. `getElements` and `getLassoElements` each gain less than 1 s through Kotlin, so the third and fourth rows apply: JavaScript keeps calling both. The numbers are in [[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]], Notes.

**What follows from it.** The Supernote itself needs the time to read the page, so the way to save it is not to read the page. [[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]] does that and comes next. Afterwards Kotlin still has two jobs worth doing: making the strokes (step 3 of TASK-0080) and reading the points of the tone the lasso holds (what is left of [[TASK-0081-Kotlin-Reads-The-Page-And-The-Old-Tone]]).

## Dependencies
- **Hard:** [[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]] lands before step 1, because it changes `src/supernote.ts` and `ToneFillGridModule.kt` too. The trial passes before step 2 starts. Step 2 lands before step 3, which uses its packing.
- **Soft:** [[TASK-0074-Build-Time-And-Look-At-Pen-Stroke-Tone-On-The-Tablet]] is open for its tablet walk. [[TST-0008-Undo-A-Fill-On-Device]] and [[TST-0011-Tone-Drawn-As-Pen-Strokes-On-Device]] can be walked in the same sitting as [[TST-0012-Faster-Fill-On-Device]].

## Why these tasks
- The trial is no task of its own. What it tries is the first part of making strokes in Kotlin.
- Reading the page and reading the lasso share their packing. They stay apart because the lasso's answer decides what is deleted, and that change should be reviewed by itself.

## Open questions
- None beyond the feature's own ("Open questions" in [[FEAT-0014-Fill-Is-Much-Faster]]).
