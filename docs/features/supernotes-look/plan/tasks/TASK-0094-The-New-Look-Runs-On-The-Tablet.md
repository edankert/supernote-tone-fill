---
type: "[[task]]"
id: TASK-0094
title: "The new look and the help page run on the tablet"
status: done
phase:
owner: unassigned
created: 2026-12-23
updated: 2026-12-23
source: ["Edwin, 2026-12-23: \"Update the edge fill and shape fill pages to support the new way the fill / cancel button location, the new status location and the how to/help functionality.\""]
parent: "[[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]]"
effort: "S"
due: ""
depends: ["[[TASK-0092-The-New-Title-Bar-And-The-Message-Band]]", "[[TASK-0093-The-Question-Mark-And-The-Help-Page]]"]
blocks: []
related: ["[[TASK-0084-The-Two-Preview-Boxes-Are-A-Little-Smaller]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0013-The-New-Look-And-The-Help-Page-On-Device]]"]
---

# The new look and the help page run on the tablet

Edwin gets a build with the new title bar, the message band and the help page, and judges whether they look right and can be read.

## Definition of Done
- [x] A build made with `npm run build:plugin` is in `MyStyle` on the tablet with the same md5 as here. Evidence: 1.0.23 (versionCode 42), md5 `cd141af9b3aec31784415dd23530a4cb` on both, 2026-12-23, 14:55.
- [x] Edwin has walked [[TST-0013-The-New-Look-And-The-Help-Page-On-Device]]. Evidence: the entry in `docs/releases/ledgers/WORKING-supernote.json`, 2026-12-23, and the Evidence section there. All steps held but step 6, which was not walked as written.
- [x] It is written down whether Shape tone's main page fits without "▼ More below", which [[TASK-0084-The-Two-Preview-Boxes-Are-A-Little-Smaller]] waits for.
- [x] Opening Shape tone and Edge tone takes no longer than on 1.0.22. Evidence: Edge tone 3.2 s against 4.0 s with Lines, and 2.6 s against 5.8 s with Along. Shape tone 2.7 s with Along; it was not opened on 1.0.22, and the nearest earlier opening, on an older build the same day at 13:16, took 4.5 s.

## Handoff (2026-12-23, 15:51)
- **Done:** build 1.0.23 is on the tablet and Edwin has tried it. He filled the big shape once with Shape tone and once with Edge tone, and said "done, read the log". The times are under "Measured" below.
- **Next:** both main pages and the help page have been seen in screenshots (15:56 to 15:59). TST-0013 is walked; next is the independent review of FEAT-0015.
- **Edwin, 2026-12-23:** "I like the bold row names and yes, I can see the help info no problem, looks good as well."
- **The last two steps of TST-0013,** Edwin, 2026-12-23: "I pressed cancel, nothing happens. 2. it says exactly that."
- **Set aside:** making the lasso from the Mac with made-up pen input, because it would touch his note. Opening the help page from the open screen, scrolling it and going back was done from the Mac.
- **Told to Edwin:** "Cancel" is grey during a fill, which changes the choice of 2026-12-13. He has not objected.

## Measured on 1.0.23 (2026-12-23, 15:43 to 15:49, the big shape)
Opening is counted from the "open" line to the "sample picture" line.

| What | 1.0.23 | Before |
|---|---|---|
| Edge tone opens, Lines, first time after installing | 3.2 s | 4.0 s on 1.0.22 |
| Edge tone opens, Crossed, later times | 2.3 s and 2.2 s | not measured with Crossed |
| Shape tone opens, Lines, then Crossed | 2.3 s and 2.4 s | not opened on 1.0.22 |
| Shape tone fills 1,330 strokes and removes 2,723 | 19.6 s | no like fill |
| Edge tone fills 857 strokes, removes 590 and puts 733 nearby ones back | 16.1 s | no like fill |

- Undo works after both fills, by the log. All 18 nearby strokes that the first fill put back were unchanged when the second fill read them. The log has no crash.
- Edwin said "done" and named no fault. He did not say whether the text can be read, whether "▼ More below" shows, or what the help page looks like, so those boxes stay open.
- At 15:56 Edwin opened Edge tone with Along already chosen (density 30, 857 lines): 2.6 s to the sample, 2.8 s to the overview. On 1.0.22 it was 5.8 s, with density 50.
- A screenshot of Edge tone's main page (15:56) shows the black bar with Cancel, Edge Tone and Fill, the message with the "?" at its right end, both boxes with the drawing, and all rows down to Layer. About a quarter of the screen is free under them, so there is no "▼ More below".
- At 15:57 Edwin opened Shape tone with Along: 2.7 s to the sample. Its main page fits: every row down to Layer shows, about a seventh of the screen is free, and there is no "▼ More below".
- The help page opens from the "?", scrolls to its end with "▼ More below" at the bottom until then, and ‹ brings back the main page exactly as it was (the two screenshots are the same file).
- In "Put tone beside a line" the tone looked like loose spikes. The picture now uses Along, whose lines follow the drawn line. That is in the code and not in 1.0.23.
- In Shape tone's sample the small sun is hard to see when tone lies under it.
