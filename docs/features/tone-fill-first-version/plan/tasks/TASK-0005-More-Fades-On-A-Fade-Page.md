---
type: "[[task]]"
id: TASK-0005
title: "More fades: the four corners, mirrored and round fades and a \"Fade to\" density, on a Fade page of their own"
status: done
phase:
owner: user:edwin
created: 2026-12-12
updated: 2026-12-12
source: ["Edwin, 2026-12-12, after the first run on his Supernote: \"It all works extremely well, The only thing I think we need is to allow for top left, top right, bottom left and bottom right (diagonal) as options for the fading. Review and suggest how to include and if we should introduce other options as well (what do other tools allow?)\"","Edwin, 2026-12-12, cockpit card 90df55ba8d08: \"build the corners with the arrow pad, Fade to and round fade (I assume round fade uses light on the sides and dark in the middle (should probably be able to specify the other way around as well, dark on the sides light in the middle?)\"","Edwin, 2026-12-12: \"Can we also have mirrored fade ...\"","Edwin, 2026-12-12: \"We probably need multiple pages for this or a different layout of the tone fill settings page?\""]
parent: "[[FEAT-0001-Tone-Fill-First-Version]]"
effort: "M"
due: ""
depends: ["[[TASK-0002-Inside-Of-An-Outline-And-Tone-Marks]]", "[[TASK-0003-Tone-Fill-Button-Screen-And-Drawing]]"]
blocks: []
related: ["[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# More fades: the four corners, mirrored and round fades and a "Fade to" density, on a Fade page of their own

The Fade row on the Tone fill screen opens a page of its own. There the user picks a fade toward a side or a corner, a mirrored fade or a round fade, and the density the fade ends at. Before this task a fade ran toward one of four sides and always ended at nothing.

Edwin asked for this after the first run on his Supernote. His words are in `source`: the four corners first, then "Fade to" and the round fade "the other way around as well", then the mirrored fade, then a page or layout of its own.

Files: `src/tone.ts`, `src/plan.ts`, `App.tsx`, `__tests__/tone.test.ts`, `__tests__/plan.test.ts`, `README.md`.

## The Fade row and the Fade page
The Fade row on the main screen works like the Layer row. It shows the fade in a few words, for example "None", "Straight ↗", "Mirrored ↑↓, to the edges" or "Round, to the middle, ends at 10 %", and tapping it opens the Fade page. The main screen keeps its ten rows. The Fade page has four rows, and under them the same cost line and the same Fill and Cancel buttons as the main screen, so a fill can start from either page.

| Row | Choices | Starts on | Text under the name |
| --- | --- | --- | --- |
| Shape | None, Straight, Mirrored, Round | None | "Straight fades toward one side, Mirrored toward two opposite sides, Round all round." |
| Direction | eight arrows on a 3 × 3 pad: ↖ ↑ ↗ / ← → / ↙ ↓ ↘ | ↓ | "The side or corner the tone fades toward. Mirrored fades both ways along this line." |
| Fades toward | Edges, Middle | Edges | "Mirrored and Round: the tone gets lighter toward the edges, or toward the middle." |
| Fade to | 0 % to 100 % in steps of 10, with − and + | 0 % | "The density where the fade ends. 0 % fades to nothing." |

- A row that does not apply to the chosen shape is greyed out and cannot be tapped. Direction applies to Straight and Mirrored. "Fades toward" applies to Mirrored and Round. "Fade to" applies to every shape except None.
- With Mirrored, the chosen arrow and the arrow opposite it are both black, because the fade runs both ways.
- The text under the Fade row's name on the main screen becomes "An even tone, or one that gets lighter to a side, to two sides, or all round."
- The four choices are remembered with the others until the Supernote restarts the plugin.

## What each fade does
The chosen Density is the tone at the dark end of the fade. "Fade to" is the tone at the other end. Between the two ends the density changes evenly. "Fade to" may be higher than Density; the tone then gets darker toward the end.

- **Straight.** The tone has the chosen Density at the side opposite the arrow and the "Fade to" density at the side the arrow points to. A corner arrow fades at exactly 45°.
- **Mirrored.** The fade runs along the arrow's line in both directions from the middle of the area. With "Fades toward" on Edges the tone is darkest on the middle line and reaches "Fade to" at both sides. On Middle it is the other way round. An arrow and its opposite give the same result.
- **Round.** The fade runs outward from the middle of the area in an ellipse with the proportions of the area's width and height. With Edges the tone is darkest in the middle and reaches "Fade to" at the point of the area furthest from the middle. With Middle it is the other way round.

A fade is measured over the filled area itself, not over the rectangle around it. A round area does not reach the corners of that rectangle. Measured over the rectangle, a corner fade in a circle would run only from about 85 % of the chosen density down to 15 %. For Left, Right, Up and Down the two measures are the same, so those fades do not change.

## How the marks follow the fade (`src/tone.ts`)
The fade is described by `Fade = {shape, direction, toward, to}` in place of the old one-word value. `toneMarks` works out, for any page point, the share of the way from "Fade to" (0) to the chosen Density (1), and from it the density at that point.

- **Dots.** Each dot gets the size that gives the density at its place, as before.
- **Lines that run across a straight or mirrored fade.** These are 0° lines for Up and Down, 90° lines for Left and Right, 45° lines for ↖ and ↘, and 135° lines for ↗ and ↙. The lines move apart as the tone gets lighter, and stop where the density falls under 4 %. A mirrored fade is laid out as two halves, each starting from its dark end, so the lines are placed evenly about the middle line. Where the two halves meet at their light ends, a line closer than half the local distance to a line of the other half is left out.
- **All other lines, and every line in a round fade.** The lines sit at the distance of the darker end. Each line is drawn only where the density is at least its share of the darker end's density; the shares are the eight depths 1/16, 3/16, … 15/16 in the order already used (1st, 5th, 3rd, 7th, …).
- **Crossed.** Each of the two sets follows the fade with its own share of the two end densities, `1 − √(1 − density)`.

## Definition of Done
- [x] `toneMarks` takes the new `Fade`; Left, Right, Up and Down with "Fade to" 0 % give the same marks as before this task, shown by the existing fade tests passing unchanged in what they assert. Evidence, 2026-12-12: the tone maths of commit 37d3219 and the new code were both run on 2,880 cases (4 outlines × 3 patterns × 4 angles × 4 densities × 3 sizes × no fade and the four side fades), and all 2,880 gave identical marks. The comparison script was a scratch file and is not in the repo. The existing side-fade tests assert the same things as before; only their helper was rewritten to take the new `Fade` type.
- [x] Tests cover: each corner for lines across the fade, other lines, crossed lines and dots; a corner fade in a circle reaching full size at the dark end; a mirrored fade both ways (ink in the middle against ink at the sides, and lines placed evenly about the middle line); a round fade both ways; "Fade to" equal to Density giving the ink of no fade; "Fade to" between; "Fade to" above Density. They pass with `npm test`. Evidence, 2026-12-12: `npm test` ran 4 suites and 187 tests, 0 failed (tone 124, plan 45, outline 13, version script 5), against 121 before this task. The fade cases listed here are in `__tests__/tone.test.ts`.
- [x] Tests cover the screen's rules in `src/plan.ts`: the new choices and what they start on, the row texts within 85 characters, the Fade row's words, which rows apply to which shape, and the "Fade to" stepper. Evidence, 2026-12-12: the screen's rules are tested in `__tests__/plan.test.ts` (45 tests, all passing).
- [x] The Fade row opens the Fade page, and the page changes the fill. `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` are clean. Evidence, 2026-12-12: `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` both exit 0. The Fade page itself (`App.tsx`) has no automated test, so only the type checker and lint have looked at it; it has not run on a Supernote. The Fade row opening the Fade page is not yet seen on a Supernote.
- [x] A picture of the new fades made by the code on the Mac is in `docs/images/fades.png` and has been looked at. Evidence, 2026-12-12: `docs/images/fades.png` shows fifteen fades made by the code on the Mac, and it was looked at. Dots look right in every fade. Lines in a round fade are cut off in rings and look sparser than dots; that is acceptable and is to be judged on the device.
- [x] The README's Fade line and the Fade parts of [[FEAT-0001-Tone-Fill-First-Version]] say what the plugin now does, and [[TST-0002-Tone-Fill-On-Device]] has a step for the new fades. Evidence, 2026-12-12: the README's Fade line is rewritten with the picture, FEAT-0001 and TST-0002 (step 7 reworded, steps and expects 14 to 18 added) are updated, and so are ROADMAP.md and docs/GLOSSARY.md.
- [x] A build made with `npm run build:plugin`; Edwin is told the version. Evidence, 2026-12-12: build 0.1.2 (versionCode 2) made with `npm run build:plugin` and copied with `npm run install:device` to `MyStyle`; md5 6d93febef12d5a44662791fcf03567cb matched on both sides. It is not installed until Edwin picks it under Settings → Apps → Plugins.

## Acceptance checks reopened
- [[TST-0002-Tone-Fill-On-Device]], step 7: the Fade row no longer has five buttons; it opens the Fade page. The step is rewritten and a step for the corner, mirrored and round fades is added.

## Notes
- The arrows are the characters ← ↑ → ↓ ↖ ↗ ↘ ↙. Whether the Supernote's font shows all eight is not known until the device run. If one is missing, the pad gets words in their place.
- A mirrored fade toward the middle, and a round fade toward the middle, cut each line in two where it crosses the light part. Such a fill has more marks than a straight fade of the same area and takes longer ([[RISK-0001-A-Fill-May-Take-Too-Long]]). The cost line shows the count before the fill.
- "Round" was read as an ellipse about the middle of the area. A fade that follows the outline of any shape (light all along the edge, dark along the middle of an arm or a strand of hair) is a different shape and is not part of this task.
- Risk scan, 2026-12-12: no new dependency, no new setting outside the screen, no changed path or package layout, no new permission. The one hazard is the mark count above, which RISK-0001 already tracks.

## Outcome
The Fade row now opens the Fade page, and the four old fades give the same marks as before. Nothing of this task has run on a Supernote yet; TST-0002 steps 14 to 18 cover it and TST-0002 stays `draft`. The Fade page in `App.tsx` has no automated test; the type checker and lint are the only checks on it. Whether the Supernote's font shows all eight arrows (← ↑ → ↓ ↖ ↗ ↘ ↙) is not known until the device run.

The task note left these choices open. They are settled as follows.
- A row that does not apply to the chosen shape is greyed out and takes no taps. The rows keep their places.
- The Fade page has the same cost line and Fill and Cancel buttons as the main screen.
- "Fade to" may be higher than Density; the tone then gets darker toward the end of the fade.
- A fade whose two ends have the same density gives exactly the marks of no fade.
- Round is an ellipse about the centre of the rectangle around the filled area, with that rectangle's proportions. It ends at the furthest filled point. A fade that follows the outline was left out and is on ROADMAP.md under Later.

Change note: [[CHG-20261212-More-Fades-On-A-Fade-Page]].
