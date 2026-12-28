---
type: "[[task]]"
id: TASK-0045
title: "Every mark carries a tag that names its fill and its part"
status: done
phase:
owner: unassigned
created: 2026-12-16
updated: 2026-12-28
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
- [x] A pure file writes and reads the tag, with unit tests: a round trip, the old text, an empty or foreign text, another plugin's tag.
- [x] Every mark of a fill carries `tf1`, one id for the whole fill, and its part. The second try with straight pieces, after the Supernote refuses polygons, uses the same id.
- [x] `isToneElement` is true for the new tag and for `tone-fill`, and false for everything else.
- [x] `toneElementsToRemove` leaves a line with another plugin's tag alone, also with the rule 'all'; unit tests for both rules.
- [x] The `replace:` line in the device log says how many marks have the new tag and how many the old one.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass. Evidence: On 2026-12-24 at 8d4fe9c, `npm test` ran 22 suites and 1056 tests with 0 failed, and `npx tsc --noEmit` and `npm run lint` were clean.
- [~] On the Supernote: a fill with a background, then Replace over it and over a fill drawn by 1.0.0. Both are removed, and the log shows both tags. Accepted as untested on the tablet: Edwin on 2026-12-28, "just accept", so no Replace over tone from 1.0.0 will be run. A fill with a background and then Replace over it held on 1.0.29, 2026-12-28: Edwin: "which worked", and the log shows 343 of 343 tagged marks removed ([[TST-0002-Tone-Fill-On-Device]], Evidence, step 56). The unit tests cover both tags (`__tests__/tag.test.ts`, `__tests__/plan.test.ts`).

## Steps
- [x] Give each `FillGroup` its part, from the screen (`kind` in `App.tsx`) and from whether the group is the background, and carry it to `makeElements` in `src/supernote.ts`, where `userData` is set.
- [x] Make the fill's id once in `drawTone`.
- [x] Extend `isToneElement` and `toneElementsToRemove` in `src/plan.ts`. Tests that expect `TONE_TAG` to be `tone-fill` stay valid for the old tag.

## Notes
- Moved from [[FEAT-0001-Tone-Fill-First-Version]] to [[FEAT-0008-Tone-Fill-1-0-1]] on 2026-12-17, so that FEAT-0001 can close. The task is planned for release 1.0.1, and FEAT-0008 holds the work of that release. Nothing in the task itself changed.
- Removing or replacing one single fill is possible afterwards, but it is not part of this task.

## Outcome
Every mark of a fill now carries `tf1|<fill id>|<part>`, and Replace still removes 1.0.0 tone and leaves another plugin's lines alone. Written 2026-12-18; not yet run on the tablet.

- `src/tag.ts` is new: `newFillId`, `writeTag`, `readTag`, `isOldToneTag`, `isOtherPluginTag`, with `__tests__/tag.test.ts`.
- `FillGroup` and `ColouredElement` in `src/plan.ts` carry a `part` (`shape`, `edge` or `background`). `fillGroups` takes the screen kind as an optional fourth argument, `'fill'` by default; the Edge tone call passes `'edge'`.
- `drawTone` makes one fill id and passes it to `makeElements`, so the second try with straight pieces uses the same id.
- `isToneElement` accepts `tf1|…` and `tone-fill`. `toneElementsToRemove` skips a line whose `userData` has the shared form with another mark (`fg1|…`, `pg1|…`) under both rules. `TONE_TAG` is still `'tone-fill'`.
- The `replace:` log line now reads "N tagged tf1, M tagged tone-fill".
- Left for the tablet: the last Definition of Done line. The second try with pieces is not covered by a unit test, because the fake page accepts every polygon; it shares the id by construction (one `fillId` per `drawTone` call).

## Close-out, 2026-12-28
Closed with the tablet check of tone from 1.0.0 accepted as not run. Replace over a fill with a background held on 1.0.29 the same day.
