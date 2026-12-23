---
type: "[[feature]]"
id: FEAT-0015
title: "The screens look like Supernote's own plugin, with Cancel and Fill in the title bar"
status: doing
phase:
owner: user:edwin
created: 2026-12-23
updated: 2026-12-23
source: ["Edwin, 2026-12-23, cockpit card 459911c9d164 in supernote-perspective-guides: \"As Supernote does (Recommended)\" and \"All of them before we release them.\"", "Edwin, 2026-12-23: \"Update the edge fill and shape fill pages to support the new way the fill / cancel button location, the new status location and the how to/help functionality.\""]
goal: "Someone who knows Supernote's own Sticker plugin finds the same title bar, sizes and lines here."
requirements: []
tasks: ["[[TASK-0092]]", "[[TASK-0093]]", "[[TASK-0094]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
tests: ["[[TST-0013-The-New-Look-And-The-Help-Page-On-Device]]"]
related: ["[[ISS-0004-Back-Button-Smaller-Than-Close-And-System-Back]]", "[[FEAT-0008-Tone-Fill-1-0-1]]", "[[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]]"]
---

# The screens look like Supernote's own plugin, with Cancel and Fill in the title bar

## Goal
"Cancel" is at the left of the black title bar and "Fill" at its right, as in Supernote's own Sticker plugin. The ✕ and the wide button at the bottom are gone. The messages and the progress squares stand in one band right under the title bar, and nothing is left at the bottom. Text, lines and margins get Supernote's sizes. A round "?" at the right end of the band opens a page that shows how to use the plugin.

**This has to be in the plugin before its next release (1.0.1).** Edwin decided that for all five plugins on 2026-12-23, and asked for it here the same day.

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
2. **After a fill that failed and left the screen open, the left word is "Close".** Something may be on the page then, so "Cancel" would be wrong.
3. **One help page for both screens**, "Tone Fill Help". Shape tone and Edge tone share the Tone page, the layer and undo, so two pages would repeat each other.
4. **The two preview boxes keep their size.** Edwin, 2026-12-23: "The boxes are great size".
5. **`src/ListWindow.tsx` differs from the shared file in its opening comment.** The shared one names another plugin, and this repo names other plugins only under `docs/` (Edwin, 2026-12-12).
6. **The row names stay bold.** Edwin, 2026-12-23, after seeing 1.0.23: "I like the bold row names".

## Tasks
1. [[TASK-0092-The-New-Title-Bar-And-The-Message-Band]]
2. [[TASK-0093-The-Question-Mark-And-The-Help-Page]]
3. [[TASK-0094-The-New-Look-Runs-On-The-Tablet]]

## Verification
- 2026-12-23, on the Mac, tree of cd077a8 plus notes: `npx jest --silent`: 22 passed, 22 total suites; 1044 passed, 1044 total tests. `npx tsc --noEmit` and `npm run lint` clean.
- 2026-12-23, on the tablet, build 1.0.23: Edwin walked [[TST-0013-The-New-Look-And-The-Help-Page-On-Device]], pass.
