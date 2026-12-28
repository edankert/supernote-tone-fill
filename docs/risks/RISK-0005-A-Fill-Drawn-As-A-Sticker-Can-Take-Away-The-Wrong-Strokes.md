---
type: "[[risk]]"
id: RISK-0005
title: "A fill drawn as a sticker can take the wrong strokes away with the lasso, or fail on a large fill"
status: open
owner: user:edwin
created: 2026-12-18
updated: 2026-12-28
source: ["Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\""]
likelihood: medium
impact: high
mitigation: ["[[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]", "[[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]]", "[[TASK-0082-The-Lasso-Check-Reads-Through-Kotlin]]"]
related: ["[[FEAT-0014-Fill-Is-Much-Faster]]", "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]", "[[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]", "[[TST-0008-Undo-A-Fill-On-Device]]"]
---
# A fill drawn as a sticker can take the wrong strokes away with the lasso, or fail on a large fill

## Description
With [[FEAT-0009-Undo-A-Fill-With-One-Tap]], Replace takes old tone away with a lasso, and the new tone goes on as one sticker. Both rest on calls that have run on a tablet only in a probe. Three things can go wrong:
- **The wrong strokes go.** A lasso takes everything that lies even partly in its rectangle, on the open layer. Tone fills shapes that are not rectangles, so the lasso round old tone can catch the user's outline, another fill or another plugin's lines. If the plugin deleted what the lasso holds without checking, those would go too.
- **Old tone gone, new tone missing.** The old tone goes before the sticker comes in, because only that order keeps undo. If the sticker then fails, the page has neither until the old way draws the fill.
- **A large fill.** A fill can have up to 3000 marks. The largest sticker tried held 48 lines. Whether the tablet takes thousands, and how long it takes, is not known.

From [[FEAT-0013-Tone-Drawn-As-Pen-Strokes]] on, tone marks are pen strokes, the same kind of item as handwriting. Only Tone Fill's tag tells them apart, so a mistake there would remove what the user wrote.

The plugin also writes two files on the tablet, in its own folder, written again by the fills: `tone.sticker` by Kotlin and, since 2026-12-28, `tone-js.sticker` by JavaScript ([[TASK-0105-The-Findings-Of-The-Faster-Fill-Review]]). Not guarded: when Kotlin gives up on a write after 30 s or more and the library is still writing, the next fill through Kotlin uses the same file. This was never seen.

## Mitigation
- The lasso's content is read before anything is deleted. It is deleted only when it is exactly the old tone Replace removes today; otherwise the fill takes the old way and the screen says so ([[TASK-0062-Replace-Takes-Old-Tone-Away-With-A-Lasso]]).
- A pen stroke counts as tone only when it carries Tone Fill's own tag, also on a separate tone layer, where untagged straight lines do go. A pen stroke whose points cannot be read is left alone ([[TASK-0072-Replace-Finds-Tone-Drawn-As-Pen-Strokes]]).
- The sticker file is written before the old tone goes, so most failures happen before anything is removed. If the sticker fails after that, the fill is drawn the old way, and the screen says that undo cannot take this fill away.
- The deleted old tone is an undo step of its own, so a second tap brings it back.
- A sticker that is refused, for size or for polygons, falls back to the old way ([[TASK-0061-A-Fill-Goes-On-The-Page-As-One-Sticker]]).
- [[TST-0008-Undo-A-Fill-On-Device]] puts a stroke of the user's and a neighbouring fill next to old tone, and tries a fill of over 2000 marks ([[TASK-0063-Run-Undo-Of-A-Fill-On-The-Tablet]]).
- Planned: Kotlin will read what the lasso holds ([[TASK-0082-The-Lasso-Check-Reads-Through-Kotlin]]). The rule that allows the delete stays in JavaScript and as strict as now. Kotlin hands over every item, and a list that is not whole deletes nothing.
- Since [[TASK-0085-Replace-Reads-Only-What-The-Lasso-Holds]], Replace judges what the lasso holds without reading the page. It deletes only when every held item is old tone or Tone Fill's own tone on the same layer. In every doubt it reads the page and works as before.
- Since [[TASK-0088-Refilling-A-Shape-On-The-Tone-Layer-Is-Faster]], old tone held together with the user's things goes through the note's file by the page numbers the lasso gave, without reading the page. The numbers hold only old tone. Before the delete, the first and last mark of every run of numbers are compared with the note's file. When one differs, the page is read. A mark inside a run is not compared itself: that rests on page numbers going in order.
- **Given up there:** without the page listing, the plugin cannot see that the lasso missed an old mark. Such a mark would stay under the new tone, with no message. Nothing of the user's is at risk from this. It was not seen on the tablet: in the Replaces logged so far the lasso held all the marks expected. Risk scan, 2026-12-23: no new dependency, permission, variable or file, and the plugin writes one file less (`tone-trial.sticker`).
- Since [[TASK-0089-Replace-Looks-At-The-Old-Tone-First]], the selection stays open longer before the delete, while the strokes are made and the sticker is written, up to about 10 s. Right before the delete the plugin compares the selection's box with the box right after selecting. When it is gone or differs, nothing is deleted and the fill goes through the note's file. A different selection with the same box, within 1 px, would pass this check.
- Since [[TASK-0091-Nearby-Tone-Goes-Back-Without-Being-Copied]], nearby pen strokes go into the sticker as the lasso handed them over, and the originals are deleted. **New hazard:** if the Supernote writes such a stroke into the sticker empty or cut short, and still answers success, that nearby tone is lost or changed on the page. On the tablet it went well once: 36 nearby marks went back in the sticker (1.0.27, 2026-12-24). The sticker is written before the delete, a refused write is tried again with copies, two taps on undo bring the originals back, and the next Replace logs how many of those strokes it finds unchanged. It shows nothing on the screen. Risk scan, 2026-12-23: no new dependency, permission, variable or file.

## Triggers
- Old tone is still visible under the new tone after Replace, and the screen says nothing.
- A stroke of the user's, an outline or another plugin's line is gone after Replace.
- Old tone is gone and new tone is not there.
- Tone of a neighbouring fill is gone or thinner after Replace, or the log says that nearby strokes which went back as held are missing or different.
- The log shows the sticker refused or taking much longer per mark than `insertElements` for large fills.

## What the tablet showed (walk of 2026-12-24, build 1.0.27)
- **A large fill:** 2,787 pen strokes went in as one sticker, twice. No sticker was refused.
- **The wrong strokes:** none was reported gone. 36 nearby marks of Tone Fill's went back in the sticker. A handwritten word on the tone's layer stayed. Two fills went by way of the note's file because the old tone lay among marks that were not Tone Fill's.
- **Rubbed tone:** the lasso held 1,156 dots, all with their tag and points, and all were removed. Whether a piece without points can stay is still not known.
- **Not seen, read in the code by a reviewer on 2026-12-28:** when the first sticker lands but its selection box takes over 2 s to be reported, a second sticker is sent. The first could then stay in the middle of the page while the fill reports that undo works. On the tablet the box has come within the first few asks.
- **Still open:** [[ISS-0006-Handwriting-On-The-Tone-Layer-Keeps-The-Screen-Open-And-Empties-Undo]].
