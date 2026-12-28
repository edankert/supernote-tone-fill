---
type: "[[task]]"
id: TASK-0065
title: "A black line along the top of the \"▼ More below\" bar"
status: done
phase:
owner: unassigned
created: 2026-12-19
updated: 2026-12-28
source: ["Edwin, 2026-12-19: \"Read /Users/Edwin/Dev/repos/supernote-plugins-common/docs/reference/REF-0009-Screen-Sizes-And-The-Supernote-Models.md (\"More below\") and REF-0008-Screens-Shared-By-The-Plugins.md (\"The drop-down\") in the same folder. Give the \"More below\" bar its top line, then copy src/DropDown.tsx and its test from supernote-composition-guides and use it for Preset, Pattern, Angle and Reach.\"","supernote-plugins-common REF-0009 Screen sizes and the Supernote models, \"The rule: on a smaller screen a page may scroll\" (/Users/Edwin/Dev/repos/supernote-plugins-common/docs/reference/REF-0009-Screen-Sizes-And-The-Supernote-Models.md)"]
parent: "[[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]]"
effort: "XS"
due: ""
depends: []
blocks: []
related: ["[[TASK-0038-Background-Covers-On-The-Shading-Page-And-A-List-That-Scrolls-To-Its-End]]"]
tests: ["[[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]]", "[[TST-0001-Unit-Tests]]"]
---

# A black line along the top of the "▼ More below" bar

The white bar that says "▼ More below" at the foot of a long list gets a black line 2 px thick along its top edge, running across the whole screen. Without it the bar reads as a label lying on a row: Edwin saw a bar cut a row's description in half in another plugin and asked for the fix in all of them.

The rule is supernote-plugins-common REF-0009, "The rule: on a smaller screen a page may scroll" (path in `source`). Edwin, 2026-12-19: "The More below text obscures the info on the page, this needs to be fixed across all the plugins." The rule says:
- The text sits in a bar 40 px high at the foot of the list, white, with a black line 2 px thick along its top that runs across the whole screen.
- The rows' own lines stop 28 px from each side, so the bar's line reads as the edge of the list.
- The list has 40 px of empty room under its last row. At the end of the list the bar goes and leaves that room bare.
- The bar shows only while part of a row lies more than 4 px below the list's lower edge.
- The list reads its position again when a drag or a glide ends.

Tone Fill has all of this since [[TASK-0038-Background-Covers-On-The-Shading-Page-And-A-List-That-Scrolls-To-Its-End]] except the line: `styles.listEnd` is the empty room, `showsMoreBelow` holds the 4 px tolerance, and `ListWindow` reads the position in `onScrollEndDrag` and `onMomentumScrollEnd`.

## Definition of Done
- [x] In `App.tsx`, `styles.moreBelow` (about line 1156) has `borderTopWidth: 2, borderTopColor: '#000000'`. Its `left: 0` and `right: 0` stay, so the line runs across the whole screen: the page container has no side padding.
- [x] The bar's height stays `MORE_BELOW_HEIGHT` (40), with the 2 px line inside it. Composition Guides does the same in its `src/PanelPicker.tsx` `moreBelow`. React Native counts a border inside a view's height, so the text is centred in the 38 px under the line, and `styles.listEnd` (`paddingBottom: MORE_BELOW_HEIGHT`) still matches the bar. Nothing else in `showsMoreBelow` or `ListWindow` changes.
- [x] The comments that call it "the band" say "the bar": the one above `styles.moreBelow` ("The band \"▼ More below\" and the empty room ...", about line 1155) and `ListWindow`'s comment ("as high as the band ... under the band", about line 379). Keep the link to TASK-0038.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass. No new unit test: the change is one style, and a test that searches the source for `borderTopWidth` would only check spelling. The tablet check is [[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]].

## Notes
- The bar's line is new; the row lines are not. A row's own line is `styles.setting` `borderBottomWidth: 2` with `marginHorizontal: 28`, so it stops 28 px from each side. Leave it.
- Nothing names another plugin in code or comments. "As in Composition Guides" belongs in this note only.
- **Done, 2026-12-19.** `styles.moreBelow` has `borderTopWidth: 2` and `borderTopColor: '#000000'`; the height, `left: 0` and `right: 0` are unchanged. The two comments say "bar". `npm test` 726 passed (with TASK-0066's changes), `npx tsc --noEmit` clean, `npm run lint` clean. The tablet check TST-0009 decides `done`.

## Handoff
- 2026-12-19 14:40: the line is built and pushed (b8fb15f, CI green), so the code boxes are ticked. The task stays `doing` until the tablet shows the line in TST-0009 (steps 10–13), on the next build. Next: after Edwin's 1.0.2 checks, build 1.0.3 with FEAT-0011 and the native comparison off, then walk TST-0009. Edwin has not yet said whether steps 10–13 may shrink the tablet's screen with `adb shell wm size 1404x1872` (and `wm size reset` after); until then they are recorded as not run. Set aside: nothing.
- 2026-12-19 16:47: Edwin said "build 1.0.3 now". 1.0.3 (versionCode 22) carries this line and is in MyStyle on the tablet (md5 07355b13e1c7b99929f09e1375e39f52). Next: Edwin walks TST-0009 on 1.0.3; steps 10–13 still wait for his yes to `adb shell wm size 1404x1872`.

## Close-out, 2026-12-28
The line has not been checked on the tablet, because Edwin does not want the screen size changed (2026-12-28, "no"), and [[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]] steps 10 to 13 will not be run. No unit test covers the line: it is one style. The unit tests cover only when the bar shows, which is while a row is hidden by more than 4 px (`showsMoreBelow`).
