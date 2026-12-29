---
type: "[[task]]"
id: TASK-0112
title: "The message band has room for two lines, so the page does not jump"
status: done
phase:
owner: unassigned
created: 2026-12-29
updated: 2026-12-29
source: ["Edwin, 2026-12-29, said in the Comic Panels session and passed on by it: \"use two lines in the other plugins too\""]
parent: "[[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0110-A-Warning-Has-A-Triangle-And-Bold-Text]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The message band has room for two lines, so the page does not jump

## What
The white band under the title bar, where the messages stand, is always at least two lines high. Until now it was one line high, so everything under it moved down when a warning or a second line appeared. The rule is in supernote-plugins-common, REF-0008, and holds for every plugin.

The height comes from the shared file `src/Look.tsx`, which Drawing Guides changed first (its TASK-0161). The least height goes from 47 to 73. A longer text still makes the band higher, so no message is cut off.

## Effect on Tone Fill's pages
- The rows under the band lose 26 in height. On every page with a band they stand in a window that scrolls, so each row can still be reached.
- The notice that the tablet may fall asleep has a band of its own under the progress squares. It still appears below the first band.

## Done when
- [x] `src/Look.tsx` is the same file as in Drawing Guides. `__tests__/look.test.tsx` is its test without the check of a component that Tone Fill does not have. Both hashes are in `__tests__/shared-files.test.ts`. Evidence: `src/Look.tsx` has sha256 c05dad49…57af in both repos, compared on 2026-12-29.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass. Evidence: 1121 tests in 22 suites, 0 failed, on 2026-12-29; the type check and the lint reported nothing.

## Not seen on the tablet yet
The band is in no build yet. It has to be looked at with the next build: a warning with a message under it, and the same on a Nomad on its side if there is one.

## Outcome
The band is two lines high in the code since 2026-12-29. No page of Tone Fill had to change for it. Version 1.1.0, which is published, still has the band of one line.
