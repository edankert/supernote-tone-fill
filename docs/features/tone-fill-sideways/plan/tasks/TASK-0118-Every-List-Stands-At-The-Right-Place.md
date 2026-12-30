---
type: "[[task]]"
id: TASK-0118
title: "Every list stands at the right place when a page opens and when you go back"
status: doing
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
- [ ] A page opened from a row starts at its top, also the second time.
- [ ] Going back from Tone, Shading, Shadow, Layer and Help shows the main page where the user left it. Opening Shape tone or Edge tone anew starts at the top.
- [ ] At the end of every list the last row is whole, with nothing of it under "▼ More below".
- [ ] The name box of a new layer can come to stand above the keyboard, as far as the tablet reports a keyboard.
- [ ] When rows appear or go inside a page, the row that was tapped stays where it is, and the bar is right for the new length.
- [ ] After the tablet is turned the list stands inside its new length, and the bar is right.
- [ ] An open drop-down list shows the chosen value without scrolling.
- [ ] Each point has a test that failed, or is seen to fail, with the fault it is for. What tests on the Mac cannot show is written here.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
