---
type: "[[task]]"
id: TASK-0121
title: "Tone lands at its size and place, however the note and the tablet are held"
status: doing
phase:
owner: agent:claude
created: 2026-12-30
updated: 2026-12-30
source: ["The Drawing Guides session, 2026-12-30: its repair in 2.0.5 works on the Manta, seen by Edwin; the facts are in supernote-plugins-common, docs/reference/REF-0004"]
parent: "[[ISS-0008-Tone-Lands-Wrong-When-The-Note-Or-The-Tablet-Is-Sideways]]"
effort: "M"
due: ""
depends: []
blocks: []
related: ["[[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Tone lands at its size and place, however the note and the tablet are held

After this, a fill has its right size and place on an upright and on a sideways note, with the tablet held either way. [[ISS-0008-Tone-Lands-Wrong-When-The-Note-Or-The-Tablet-Is-Sideways]] says what goes wrong now.

## What the Supernote does (Manta, Drawing Guides 2.0.4 and 2.0.5)
- With the tablet held the other way from the note, `insertSticker` places marks, pen width and box at the page's short side / long side, which is 0.75. `resizeLassoRect` to the full size makes all of it grow back. Lines then differ by 0.7 pixels on average and 1.9 at most from the same lines drawn with the tablet held like the note.
- On a sideways note the box is never measured wider than the short side of the page. The marks are not cut, and what lies right of the box moves and grows with it.
- `PluginCommAPI.getStickerSize(path)`, asked before the insert, gave the full size all three times, for example 1930 × 2570 where the box came back as 1448 × 1927.
- Not tried: marks that all lie right of the short side on a sideways note, small stickers, the A5X and the Nomad.

## How
1. **Was it placed smaller?** Ask `getStickerSize` before `insertSticker` and set the larger side of the box against the larger side of the sticker. The share is 1 or short side / long side, whichever is nearer. A call that is refused, throws or does not answer in time costs the fill nothing: then compare with the size of the marks, as `src/stickerPlace.ts` in Drawing Guides does.
2. **Placed whole:** the box keeps its own size, as today. Resizing it would shrink the marks by about 2 %. With note and tablet both upright, every call and number stays as it is now.
3. **Placed smaller:** ask `resizeLassoRect` for the full size, with its middle on the middle of the marks.
4. **Sideways note, marks wider than the short side:** place the box by its left edge, as Drawing Guides does.
5. **Sideways note, marks that reach past the short side:** move the marks left by whole pixels before the sticker is written, so that the Supernote has something to measure. The box still goes to where the marks belong. A neighbour's pen strokes that the lasso holds can't be moved, so they go in as moved copies then.
6. **Neighbouring tone in the same sticker** gets its size and place back with the rest.
7. One line in the device log gives the sticker's size, the box, the share and the box asked for.
8. Where the page size is not known, nothing changes.

The sums go in `src/plan.ts` beside `boxFor`. The library's calls stay in `src/supernote.ts`.

## Definition of Done
- [ ] The stand-in for the Supernote in `__tests__/draw.test.ts` can hold the tablet the other way: marks, pen width and box shrink at `insertSticker` and grow with `resizeLassoRect`. On a sideways page it cuts the measured width at the short side.
- [ ] On pages of 1920 × 2560, 2560 × 1920, 1404 × 1872 and 1872 × 1404, with the tablet held both ways, every mark lands within 2 pixels of its place with its pen width: for a fill over the whole page, a middle one, a tiny one of a few dots, and one at the right edge.
- [ ] The same with Replace and neighbouring tone in the sticker, and with a background under the pattern.
- [ ] `getStickerSize` refused, thrown and never answered each have a test, and the fill still lands right.
- [ ] With note and tablet both upright, the calls and their numbers are the same as before.
- [ ] A second fill over the first, and undo, work after a fill that had to grow back.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [ ] Edwin has filled with the tablet held the other way from the note, on an upright and on a sideways note.
