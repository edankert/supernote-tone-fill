---
type: "[[change]]"
id: CHG-20261215-Background-Covers-On-The-Shading-Page
title: "The background's Covers row is now \"Background covers\", the last row of the Shading page, and lists scroll to their end"
status: merged
owner: user:edwin
created: 2026-12-15
updated: 2026-12-15
source: ["Edwin, 2026-12-14, after trying build 0.1.17: \"The covers option is not enabled on the Tone page until you enable shading so, should this not be part of the shading page instead? Also I cannot scroll down fully when covers is on that page.\"", "Edwin, 2026-12-14: \"But it should have a different title then because covers on its own doesn't mean much\""]
commit: "6916d2b"
pr: ""
impacts: []
platforms: []
issues: []
features: ["[[FEAT-0001-Tone-Fill-First-Version]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0038-Background-Covers-On-The-Shading-Page-And-A-List-That-Scrolls-To-Its-End]]", "[[TASK-0037-A-Background-Under-The-Shaded-Part-Only]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]", "[[TST-0001-Unit-Tests]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# The background's Covers row is now "Background covers", the last row of the Shading page, and lists scroll to their end

## Summary
If you used build 0.1.17, the row that puts Shape tone's background under the shaded part only has moved. It left the Tone page, where it was called "Covers", and is now the last row of the Shading page, called "Background covers". Every list on the screen also scrolls until its last row is wholly in view. Build 0.1.18 holds everything of 0.1.17. It is copied to `MyStyle`, and nothing of it has run on the Supernote. The code is commit 6916d2b ([[TASK-0038-Background-Covers-On-The-Shading-Page-And-A-List-That-Scrolls-To-Its-End]]); the version raise to 0.1.18 comes with the close-out.

## What you see in 0.1.18
- **The row.** Shape tone's Shading page ends with "Background covers", under Core, with the choices "Whole shape" and "Shade only". It starts on "Whole shape". The Tone page ends with Background and has no Covers row, so Shape tone's and Edge tone's Tone pages hold the same rows again. A choice saved by build 0.1.17 is read back.
- **When it is greyed out.** When Shading is None, like the other rows of that page, and when no background is drawn (Background None or Pattern Solid). With no background it reads "Needs a Background colour. Choose one on the Tone page." Otherwise it reads "Whole shape: a base colour everywhere. Shade only: just under the shaded part."
- **The main screen.** The Shading row names "Background covers" over "Shade only" when that will be drawn. The Tone row no longer adds ", shade only" after the background's colour.
- **The sample.** The Shading page's sample shows the background as the fill will draw it.
- **Scrolling.** A list reads its position when your finger lifts and when the glide stops. It has 40 px of empty room under its last row, as high as the white band "▼ More below". The band shows only while part of a row lies below the window's bottom edge, so at the end of a list it can cover no row. Lists that fitted before may now scroll by up to 40 px of empty room; the band does not show for that.
- **The device log.** Each drag and each glide that ends writes one line, for example "TFTIME list: content 1234, window 1100, at 134, more below no". After you scroll a list, the log shows whether it reached its end.

What a fill draws did not change.

## Why the lists did not scroll to their end
Edwin could not scroll fully down with the row on the Tone page. The cause was read from the code, not proven on the tablet. The list asks for its scroll position at most every 100 ms, and React Native on Android drops a position inside that time and sends no last one when the scroll stops. After a short scroll the screen could therefore hold an old position and keep the band over the bottom of the list, hiding the lower part of the last row. The Tone page's list was only about 100 px taller than its window, so a short scroll was the usual case.

## What is not yet tried
- Nothing of build 0.1.18 has run on the Supernote. [[TASK-0038-Background-Covers-On-The-Shading-Page-And-A-List-That-Scrolls-To-Its-End]] and [[FEAT-0001-Tone-Fill-First-Version]] stay `doing`.
- Open on the tablet: the row's place, texts and greying; the main screen's summary; the Shading page scrolling to its end with "▼ More below" gone and the last row wholly in view; the "TFTIME list:" lines. These are steps 51 to 53 of [[TST-0002-Tone-Fill-On-Device]].
- Build 0.1.17 did draw a Shape tone fill with "Shade only" on the tablet (2026-12-14, 22:28): 366 of 366 marks, 923 old marks removed, 40.9 s, "asleep 0 ms", grey only under the shaded parts, white dots on it. That is recorded as the fill part of step 51 only.
- Open point for Edwin, not blocking: the name "Background covers" was chosen by the coordinator, and Edwin has not answered it.

## Impact
- Shape tone's Shading page: a last row, "Background covers", that can scroll into view; the page may now scroll to reach it. The plugin has no `SUR-*` surface notes.
- Shape tone's Tone page: the Covers row is gone.
- Shape tone's main screen: the Shading row names "Shade only" when it will be drawn; the Tone row no longer does.
- Every list (main screen, Tone, Shading, Layer pages): empty room under its last row and a position read at the end of a drag or glide.
- No new dependency, permission, environment variable or path. Risk scan: none of the triggers applies. [[RISK-0002-Device-Calls-Not-Yet-Run]] gains one line for the untried row and the scroll fix.

## Verification
- `npx jest --runInBand`: 540 passed, 0 failed (538 before). `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0. Recorded on [[TST-0001-Unit-Tests]].
- Build 0.1.18 (versionCode 18) was made with `npm run build:plugin` and copied with `npm run install:device`; md5 6c55994f2b5fa9dadca3c0e7abbae380 on both sides.

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: updated
- issues: not-applicable
- tests: updated
- workflows: not-applicable
- decisions: not-applicable
- risks: updated
- changes: new
- snapshot: updated

## Follow-ups
- [ ] Edwin tries build 0.1.18 from `MyStyle`, and the coordinator reads the device log over USB afterwards (lines starting `TFTIME`).
- [ ] Edwin answers whether "Background covers" is the right name.
