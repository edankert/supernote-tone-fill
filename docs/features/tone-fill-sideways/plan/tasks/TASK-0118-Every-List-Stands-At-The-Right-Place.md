---
type: "[[task]]"
id: TASK-0118
title: "Every list stands at the right place when a page opens and when you go back"
status: done
phase:
owner: agent:claude
created: 2026-12-30
updated: 2026-12-30
source: ["Edwin, 2026-12-30, said in the Comic Panels session and passed on by it: \"Let's not change the screen layout (for the other plugins) if we don't really have to for now but create a separate feature in the different plugins to look at that for later releases. (but can you make sure the scrolling works correctly ... scrolls to the right location for all the pages, not just the plugin main pages.\""]
parent: "[[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]"
effort: "M"
due: ""
depends: ["[[TASK-0117-Check-And-Mend-The-Pages-On-A-Tablet-Held-Sideways]]"]
blocks: []
related: ["[[FEAT-0019-A-Sideways-Layout-With-The-Sample-Beside-The-Rows]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Every list stands at the right place when a page opens and when you go back

## What
Someone scrolls down the main page, opens the Tone page from a row and goes back. The main page then stands at its top again, and the row has to be looked for. `ListWindow`, the shared scrolling list, forgets its place when its page leaves the screen.

The rule for every page is in REF-0009 of supernote-plugins-common, "Where a list stands". It holds upright and sideways, on all three tablets.

## How
`src/ListWindow.tsx` gets an optional `place?: React.MutableRefObject<number>`, a number that the caller keeps. The list starts at that offset once its content is laid out, without a glide, and writes its offset back when it scrolls. Without `place` it works as now. The other plugins copy the file from here.

## Definition of Done
- [x] A page opened from a row starts at its top, also the second time.
- [x] Going back from Tone, Shading, Shadow, Layer and Help shows the main page where the user left it. Opening Shape tone or Edge tone anew starts at the top.
- [x] At the end of every list the last row is whole, with nothing of it under "▼ More below".
- [x] The name box of a new layer can come to stand above the keyboard, as far as the tablet reports a keyboard.
- [x] When rows appear or go inside a page, the row that was tapped stays where it is, and the bar is right for the new length.
- [x] After the tablet is turned the list stands inside its new length, and the bar is right.
- [x] An open drop-down list shows the chosen value without scrolling, or what is wrong is known. On a Nomad held sideways the Pattern list does not; [[TASK-0119-The-Drop-Down-Opens-At-The-Chosen-Value]] mends it.
- [x] Each point has a test that failed, or is seen to fail, with the fault it is for. What tests on the Mac cannot show is written here.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Outcome

Someone who scrolls down the main page, opens a page from a row and goes back now finds the main page where they left it, in the tests on the Mac. No build was made and nothing was tried on a tablet. One point is not met: on a Nomad held sideways an open Pattern list can hide its chosen value. [[TASK-0119-The-Drop-Down-Opens-At-The-Chosen-Value]] mends that.

`src/ListWindow.tsx` is final for other plugins to copy. Its sha256 is `574d55b95a4f685f20bbc20900993bbb1b2b3ee263be23506cded489aaf4549d`.

How the list treats a kept place:

- It goes back once per mount, at the first moment the window's height and the height of rows are both known. A list holding only the empty room under the last row does not count. A kept place past the end goes to the new end, and the kept number changes with it.
- A caller must give such a list all its rows at once. Rows that arrive in a later step are not waited for, because waiting would leave no way to tell "still loading" from "rows have gone", and the list could jump when rows appear later. The main page hands over all its rows in one go.
- Until the list has gone back, scroll events are ignored, so a 0 from mounting cannot wipe the kept number.
- After that, a list that gets shorter lowers its offset 100 ms after the last new height, so a turn's two heights are both in. This wait is taken from the list of Layer Tools. The bar itself is worked out at once, so between the two heights of a turn it can be wrong for a moment.

In `App.tsx` only the main page has a kept place. It goes back to 0 at a new opening, and the main list is a new list for each opening. Each page's list has its own key. `src/KeyboardRoom.tsx` is an unchanged copy from Comic Panels, placed at the end of the Layer page, the only page with a text box.

The points of the rule:

1. A page opened from a row starts at its top: it did already, and tests now hold it.
2. Going back: did not work, mended.
3. Last row whole at the end: it did already, and tests now check every page.
4. Name box above the keyboard: room added. While the keyboard is up, "More below" can show with only that empty room below.
5. Rows appearing or going: the list is not moved. The bar was already right for added rows; a shortened list no longer keeps a stale offset.
6. After a turn: the offset and the bar follow the new length.
7. Chosen value in an open drop-down list: not met on a Nomad held sideways. With its control mid-screen (365 units down), the Pattern list shows 5 of 6 choices in Shape tone and 5 of 7 in Edge tone, so a chosen Layered or Strokes is out of sight until scrolled. The list is in `src/DropDown.tsx`, a shared file that is not edited here. `__tests__/smaller-screens.test.tsx` records the two cases, so it needs a new expectation when the list is mended.

Evidence, 2026-12-30: `npm test` 24 suites and 1253 tests passed; `npx tsc --noEmit` and `npm run lint` clean. New tests: 16 in `__tests__/list-place.test.tsx`, 9 in `__tests__/screens.test.tsx`, one hash check for `KeyboardRoom.tsx`. Each fault was put into the code on purpose and at least one test failed: events counted before going back; window height not waited for; going back repeated; kept number not noted; end not applied or off by the empty room; offset lowered at once or never; an empty list counted as laid out; main list without a place; a page list given the main place; place not reset at a new opening; one main list kept over openings; no keyboard room; no room under the last row.

What tests on the Mac cannot show, so only a tablet can: that Android moves the list on `scrollTo` at the moment the content size is reported; that it moves a shortened or turned list to its new end by itself; the order and timing of the two heights after a turn; whether a Supernote reports the keyboard to a plugin at all (if it does not, the keyboard room does nothing); and that the rows look steady when going back.
