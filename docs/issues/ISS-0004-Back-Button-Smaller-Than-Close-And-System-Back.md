---
type: "[[issue]]"
id: ISS-0004
title: "The back button ‹ in the title bar is much smaller than ✕ and the Supernote's own back icon"
status: fixed
phase:
owner: unassigned
created: 2026-12-18
updated: 2026-12-28
source: ["Edwin, 2026-12-18: \"for this and other supernote projects, the back button icon < is not big enough, it seems to be significantly smaller than the usual back icon, can you review and raise issues in all the different supernote plugin projects?\""]
reported_by: "user:edwin"
question: ""
severity: low
component: "App.tsx (TitleBar, styles.barIcon)"
parent: "[[FEAT-0008-Tone-Fill-1-0-1]]"
related: ["[[TASK-0006-Tone-Page-And-Named-Values]]", "[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0008-Tone-Fill-1-0-1]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[TASK-0060-A-Back-Button-As-Big-As-Close]]"]
tests: ["[[TST-0002-Tone-Fill-On-Device]]"]
---

# The back button ‹ in the title bar is much smaller than ✕ and the Supernote's own back icon

## Problem
On every sub-page of Tone Fill, the back button at the top left of the black title bar is a small, thin ‹. It is much smaller than the ✕ that closes the plugin on the main screen, and smaller than the back icon on the Supernote's own screens. Anyone who opens the Tone, Shading, Shadow or Layer page sees it and has to aim at it to go back.

> [!quote] As reported — 2026-12-18 (user:edwin)
> for this and other supernote projects, the back button icon < is not big enough, it seems to be significantly smaller than the usual back icon, can you review and raise issues in all the different supernote plugin projects?

The cause is that the back button is a text character, not a drawn icon. It is ‹ (U+2039, the single angle quotation mark), shown at the same font size as ✕. A quotation mark is drawn at the height of small letters and with thin strokes, so at the same font size it comes out much smaller than ✕.

The same code is in six plugins: Perspective Guides, Tone Fill, Figure Guides, Layer Tools, Comic Panels and Composition Guides. Edwin asked for an issue in each; the other plugins' issues may be named here later.

## Where it shows
The ‹ shows in the title bar of these four sub-pages. The main screen has ✕ instead.
- Tone page: the Tone row on the main screen (`App.tsx:938`).
- Shading page: the Shading row on the main screen, when shading is on (`App.tsx:974`).
- Shadow page: the Shadow row on the Edge tone screen (`App.tsx:1012`).
- Layer page: the Layer row (`App.tsx:1041`).

## Repro
1. Lasso a closed outline and tap "Shape tone".
2. Tap the Tone row. Look at the ‹ at the top left of the title bar.
3. Tap ‹ to go back, and compare it with the ✕ at the top right of the main screen. Then open a Supernote system screen that has a back icon and compare the two.

## Expected
The ‹ reads as big as the ✕ and as big as the Supernote's own back icon, with strokes about as thick as the ✕'s.

## Actual
The ‹ is less than half as wide as the ✕, about 70 % of its height, and drawn with thinner strokes (see the estimate under Evidence).

## Evidence
Line numbers are from commit 57124c0.
- `App.tsx:166`: `TitleBar` draws the back button as the text `‹` inside a `Pressable` with `accessibilityLabel="Back"` and `styles.barButton`.
- `App.tsx:170`: the ✕ close button uses the same `styles.barIcon`.
- `App.tsx:1122`: `barIcon: {fontSize: 34, color: '#ffffff'}`. `App.tsx:1121`: `barButton: {paddingHorizontal: 20, height: 72, justifyContent: 'center'}`.
- Measured on a tablet screenshot of Perspective Guides (2026-12-17, 1920 x 2560 px), which uses the same title bar: the bar is 135 px tall against 72 in the style, so 1 style unit is 1.875 px. The ✕ is 41 px wide and 42 px tall. Font size 34 is therefore about 64 px on the screen.
- Rendered on the computer in Roboto at 64 px (the tablet's text looks like Roboto): ‹ is about 19 px wide and 30 px tall, against a capital P of 46 px. This is an estimate from the font, not a measurement on the tablet.
- Not measured: the Supernote's own back icon. A tablet screenshot of one of Tone Fill's sub-pages next to a Supernote system screen with its back icon would settle the target size.
- Sibling search: no sibling found (searched docs/issues for: back, ‹, title bar, barIcon, icon).

## Suggested fix
For whoever plans it; not decided.
- Draw the back icon as a shape rather than a text character. For example, a `View` with two borders, turned 45 degrees, sized like the ✕: about 22 style units across, with a stroke of about 2. Or give ‹ alone a larger font size.
- Keep the tap area at least as big as `styles.barButton` is now, and keep `accessibilityLabel="Back"`.
- Make the same fix in all six plugins. The rule for the shared title bar will be recorded once in the shared plugin notes: `../supernote-plugins-common/docs/reference/REF-0008-Screens-Shared-By-The-Plugins.md`.

## The check
After the fix, take a tablet screenshot of a sub-page (the Tone page will do) and measure the ‹ against the ✕ on the main screen. Both should be about 41 px across at 1920 x 2560 px, and the ‹ should match the Supernote's own back icon.

## Next Actions
Since build 1.0.23 the ‹ comes from the shared title bar of [[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]]: black on white, drawn after Supernote's own, and there is no ✕ to compare it with any more. This issue closes when step 55 of TST-0002 is walked.
- [~] Take the tablet screenshot of the Supernote's own back icon next to a Tone Fill sub-page, to fix the target size. Planned as part of [[TST-0002-Tone-Fill-On-Device]] step 55, walked in [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]]. Not done: the sizes were never measured. Edwin on 2026-12-19: "The back arrow looks good for all additional pages, this has been fixed here."
- [x] Plan the fix under a feature for Tone Fill's next release: [[TASK-0060-A-Back-Button-As-Big-As-Close]] under [[FEAT-0008-Tone-Fill-1-0-1]] (2026-12-18).
- [x] Add a step for the ‹ size to [[TST-0002-Tone-Fill-On-Device]]: step 55 (2026-12-18).
- [x] Risk scan: no trigger applies (no new dependency, setting, path, long step or exposure).

## Close-out, 2026-12-28
Fixed on Edwin's word of 2026-12-19. The sizes were never measured.
