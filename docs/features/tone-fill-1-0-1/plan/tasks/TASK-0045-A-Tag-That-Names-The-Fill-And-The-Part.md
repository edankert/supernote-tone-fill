---
type: "[[task]]"
id: TASK-0045
title: "Every mark carries a tag that names its fill and its part"
status: backlog
phase:
owner: unassigned
created: 2026-12-16
updated: 2026-12-17
source: ["Edwin, 2026-12-16, in the Layer Tools project: \"We can update the other plugins, please suggest\"; and to the question whether Tone Fill and Perspective Guides take the shared tag: \"1. yes\""]
parent: "[[FEAT-0008-Tone-Fill-1-0-1]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]]", "[[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]]", "[[TASK-0032-Tone-Fill-Renamed-Shape-Tone]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# Every mark carries a tag that names its fill and its part

Today every mark carries the same text, `tone-fill`, so one fill cannot be told from another. With this task a mark says which fill it belongs to and whether it is tone or background. The Layer Tools plugin can then offer to move or remove only some of it.

Planned for the next release, 1.0.1. A mark gets its tag when it is drawn, so every fill made before that keeps the old text.

## The form
`tf1|<drawing id>|<part>`, written into the element's `userData` text.
- **Mark and version:** `tf1`.
- **Drawing id:** six characters of 0-9 and a-z, new for each tap on the draw button.
- **Part:** what the line is, in one plain word.

Figure Guides writes the same form with the mark `fg1`. Its `src/tag.ts` is the working example, and the code may be copied: `/Users/Edwin/Dev/repos/supernote-figure-guides/src/tag.ts`. The form is explained in the Layer Tools repository, `docs/reference/REF-0001-Tagging-What-A-Plugin-Draws.md`, and the reason in its FEAT-0005 ("Move or remove only the guides or the tone on a layer").

| Part | Which marks |
| --- | --- |
| `shape` | The pattern of Shape tone |
| `edge` | The pattern of Edge tone |
| `background` | The background under either of them |

## What must keep working
- **Tone drawn by 1.0.0 and earlier.** `tone-fill` stays readable for good. [[TASK-0032-Tone-Fill-Renamed-Shape-Tone]] says the tag must not change because Replace finds old tone by it; this task adds a new tag for new marks and goes on accepting the old one.
- **Old tone: Replace** removes the same tone as today, whichever of the two tags it has.
- **Reading the outline** skips marks with either tag.

## One more line Replace must spare
When the tone layer holds none of the outline, Replace uses the rule 'all' and removes every straight line in the area, tagged or not ([[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]]). Guides from another plugin get on that layer when the user merges layers, and Replace would remove them too. A line whose `userData` has the shared form with another mark, such as `fg1|…` or `pg1|…`, is therefore left alone under both rules.

## Definition of Done
- [ ] A pure file writes and reads the tag, with unit tests: a round trip, the old text, an empty or foreign text, another plugin's tag.
- [ ] Every mark of a fill carries `tf1`, one id for the whole fill, and its part. The second try with straight pieces, after the Supernote refuses polygons, uses the same id.
- [ ] `isToneElement` is true for the new tag and for `tone-fill`, and false for everything else.
- [ ] `toneElementsToRemove` leaves a line with another plugin's tag alone, also with the rule 'all'; unit tests for both rules.
- [ ] The `replace:` line in the device log says how many marks have the new tag and how many the old one.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [ ] On the Supernote: a fill with a background, then Replace over it and over a fill drawn by 1.0.0. Both are removed, and the log shows both tags.

## Steps
- [ ] Give each `FillGroup` its part, from the screen (`kind` in `App.tsx`) and from whether the group is the background, and carry it to `makeElements` in `src/supernote.ts`, where `userData` is set.
- [ ] Make the fill's id once in `drawTone`.
- [ ] Extend `isToneElement` and `toneElementsToRemove` in `src/plan.ts`. Tests that expect `TONE_TAG` to be `tone-fill` stay valid for the old tag.

## Notes
- Moved from [[FEAT-0001-Tone-Fill-First-Version]] to [[FEAT-0008-Tone-Fill-1-0-1]] on 2026-12-17, so that FEAT-0001 can close. The task is planned for release 1.0.1, and FEAT-0008 holds the work of that release. Nothing in the task itself changed.
- Removing or replacing one single fill is possible afterwards, but it is not part of this task.
