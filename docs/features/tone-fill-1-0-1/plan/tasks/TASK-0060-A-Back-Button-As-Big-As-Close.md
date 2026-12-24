---
type: "[[task]]"
id: TASK-0060
title: "The back button on the sub-pages is drawn as big as ✕"
status: done
phase: 
owner: unassigned
created: 2026-12-18
updated: 2026-12-24
source: ["Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\""]
parent: "[[FEAT-0008-Tone-Fill-1-0-1]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[ISS-0004-Back-Button-Smaller-Than-Close-And-System-Back]]", "[[TASK-0006-Tone-Page-And-Named-Values]]"]
tests: ["[[TST-0002-Tone-Fill-On-Device]]"]
---
# The back button on the sub-pages is drawn as big as ✕

On the Tone, Shading, Shadow and Layer pages, the back button ‹ at the top left is much smaller and thinner than ✕ on the main screen. After this task it is drawn as a shape of about the ✕'s size, so it is easy to see and to hit. This fixes [[ISS-0004-Back-Button-Smaller-Than-Close-And-System-Back]].

The cause: ‹ is a text character, a quotation mark, drawn at the ✕'s font size. A quotation mark is drawn at the height of small letters, so it comes out about 19 × 30 px against the ✕'s 41 × 42 px on the tablet (the issue's estimate).

## Definition of Done
- [x] `TitleBar` in `App.tsx` draws the back button as a `View`, not as text: a square of about 22 × 22 style units with a white left and bottom border 2 units wide, turned 45 degrees, so it reads as an arrow pointing left. The size is chosen so the arrow is about as tall as ✕ (41 px on the tablet at 1920 × 2560).
- [x] The tap area stays at least `styles.barButton` (72 units high, 20 units of padding each side), and `accessibilityLabel="Back"` stays.
- [x] Every sub-page shows the new arrow: Tone, Shading, Shadow and Layer.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [x] On the tablet: [[TST-0002-Tone-Fill-On-Device]] step 55 (the main session walks it with Edwin in [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]]). Evidence: Edwin on 1.0.1, 2026-12-19, "The back arrow looks good for all additional pages" ([[TST-0002-Tone-Fill-On-Device]], Evidence, step 55). No screenshot was taken and no size was measured.

## Outcome
`TitleBar` in `App.tsx` now draws the back button as a `View` styled `styles.backChevron` (22 × 22, white left and bottom border of 2, turned 45 degrees, `marginLeft: 8`). The Pressable is unchanged, so the tap area (`styles.barButton`) and `accessibilityLabel="Back"` stay. All four sub-pages use `TitleBar`, so all show the new arrow. The tablet step 55 of TST-0002 is still open; if the arrow looks too big or small there, only the numbers change.

## Notes
- Perspective Guides draws its back button this way (its TASK-0093, style `backChevron`: `{width: 22, height: 22, marginLeft: 8, borderLeftWidth: 2, borderBottomWidth: 2, borderColor: '#ffffff', transform: [{rotate: '45deg'}]}`). That is Edwin's own code and may be copied. The code must not name the other plugin.
- The rule for the shared title bar is in supernote-plugins-common `docs/reference/REF-0008-Screens-Shared-By-The-Plugins.md`, "The back button ‹ is too small".
- Not measured yet: the Supernote's own back icon. Step 55 of TST-0002 compares the two on the tablet; if the arrow then looks too big or too small, only the numbers in the style change.
- Files: `App.tsx` only (`TitleBar` about line 158, `styles.barIcon` and a new style about line 1121).

## Close-out, 2026-12-24
The button was later redrawn after Supernote's own (build 1.0.23). [[ISS-0004-Back-Button-Smaller-Than-Close-And-System-Back]] stays open because no size was measured.
