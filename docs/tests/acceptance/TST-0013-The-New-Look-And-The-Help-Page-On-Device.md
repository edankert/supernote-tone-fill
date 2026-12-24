---
type: "[[test]]"
id: TST-0013
title: "The new title bar, the message band and the help page, on a Supernote"
status: active
owner: user:edwin
created: 2026-12-23
updated: 2026-12-24
source: ["Edwin, 2026-12-23: \"Update the edge fill and shape fill pages to support the new way the fill / cancel button location, the new status location and the how to/help functionality.\""]
scope: feature
level: acceptance
entrypoint: "Shape tone and Edge tone lasso buttons"
command: ""
last_verified: "2026-12-24"
covers: ["[[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]]"]
issues: []
tasks: ["[[TASK-0092-The-New-Title-Bar-And-The-Message-Band]]", "[[TASK-0093-The-Question-Mark-And-The-Help-Page]]", "[[TASK-0094-The-New-Look-Runs-On-The-Tablet]]", "[[TASK-0098-The-Help-Page-Opens-At-Once]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0002-Tone-Fill-On-Device]]", "[[TST-0009-Drop-Downs-And-The-More-Below-Bar-On-Device]]"]
area: "The screens"
after: []
---

# The new title bar, the message band and the help page, on a Supernote

## Purpose
Shows that Cancel and Fill work from the title bar, that a fill can't be left halfway, that the messages are where a person looks for them, and that the smaller text can be read.

## Setup
The build of [[TASK-0094-The-New-Look-Runs-On-The-Tablet]] is installed. Work on a COPY of a note. On a page, draw a closed outline about half the page wide and, beside it, one bent line.

## Steps
1. Lasso the outline and tap "Shape tone". Read the whole screen at the distance you normally hold the tablet.
2. Tap the Tone row, change the Pattern, and tap ‹. Do the same with Shading and Layer.
3. Tap "?". Read the page to its end, and tap ‹.
4. Tap "Cancel".
5. Lasso the outline, tap "Shape tone", and tap "Fill". While it draws, tap "Cancel" once.
6. Lasso the bent line, tap "Edge tone", tap "?", tap ‹, and tap "Fill".
7. Lasso the bent line alone and tap "Shape tone".

## Expect
1. A black bar has "Cancel", "Shape Tone" and "Fill". Right under it, one line says what was found and what the fill costs, with a round "?" at its right end. Nothing is at the bottom. All text can be read. The two boxes are as large as before.
2. Each page has a white bar with a black ‹. On Tone and Shading a line under the bar says what the fill costs. The changed Pattern shows in the Tone row.
3. The page is called "Tone Fill Help". The pictures show what the steps say. After ‹ the settings are as they were.
4. The screen closes and nothing is drawn.
5. The title says "Filling…", and the step and the squares stand right under it. "Cancel" is grey and does nothing. The screen closes by itself with the tone drawn.
6. The same bar with "Edge Tone". The help page is the same one. The two boxes are empty at first and then show your line with its tone; no ball and no other line shows. The tone lies beside the line.
7. The band says that the outline has a gap, and "Fill" is grey. The "?" is there.

## Judging the steps
- **Step 1, the bold names.** Bold is a trial in all the plugins. A "no" is not a failure of the step.
- **Step 1, "▼ More below".** Write down whether it shows. Either is fine.

## Evidence
2026-12-23, build 1.0.23 (versionCode 42), on the SN100C. Edwin walked it on the big shape of the test note instead of a new outline.
- **Steps 1 to 4 and 6:** Edwin, "done", and "I like the bold row names and yes, I can see the help info no problem, looks good as well." Screenshots of both main pages and the help page show what Expect says. "▼ More below" shows on neither main page. Edge tone was used on the closed shape, not on a bent line. The "?" was opened from Shape tone; from Edge tone nobody reported it, and it is the same button and page.
- **Step 5:** Edwin, "I pressed cancel, nothing happens." The log shows that fill finished: 1,119 of 1,119 marks, 16.0 s, undo works.
- **Step 7:** Edwin, "it says exactly that."

2026-12-24, build 1.0.26 (versionCode 45), on the SN100C. Edwin walked step 6 again, "done".
- **Step 6:** the log shows Edge tone opened on one open line, the "?" tapped (words after 163 ms, pictures after 637 ms), the settings changed after ‹, and the fill: 785 of 785 marks in 8.8 s, undo works. That the line is open follows from the same line giving no closed area in Shape tone.
- **The help page on 1.0.24:** Edwin found that it "takes some time to create so the ? button doesn't look very responsive". Fixed in 1.0.26 ([[TASK-0098-The-Help-Page-Opens-At-Once]]).
