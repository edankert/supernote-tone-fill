---
type: "[[task]]"
id: TASK-0124
title: "The copy of the shared note reader takes strokes that were made larger or smaller"
status: done
phase:
owner: agent:claude
created: 2026-12-30
updated: 2026-12-30
source: ["The Comic Panels session, 2026-12-30: the shared file changed in supernote-plugins-common (its TASK-0008), and the copy here is one version behind"]
parent: "[[FEAT-0008-Tone-Fill-1-0-1]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0075-Partly-Erased-Lines-Count-As-Part-Of-The-Outline]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The copy of the shared note reader takes strokes that were made larger or smaller

`src/note-file.ts` reads pen strokes from a note file. It is a copy of the file in supernote-plugins-common, and that file changed on 2026-12-30. The old version refused a stroke whose size number is not 1, such as one drawn with the tablet held the other way than the note (0.75) or one the user resized. The new version reads it and gives the number as `scale`.

Nothing changes for the user of Tone Fill. The plugin never runs this file: `src/erased.ts` takes only its types, and the rest of the use is in tests. The copy is kept the same so that a later use starts from the right version (supernote-plugins-common REF-0017, "Shared source files").

## Definition of Done
- [x] `src/note-file.ts`, `__tests__/note-file.test.ts` and `testing/noteBytes.ts` are byte for byte the files of supernote-plugins-common.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [x] The row in REF-0017 there says that the copies here are the same.

## Evidence
- `cmp` of the five shared files, 2026-12-30: all the same.
- The tests, run with two workers, 2026-12-30: 25 suites and 1428 tests, 0 failed. The type check and the lint are clean.
- It is in no build, and needs none: the released 1.2.0 does not contain this file's code.
