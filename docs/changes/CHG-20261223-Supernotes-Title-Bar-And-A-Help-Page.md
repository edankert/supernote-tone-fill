---
type: "[[change]]"
id: CHG-20261223-Supernotes-Title-Bar-And-A-Help-Page
title: "Cancel and Fill are in the title bar, messages stand under it, a help page opens from a question mark, and Edge tone opens faster"
status: merged
owner: user:edwin
created: 2026-12-23
updated: 2026-12-24
source: ["Edwin, 2026-12-23: \"Update the edge fill and shape fill pages to support the new way the fill / cancel button location, the new status location and the how to/help functionality.\"", "Edwin, 2026-12-23: \"I agree that edge tone should no longer open the made-up ball and line in the preview.\""]
commit: "0d02c0d"
pr: ""
impacts: []
platforms: []
issues: ["[[ISS-0004-Back-Button-Smaller-Than-Close-And-System-Back]]"]
features: ["[[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]]", "[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0092-The-New-Title-Bar-And-The-Message-Band]]", "[[TASK-0093-The-Question-Mark-And-The-Help-Page]]", "[[TASK-0094-The-New-Look-Runs-On-The-Tablet]]", "[[TASK-0095-Edge-Tone-Opens-Without-The-Made-Up-Example]]"]
---

# Cancel and Fill are in the title bar, messages stand under it, a help page opens from a question mark, and Edge tone opens faster

## Summary
Shape tone and Edge tone have the same title bar as Supernote's own Sticker plugin, since build 1.0.23. "Cancel" is at the left and "Fill" at the right. The ✕ and the wide button at the bottom are gone.

## What a user sees
- **Messages.** One band under the title bar says what was found and what the fill costs. During a fill it shows the step and the progress squares.
- **"Cancel" is grey during a fill.** The ✕ could be tapped then. Closing the screen halfway could leave the old tone gone and the new tone in the wrong place.
- **Help.** A round "?" opens "Tone Fill Help", one page for both screens.
- **The pages behind the rows** have a white bar with ‹.
- **Edge tone opens with two empty boxes** until the user's own drawing is there. The made-up ball and line are gone. On the big test shape with Along it opens in 2.6 s; it took 5.8 s on 1.0.22, with a higher density.
- **After 1.0.23:** the help picture of Edge tone shows lines that follow the drawn line. It is in 1.0.24.
- **In 1.0.26:** the help page opens right after the tap on "?", with its words first and its pictures a moment later ([[TASK-0098-The-Help-Page-Opens-At-Once]]). The small sun in Shape tone's sample has a white patch behind it ([[TASK-0097-A-White-Patch-Behind-The-Small-Sun]]).

## Verification
- `npx jest`: 22 suites, 1044 passed; `npx tsc --noEmit` and `npm run lint` clean ([[TST-0001-Unit-Tests]]).
- On the tablet, 2026-12-23: both main pages, the help page and two fills ([[TASK-0094-The-New-Look-Runs-On-The-Tablet]]). Edwin walked [[TST-0013-The-New-Look-And-The-Help-Page-On-Device]]: all steps but step 6 on 1.0.23, and step 6 on 1.0.26 on 2026-12-24. Pass.
- After the changes of 1.0.26: 22 suites, 1051 tests, 0 failed.

## Impact
Risk scan: no new dependency, environment variable, path or long step.

## Follow-ups
- [x] The independent review of FEAT-0015: two rounds on 2026-12-23, on the feature note.
