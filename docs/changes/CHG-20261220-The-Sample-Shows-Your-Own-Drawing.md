---
type: "[[change]]"
id: CHG-20261220-The-Sample-Shows-Your-Own-Drawing
title: "The sample shows a piece of your own drawing"
status: merged
owner: user:edwin
created: 2026-12-28
updated: 2026-12-28
source: ["Edwin, 2026-12-20: \"Replace the made up example but I am not sure if a crop is going to work but let's try. Any chance the person could move/pan/scroll the crop to an area of interest?\""]
commit: "0ecd54b"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0069-The-Screen-Draws-The-Real-Sample-And-A-Drag-Moves-It]]", "[[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]]", "[[TASK-0078-Kotlin-Draws-The-Tone-In-Both-Pictures]]", "[[TASK-0095-Edge-Tone-Opens-Without-The-Made-Up-Example]]", "[[TASK-0107-The-Findings-Of-The-Review-Of-The-Sample]]"]
---

# The sample shows a piece of your own drawing

## Summary
Since build 1.0.5 (2026-12-20) the sample shows the user's own lines with the tone on them, at actual size. Before, it showed a made-up ball and rectangle. This note was written afterwards, when the feature closed.

## What a user sees
- **Two squares** at the top of the screen, since 1.0.10: the sample, and a small picture of the whole area with a frame round the piece the sample shows.
- **A drag** on the sample, or on the small picture, moves to another piece. A double tap on the sample goes back.
- **A tap on a setting** shows the new tone in both. On a large rectangle that took 0.6 to 1.5 s.
- **Shape tone** still shows the made-up picture while the area is being read, and when there is none. Edge tone shows empty squares then.

## Verification
- [[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]] on 1.0.27, 1.0.29 and 1.0.31. Step 1, what shows while the area is being read, was not walked.
- [[TST-0001-Unit-Tests]], with touches on the real screen since 2026-12-28.
- Two review rounds, on the feature note. Approved on 2026-12-28.
