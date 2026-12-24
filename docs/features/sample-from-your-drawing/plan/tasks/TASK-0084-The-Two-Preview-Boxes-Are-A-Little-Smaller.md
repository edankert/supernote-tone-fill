---
type: "[[task]]"
id: TASK-0084
title: "The two preview boxes are a little smaller, 45 mm a side"
status: done
phase: 
owner: unassigned
created: 2026-12-23
updated: 2026-12-24
source: ["Edwin, 2026-12-23, about 1.0.10: \"yes, the picture with the movable frame covers exactly that, the text was for a previous version, but I think we can make the preview + overview area a little smaller, especially since the overview section is already quite good to look at.\""]
parent: "[[FEAT-0012-The-Sample-Shows-Part-Of-Your-Own-Drawing]]"
effort: "S"
due: ""
depends: ["[[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]]"]
blocks: []
related: ["[[TASK-0077-A-Square-Sample-Beside-A-Picture-Of-The-Whole-Area]]", "[[TASK-0078-Kotlin-Draws-The-Tone-In-Both-Pictures]]"]
tests: ["[[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]]", "[[TST-0001-Unit-Tests]]"]
---

# The two preview boxes are a little smaller, 45 mm a side

The picture of the whole area (the *overview*) and the sample beside it become 532 page pixels a side instead of 600. That is 45 mm instead of 51 mm on the A5 X2. The rows under them move up by about 36 layout units, so the main page should fit without scrolling.

## Definition of Done
- [x] `SAMPLE_SIDE_PX` in `src/plan.ts` is 532, and both boxes follow it. Its comment gives the size in centimetres.
- [x] On a narrower screen the boxes shrink as before, so the text keeps at least 230 layout units. The unit tests cover the A5 X2 and a screen of 749 layout units.
- [x] Every place in the README and in the tablet checks that names the old size says the new one.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [x] On the tablet: the main page of Shape tone fits without "▼ More below", and Edwin finds both boxes still large enough. Evidence: a screenshot of 1.0.23 (2026-12-23, 15:57) shows every row down to Layer with room left under it; Edwin, 2026-12-23: "The boxes are great size".

## Notes
- **Why 532.** The log of 1.0.10 shows three lists that do not fit, by 197, 99 and 32 layout units ([[TASK-0078-Kotlin-Draws-The-Tone-In-Both-Pictures]]). Making the boxes 68 page pixels smaller gives back 36 layout units, which is just enough for the shortest of the three. That this one is the main page is a reading of the log, which does not name the pages. 532 is also a whole number of cells of 4 pixels.
- **Both boxes stay the same size.** Edwin asked for the "preview + overview area", so neither shrinks alone.
- **It does not make the screen faster.** The lines are worked out for the whole area, whatever the size of the boxes.
- **It goes into build 1.0.11,** together with [[TASK-0079-Kotlin-Works-Out-The-Lines-Of-Shape-Tone]].
- **On the tablet, 1.0.11, 2026-12-23:** the log shows two lists that still scroll, by 161 and 63 layout units. In 1.0.10 there were three, by 197, 99 and 32. The shortest, read as the main page, no longer scrolls. Whether both boxes are still large enough is for Edwin to say.
- **Checked on the Mac, 2026-12-23:** 866 jest tests in 15 suites, tsc and lint, all without a failure. The README names no size, and TST-0010 now says 4.5 cm. The tablet box is open.
- **Edwin, 2026-12-23, on the size of the two boxes:** "The boxes are great size". What is left of the last box above is a look at whether the main page of Shape tone fits without "▼ More below".

## Close-out, 2026-12-24
[[TST-0010-The-Sample-From-Your-Own-Drawing-On-Device]] was walked on the walk on build 1.0.27, 2026-12-24.
