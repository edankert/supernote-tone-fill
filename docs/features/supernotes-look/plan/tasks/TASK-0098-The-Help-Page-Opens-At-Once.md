---
type: "[[task]]"
id: TASK-0098
title: "The help page opens at once"
status: doing
phase:
owner: unassigned
created: 2026-12-24
updated: 2026-12-24
source: ["Edwin, 2026-12-24, on 1.0.24: \"have the help screen up (note it takes some time to create so the ? button doesn't look very responsive)\""]
parent: "[[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]]"
effort: "S"
due: ""
depends: ["[[TASK-0093-The-Question-Mark-And-The-Help-Page]]"]
blocks: []
related: []
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The help page opens at once

After a tap on "?" the help page stayed away long enough for the tap to seem lost. The plugin first worked out the tone of seven small pictures in JavaScript, and the page could appear only after that. The outlines in the pictures never change, so their tone doesn't either. After this task the tone is stored in the plugin, and the page opens with its words right after the tap.

## Definition of Done
- [x] No tone is worked out on the tablet for the help page, neither when the plugin loads nor when the page opens. The stored lines are in `src/helpTone.ts`. Evidence: `helpTopics.test.ts` counts the calls of the tone maths: 0 after loading and after opening.
- [x] A test works the tone out again and fails when the stored lines are not what the plugin's own maths gives, so the pictures stay honest. The same test writes the file on request. Evidence: the test in `helpTopics.test.ts` failed when one stored number was changed by 1.
- [x] The first thing drawn after the tap is the whole page with its words and with room for each picture; the pictures' lines follow. Nothing on the page moves when they come. Evidence: `screens.test.tsx` looks right after the tap, before any timer; both of its cases failed when the lines were drawn at once.
- [x] The words and the pictures are the same as in 1.0.24, and ‹ still brings the main screen back as it was. Evidence: every topic compared with the code of 1.0.24, numbers to a tenth of a unit: equal. `screens.test.tsx` still finds the main screen as it was after ‹.
- [x] `src/HelpPage.tsx` is unchanged, because it is a shared file. Evidence: `shared-files.test.ts`.
- [x] The log has the time from the tap to the page and to the pictures. Evidence: "screen: help words … ms after the tap" and "screen: help pictures … ms after the tap".
- [x] `npm test`, `npx tsc --noEmit`, `npm run lint` and `validate-docs.sh` pass, and [[TST-0001-Unit-Tests]] has the run. Evidence: 22 suites, 1051 tests, 0 failed; the other three are clean.
- [ ] On the tablet the page opens at once after the tap.

## Notes
- Measured on the Mac with 1.0.24's code: 215 ms for the tone of the pictures. The tablet runs JavaScript without a compiler and is many times slower. Its own time was not logged.
- The page draws about 530 small lines, 275 of them tone. That takes time too, so the words come first.
- The first full test run stopped one file, `erased.test.ts`, because its Node process crashed (SIGSEGV). No test failed, and the same run again was clean.

## Handoff (2026-12-24)
- **Done:** the code, its tests and build 1.0.26 (versionCode 45, md5 `6a621932719b2eb9af4e0dd7e30f1029`), which is in `MyStyle`. Pushed as bec3805, CI green.
- **Next:** Edwin opens "Edge tone" on a bent line with 1.0.26, taps "?", goes back with ‹ and taps "Fill". Then read the two "screen: help" lines in the tablet's log and tick the last box. The same walk is step 6 of [[TST-0013-The-New-Look-And-The-Help-Page-On-Device]]: give the ledger a new entry. A screenshot of Shape tone with Shading on Form settles the last box of [[TASK-0097-A-White-Patch-Behind-The-Small-Sun]].
- **Then:** close FEAT-0015. Edwin, 2026-12-24: "yes to both". Tell Edwin that no reviewer has seen this task's change.
- **Set aside:** working the pictures out in the background after the main screen is drawn. It would slow the main screen for a page that is rarely opened, and the pictures never change.
