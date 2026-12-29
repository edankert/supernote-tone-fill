---
type: "[[feature]]"
id: FEAT-0015
title: "The screens look like Supernote's own plugin, with Cancel and Fill in the title bar"
status: done
phase:
owner: user:edwin
created: 2026-12-23
updated: 2026-12-24
source: ["Edwin, 2026-12-23, cockpit card 459911c9d164 in supernote-perspective-guides: \"As Supernote does (Recommended)\" and \"All of them before we release them.\"", "Edwin, 2026-12-23: \"Update the edge fill and shape fill pages to support the new way the fill / cancel button location, the new status location and the how to/help functionality.\""]
goal: "Someone who knows Supernote's own Sticker plugin finds the same title bar, sizes and lines here."
requirements: []
tasks: ["[[TASK-0092]]", "[[TASK-0093]]", "[[TASK-0094]]", "[[TASK-0096]]", "[[TASK-0098]]", "[[TASK-0103-The-Screen-Tests-Pass-On-A-Busy-Mac]]", "[[TASK-0110-A-Warning-Has-A-Triangle-And-Bold-Text]]", "[[TASK-0112-The-Band-Has-Room-For-Two-Lines]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: "round 1: two independent-reviewer sessions (claude-opus-5-6), clean context; round 2: one independent-reviewer session (claude-opus-5-6), clean context; each in its own git worktree; verdict after round 2 by user:edwin"
review_date: "2026-12-24"
review_verdict: "approved"
review_round: "2"
review_response: "Round 2 left one gap, in a test: it did not see the help page being worked out while App.tsx loads. Fixed the same day, after the review; the test fails when that is tried. There is no third round. Edwin decided on 2026-12-24: \"yes, record it as approved and close it\"."
review_response_date: "2026-12-24"
tests: ["[[TST-0013-The-New-Look-And-The-Help-Page-On-Device]]", "[[TST-0001-Unit-Tests]]"]
related: ["[[ISS-0004-Back-Button-Smaller-Than-Close-And-System-Back]]", "[[FEAT-0008-Tone-Fill-1-0-1]]", "[[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]]"]
---

# The screens look like Supernote's own plugin, with Cancel and Fill in the title bar

## Goal
"Cancel" is at the left of the black title bar and "Fill" at its right, as in Supernote's own Sticker plugin. The ✕ and the wide button at the bottom are gone. The messages and the progress squares stand in one band right under the title bar, and nothing is left at the bottom. Text, lines and margins get Supernote's sizes. A round "?" at the right end of the band opens a page that shows how to use the plugin.

**This has to be in the plugin before its next release (1.0.1).** Edwin decided that for all five plugins on 2026-12-23, and asked for it here the same day.

## Acceptance criteria
1. Shape tone and Edge tone have "Cancel" at the left and "Fill" at the right of the black title bar, and nothing at the bottom.
2. What was found, the cost, the reasons and the progress stand in the band right under the title bar.
3. From the moment a fill starts until it ends, no tap closes the screen or starts a second fill.
4. The screen closes after every fill, and the next opening shows "Cancel" ([[TASK-0104-The-Screen-Always-Closes-After-Fill]], which replaces the word "Close").
5. "?" opens "Tone Fill Help" from both screens, and ‹ comes back with every setting as it was. No tone for its pictures is worked out before it is first opened.
6. Edwin can read the text on the tablet and finds the preview boxes large enough.

## The rules and the shared file
- The rules for all plugins are in `../supernote-plugins-common/docs/reference/REF-0008-Screens-Shared-By-The-Plugins.md`, the first lists and "Matching Supernote's own plugin". What was measured on Supernote's screens is in REF-0018 there.
- Drawing Guides (`../supernote-perspective-guides`) builds it first, in its FEAT-0021. It makes one shared file, `src/Look.tsx`, with the sizes, the title bar, the band for messages and the ticks, and its test `__tests__/look.test.tsx`. Both exist since 2026-12-23. Copy them unchanged once its TASK-0132 is done (Edwin has then seen the look on the tablet), and keep them byte-identical.
- Edwin asked for this before the look was judged in Drawing Guides. Whether the names of rows stay bold is still open there; for this plugin Edwin has said yes (decision 6).

## Findings
- The code of 1.0.17 has ✕ at the left, one wide "Fill" button at the bottom, titles of 26, lines of 2 and margins of 28. All of it is in `App.tsx`: `TitleBar`, `footer`, `SettingRow` and the styles at the end.
- Its pages behind a row are Tone, Shading, Shadow and Layer. They get the white bar with ‹.
- `src/DropDown.tsx` is a byte copy of the shared file. The new version comes from Drawing Guides.

## Decisions
1. **"Cancel" is grey while a fill runs**, as the shared rule has it. Edwin left ✕ on during a run on 2026-12-13 (card 0fa3f0e1fb09), and the earlier advice in this note was a "Close" that stays on. That advice assumed that a fill goes on after the screen closes. It does not any more: since [[FEAT-0009-Undo-A-Fill-With-One-Tap]] a fill waits on timers between its steps (`wait` in `src/supernote.ts`), and timers stand still while the screen is closed (REF-0019 in supernote-plugins-common). A screen closed at the wrong moment would leave the old tone gone and the new tone in the middle of the page. Edwin is told of this change with the build.
2. **After a fill that failed and left the screen open, the left word is "Close".** Something may be on the page then, so "Cancel" would be wrong. Replaced on 2026-12-28 by [[TASK-0104-The-Screen-Always-Closes-After-Fill]]: the screen closes after every fill.
3. **One help page for both screens**, "Tone Fill Help". Shape tone and Edge tone share the Tone page, the layer and undo, so two pages would repeat each other.
4. **The two preview boxes keep their size.** Edwin, 2026-12-23: "The boxes are great size".
5. **`src/ListWindow.tsx` differs from the shared file in its opening comment.** The shared one names another plugin, and this repo names other plugins only under `docs/` (Edwin, 2026-12-12).
6. **The row names stay bold.** Edwin, 2026-12-23, after seeing 1.0.23: "I like the bold row names".

## Tasks
1. [[TASK-0092-The-New-Title-Bar-And-The-Message-Band]]
2. [[TASK-0093-The-Question-Mark-And-The-Help-Page]]
3. [[TASK-0094-The-New-Look-Runs-On-The-Tablet]]
4. [[TASK-0096-The-Reviews-Findings-On-The-New-Look]]
5. [[TASK-0098-The-Help-Page-Opens-At-Once]]

## Verification
- 2026-12-23, on the Mac, tree of cd077a8 plus notes: `npx jest --silent`: 22 passed, 22 total suites; 1044 passed, 1044 total tests. `npx tsc --noEmit` and `npm run lint` clean.
- 2026-12-23, on the tablet, build 1.0.23: Edwin walked [[TST-0013-The-New-Look-And-The-Help-Page-On-Device]]. All steps held but step 6, which was not walked as written.
- 2026-12-23, on the Mac, after TASK-0096: `npx jest --silent`: 22 suites; 1046 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` clean.
- 2026-12-24, on the Mac, after TASK-0098: 22 suites; 1051 tests, 0 failed. `npx tsc --noEmit` and `npm run lint` clean.
- 2026-12-24, on the tablet, build 1.0.26: Edwin walked step 6 of TST-0013, so every step has held. The help page is ready 0.16 s after the tap, its pictures after 0.64 s.

## Review
**Round 1, 2026-12-23, on eab15ec, two reviewers at once in their own copies: changes-requested.** Neither found a fault a user would notice. Refuted claims:
1. **The note states acceptance criteria.** It had none. Fixed: section above.
2. **TST-0001 fails when a second fill can start.** Taking `filling.current` out of `fill` in `App.tsx` left every screen test passing. Fixed: a test taps "Fill" twice in the same moment.
3. **TST-0001 fails when the help page is worked out before it is opened** (one reviewer; the other showed that only loading the file was tested). Fixed: the screen test counts the calls of `helpTopics`.
4. **TST-0013 passed.** Step 6 was not walked as written. Fixed: the ledger says "partial" with that reason, until Edwin has walked step 6.
5. **"Nothing" of the help page is worked out before it is opened.** Two small circles, 52 points, are. Fixed in words: "no tone".

Observations taken up: "Cancel" now does nothing once a fill has started, also before it turns grey; TST-0001 and this note name each other; TST-0001 no longer says there are four suites.
Observations left as they are:
- "Close gaps", "Inner shapes" and "Old tone" take taps during a fill. The fill has its marks and its Old tone choice from the start, so a tap changes only the next fill.
- `shared-files.test.ts` can't see that a shared file has changed in the other repo. That is for the common docs, not this feature.

**Round 2, 2026-12-23, on aec556b, one reviewer: changes-requested, for one gap in a test.** Findings 1, 2, 4 and 5 are fixed, and so is "Cancel". Finding 3 was fixed only for the time the main screen is drawn: a call of `helpTopics` while `App.tsx` loads still passed, because the count was set to 0 after that. The plugin itself is right. Fixed after the round: `screens.test.tsx` now also keeps the count from the moment `App.tsx` is loaded. With such a call put in, 2 of its 21 tests fail; without it all pass. No reviewer has looked at this last change.

**Edwin's decision, 2026-12-24.** Round 2 ended with "changes-requested" and there is no third round, so the verdict was Edwin's to give. Asked whether the review may be recorded as approved on Edwin's decision, also for the two changes no reviewer has seen (the fix of the test after round 2, and [[TASK-0098-The-Help-Page-Opens-At-Once]]): "yes, record it as approved and close it".

## Outcome
Closed on 2026-12-24 with build 1.0.26. All tasks are done and every step of [[TST-0013-The-New-Look-And-The-Help-Page-On-Device]] has held on the tablet.
