---
type: "[[task]]"
id: TASK-0117
title: "Check every page on a tablet held sideways, and mend what is wrong"
status: doing
phase:
owner: agent:claude
created: 2026-12-30
updated: 2026-12-30
source: ["Edwin, 2026-12-30, said in the Comic Panels session, read in REF-0009 of supernote-plugins-common: \"We need to support both orientations\" and \"Also the settings pages all need to support landscape as well. (which means that more will need to support the more below message)\""]
parent: "[[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]"
effort: "M"
due: ""
depends: ["[[TASK-0114-The-Findings-Of-The-Review-Of-The-Smaller-Screens]]", "[[TASK-0116-The-More-Below-Bar-Has-Bold-Text-In-The-Middle]]"]
blocks: []
related: ["[[TASK-0113-Check-And-Mend-The-Pages-On-A-Smaller-Supernote]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Check every page on a tablet held sideways, and mend what is wrong

## What
Lay out every page of Tone Fill in the windows of the three tablets turned sideways: 1365 × 1024 (Manta), 1325 × 994 (A5X) and 998 × 749 units (Nomad). Mend what cannot be reached or used. The checklist is in REF-0009 of supernote-plugins-common, "The check for every page and function, on all three models".

## What is likely wrong
- `SAMPLE_SIDE` in `App.tsx` is worked out once, when the plugin is loaded, from the width of the window. Loaded sideways and then turned upright, the two sample boxes can be too wide for the window. Working it out from the shorter side of the window would give the same boxes both ways round.
- The title bar, the message band and the Sample row stand above the list and do not scroll. On a Nomad they left 482 to 607 of 998 units upright. Sideways the window is only 749 high.

## Definition of Done
- [ ] `__tests__/smaller-screens.test.tsx` lays out every page in the three windows turned sideways, with the same checks as upright.
- [ ] A test loads the app in one direction and lays it out in the other, both ways round.
- [ ] Tests show that a fill on a page of 2560 × 1920 and of 1872 × 1404 pixels is worked out from that size.
- [ ] The height that is left for the rows is written here for every page and every window, with how many rows show at once.
- [ ] What was wrong is mended with the smallest change, or is named here as a choice for Edwin.
- [ ] Upright, the pages are laid out as before.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
