---
type: "[[task]]"
id: TASK-0094
title: "The new look and the help page run on the tablet"
status: backlog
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
- [ ] A build made with `npm run build:plugin` is in `MyStyle` on the tablet with the same md5 as here.
- [ ] Edwin has walked [[TST-0013-The-New-Look-And-The-Help-Page-On-Device]].
- [ ] It is written down whether Shape tone's main page fits without "▼ More below", which [[TASK-0084-The-Two-Preview-Boxes-Are-A-Little-Smaller]] waits for.
- [ ] Opening Shape tone and Edge tone takes no longer than on 1.0.22.
