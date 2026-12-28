---
type: "[[task]]"
id: TASK-0102
title: "A test notices when a fill refused halfway is drawn twice"
status: doing
phase:
owner: unassigned
created: 2026-12-28
updated: 2026-12-28
source: ["Independent review of FEAT-0009 and FEAT-0013, round 1, 2026-12-28, on 2465940", "Edwin, 2026-12-28: \"yes, start the final reviews\""]
parent: "[[FEAT-0013-Tone-Drawn-As-Pen-Strokes]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0073-Every-Mark-Is-Drawn-As-A-Pen-Stroke]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---
# A test notices when a fill refused halfway is drawn twice

A large fill goes into the note's file in two calls. When the second is refused, the marks of the first are on the page, so the fill must not be drawn again in another form. The code does this right, but no test would notice if it stopped doing so. A reviewer took `pass.drawn === 0` out of `drawThroughFile` (`src/supernote.ts`): all tests passed, and a fill of 250 marks put 300 on the page and reported success.

## Definition of Done
- [ ] A test in `__tests__/draw.test.ts` fills more marks than `INSERT_PROBE_MIN` with the sticker and the second `insertElements` refused. It expects only the first call's marks on the page, the right count in the report, and the error. It fails when `pass.drawn === 0` is taken out.
- [ ] The comments above `makeCopies` and `readStrokePoints` in `src/supernote.ts` read as whole sentences.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
