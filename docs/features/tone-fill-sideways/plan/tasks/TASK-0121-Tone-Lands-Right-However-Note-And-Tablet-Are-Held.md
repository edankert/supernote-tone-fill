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
- [x] The stand-in for the Supernote in `__tests__/draw.test.ts` can hold the tablet the other way: marks, pen width and box shrink at `insertSticker` and grow with `resizeLassoRect`. On a sideways page it cuts the measured width at the short side.
- [x] On pages of 1920 × 2560, 2560 × 1920, 1404 × 1872 and 1872 × 1404, with the tablet held both ways, every mark lands within 2 pixels of its place with its pen width: for a fill over the whole page, a middle one, a tiny one of a few dots, and one at the right edge.
- [x] The same with Replace and neighbouring tone in the sticker, and with a background under the pattern.
- [x] `getStickerSize` refused, thrown and never answered each have a test, and the fill still lands right.
- [x] With note and tablet both upright, the calls and their numbers are the same as before.
- [x] A second fill over the first, and undo, work after a fill that had to grow back.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [ ] Edwin has filled with the tablet held the other way from the note, on an upright and on a sideways note.

## Outcome

A fill now asks its sticker back to full size when the Supernote placed it smaller. All of this was tried against the stand-in only, not on a tablet.

- Before the sticker goes in, the plugin asks `getStickerSize`. It waits at most 2 s. The larger side of the box, set against the larger side of the sticker, gives the share: 1 or 0.75.
- Should the Supernote give the full width of a sticker on a sideways note, where the box is cut at the short side, the plugin cuts it too before it compares. Without that such a fill would come out a third too large. The Manta gave a cut width.
- Without that answer the plugin compares with the size of the marks plus 12 pixels. If the box adds 10 to 14 pixels to the marks, this never guesses wrong. If it adds 16, marks spanning under about 16 pixels can stay small. If it adds more, the limit rises.
- On a sideways note, marks that reach past the short side are written at the left edge of the sticker. Nearby pen strokes then go in as moved copies, not as the lasso held them.
- The only new call with note and tablet both upright is `getStickerSize`. The other calls and their numbers are unchanged.
- The Kotlin is unchanged, and no text on the screen changed.

Each fill that shrinks and grows back may move the nearby tone it takes along by up to 2 pixels. Several Replace fills in a row, with the tablet held the other way, could add these up.

## Evidence

- `npm test`, 2026-12-30: 25 suites and 1425 tests passed, 85 of them new. `npx tsc --noEmit` and `npm run lint` passed.
- The new tests are in `__tests__/draw.test.ts` ("a fill lands right however the note and the tablet are held") and in `__tests__/plan.test.ts`.
- Faults put in on purpose, each caught by the tests in the two files: the old `boxFor` (48 failed); share always 1 (42); no move to the left (22); a cut box placed by its middle (16); no width cap when comparing with the marks (4); held strokes left in a moved sticker (2); nearby copies not moved (2); unmoved marks given to Kotlin (1); sticker size ignored (5); no time limit on `getStickerSize` (5); sticker size asked after the insert (48).

Only a tablet can show these: that marks and pen width grow back in Tone Fill; what `getStickerSize` answers for a small sticker; whether marks that all lie past the short side bring a selection box; whether a mark at the page edge stays inside the lasso of the next Replace; and everything on the A5X and the Nomad, which have not been tried.

## Handoff
2026-12-30, 12:06. The code is written, checked and committed as f9dac6f, on this computer only. The task waits for Edwin's trial on the Manta.

- **Done:** the repair and its tests. Build 1.1.1, on the Manta since 11:44, does not have it.
- **Next:** Edwin's answer to card 371f9f51dc8a, "Shall I build Tone Fill 1.1.2 with the sideways repair and put it on your Manta?" After a yes: `npm run build:plugin`, `npm run install:device`, commit the version. The tablet names itself "Supernote Nomad" over USB, but it is the Manta (REF-0009).
- **Then Edwin tries:** a fill on an upright note with the tablet sideways; a large fill and a small one near the right edge on a sideways note with the tablet upright; Replace on one of them, then undo.
- **Read in the log:** the line "fill: sticker size …, box …, placed at share …". It shows what `getStickerSize` answers for a small sticker, and whether marks past the short side bring a box.
- **After a good trial:** tick the last box here and the two in [[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]], set this task `done` and [[ISS-0008-Tone-Lands-Wrong-When-The-Note-Or-The-Tablet-Is-Sideways]] `fixed`, add a change note, and start the independent review of the feature.
- **Set aside:** asking how the tablet is held, or using the window's size, because the box tells it by itself; resizing a box that was placed whole, because that shrinks the marks by about 2 %; changing the Kotlin, because it was not needed.
- **Edwin's decisions:** none on this repair yet. Edwin has not said yes to build 1.1.2 or to pushing the commits.
