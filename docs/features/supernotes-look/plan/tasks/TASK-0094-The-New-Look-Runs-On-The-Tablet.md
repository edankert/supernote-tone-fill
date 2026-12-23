---
type: "[[task]]"
id: TASK-0094
title: "The new look and the help page run on the tablet"
status: doing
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
- [ ] Edwin has walked [[TST-0013-The-New-Look-And-The-Help-Page-On-Device]].
- [ ] It is written down whether Shape tone's main page fits without "▼ More below", which [[TASK-0084-The-Two-Preview-Boxes-Are-A-Little-Smaller]] waits for.
- [ ] Opening Shape tone and Edge tone takes no longer than on 1.0.22.

## Handoff (2026-12-23, 15:51)
- **Done:** build 1.0.23 is on the tablet and Edwin has tried it. He filled the big shape once with Shape tone and once with Edge tone, and said "done, read the log". The times are under "Measured" below.
- **Next, with Edwin at the tablet:** he lassos the big shape, opens Edge tone and leaves it open; read the opening time with Along from the log and take a screenshot. Then the same with Shape tone, to see whether "▼ More below" shows. No fill is needed.
- **Asked, not answered yet:** can he read all the text, also on the help page, and does he want to keep the bold row names?
- **Set aside:** opening the screens from the Mac with made-up pen input, because it would touch his note.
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
- Edge tone was not opened with Along already chosen; Along was picked after opening. The settings now hold Along, so the next opening measures it.
- **Next:** Edwin opens Edge tone and then Shape tone and leaves each open, for the time and a screenshot of each.
