---
type: "[[task]]"
id: TASK-0110
title: "The warning about undo has a triangle and bold text"
status: doing
phase:
owner: unassigned
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-28, said in the Comic Panels session and passed on by it: \"make sure this new warning message is communicated to the other plugins and implemented there as well in the same way\""]
parent: "[[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0092-The-New-Title-Bar-And-The-Message-Band]]", "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The warning about undo has a triangle and bold text

## What
A warning in the band under the title bar gets a black triangle with "!" and bold text, on the first line of the band. What was found and what the fill costs stand under it. The rule is in supernote-plugins-common, REF-0008, "A warning in the band". Edwin chose the look on 2026-12-28, on a card in Comic Panels.

## Which messages are warnings
By that rule a warning says something the next fill does that the user may not expect or cannot take back. Tone Fill has one:
- "Your outline is on the tone layer. Replacing the tone can't be undone."

These stay ordinary messages:
- What was found, the cost, and why Fill is grey.
- Lines or handwriting that could not be read: they say what the reading did, not what the fill will do.
- The notice that the tablet may fall asleep: it shows during a fill, under the progress, and the rule is about the time before one.

## Done when
- [x] `src/Look.tsx` is the same file as in Perspective Guides, and `__tests__/look.test.tsx` has its new tests. The new hashes are in `__tests__/shared-files.test.ts`.
- [x] The sentence about undo stands on the first line, with the triangle, on both screens. It goes when Old tone is set to Keep, and it does not show during a fill. A test on the real screen checks this and fails when the sentence is an ordinary message again. Evidence: "an outline on the tone layer: the warning…" on both screens in `__tests__/screens.test.tsx`; it failed when `App.tsx` did not hand the warning to the band.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass, and [[TST-0001-Unit-Tests]] has the run. Evidence: 1114 tests in 22 suites, 0 failed, on 2026-12-28.
- [ ] On the tablet, in the next build: the warning shows as chosen.

## Handoff
2026-12-28. The warning is in build 1.0.32 (versionCode 51), copied to the tablet at 15:46. Edwin: "yes, commit and push the warning, and make the new build".
- **Next:** Edwin installs 1.0.32 and looks at the warning: an outline on the tone layer, with Old tone on Replace. Then this task is done.
- **Set aside:** a warning style for lines that could not be read and for the sleep notice. They are no warnings by the shared rule.
