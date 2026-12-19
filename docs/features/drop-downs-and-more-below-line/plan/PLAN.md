---
type: "[[plan]]"
title: "Drop-downs and a line over More below: delivery plan"
status: active
owner: user:edwin
created: 2026-12-19
updated: 2026-12-19
source: ["Edwin, 2026-12-19: \"Read /Users/Edwin/Dev/repos/supernote-plugins-common/docs/reference/REF-0009-Screen-Sizes-And-The-Supernote-Models.md (\"More below\") and REF-0008-Screens-Shared-By-The-Plugins.md (\"The drop-down\") in the same folder. Give the \"More below\" bar its top line, then copy src/DropDown.tsx and its test from supernote-composition-guides and use it for Preset, Pattern, Angle and Reach.\""]
implements: ["[[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]]"]
related: ["[[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]]"]
---

# Drop-downs and a line over More below: delivery plan

## Delivery sequence
1. [[TASK-0065-A-Black-Line-Along-The-Top-Of-The-More-Below-Bar]]: the black line along the top of the "▼ More below" bar, in `App.tsx` `styles.moreBelow`. Small and on its own, so it lands first.
2. [[TASK-0066-Drop-Downs-For-Preset-Pattern-Angle-And-Reach]]: copy `src/DropDown.tsx` and `__tests__/dropDown.test.tsx` from Composition Guides, wrap the Tone and Shading pages in `DropDownHost`, and put `DropDown` in the Preset, Pattern, Angle and Reach rows. Rewrite the acceptance-check lines and unit test names that describe those rows as buttons.
3. The main session builds the next version (1.0.3 or later) with both tasks in it, and Edwin walks [[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]] in that build's tablet sitting.
4. Close-out: a change note (the screen changes), the independent review, and a line for Edwin to add to supernote-plugins-common REF-0008 and REF-0009, "Where it stands", saying Tone Fill has both. That repository is edited in its own session.

## Dependencies
- **Hard:** none. The two tasks touch different parts of `App.tsx` and can land in either order.
- **Soft:** [[TASK-0060-A-Back-Button-As-Big-As-Close]] is still `doing` and also edits `App.tsx`, in the title bar. Commit each task on its own so a conflict stays small.
- **Outside this repo:** the Composition Guides copy of `src/DropDown.tsx` is not committed yet (that repository has no first commit on 2026-12-19). Copy it as it stands when [[TASK-0066-Drop-Downs-For-Preset-Pattern-Angle-And-Reach]] starts, and record its SHA-1 in the task.

## Open questions
- The two in [[FEAT-0011-Drop-Downs-And-A-Line-Over-More-Below]], "Open questions". Neither blocks the code: each has a default.
