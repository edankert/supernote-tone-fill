---
type: "[[feature]]"
id: FEAT-0008
title: "Tone Fill 1.0.1: a faster Edge tone and Shape tone, undo for a fill, a tag on each fill, no new layer on a full page, and a full-size back button"
status: done
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-18
source: ["Edwin, 2026-12-17: \"Can we close the other features as well?\"", "Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\""]
goal: "Tone Fill 1.0.1 reaches the tablet as one build: Edge tone and Shape tone keep answering taps while they work out the tone and finish sooner, undo takes a whole fill away, every mark says which fill it belongs to, a full page is never offered a new layer, and the back button is easy to see and to hit."
requirements: []
tasks: ["[[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]]", "[[TASK-0057-One-Pass-For-The-Marks-Band-And-The-Backgrounds-Band]]", "[[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]]", "[[TASK-0059-No-New-Layer-On-A-Full-Page]]", "[[TASK-0060-A-Back-Button-As-Big-As-Close]]", "[[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]]", "[[TASK-0075-Partly-Erased-Lines-Count-As-Part-Of-The-Outline]]", "[[TASK-0076-The-Sample-Answers-Fast-With-Lines-Along-The-Outline]]", "[[TASK-0109-The-Findings-Of-The-1-0-1-Review]]"]
fixes: ["[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]", "[[ISS-0003-New-Layer-Offered-When-The-Page-Has-No-Room]]", "[[ISS-0004-Back-Button-Smaller-Than-Close-And-System-Back]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: "model:claude-opus-5-6 (round 1: two reviewers; round 2: one)"
review_date: "2026-12-28"
review_verdict: "approved"
review_round: 2
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0003-Edge-Tone]]", "[[FEAT-0007-First-Public-Release]]", "[[REL-0001-v1.0.0]]", "[[FEAT-0009-Undo-A-Fill-With-One-Tap]]", "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]", "[[FEAT-0006-Saved-Tones-On-A-Page-Of-The-Note]]"]
---

# Tone Fill 1.0.1: a faster Edge tone and Shape tone, undo for a fill, a tag on each fill, no new layer on a full page, and a full-size back button

## Goal
Tone Fill 1.0.1 reaches the tablet as one build. Edge tone and Shape tone keep answering taps while they work out the tone, and finish sooner. The Supernote's undo takes a whole fill away, in two steps when the fill changed the layer. Every mark says which fill it belongs to. A page that already has five layers is never offered a new one. The back button on the sub-pages is as big as ✕ was. (Since build 1.0.23 the main screen has "Cancel" in place of ✕, [[FEAT-0015-The-Screens-Look-Like-Supernotes-Own-Plugin]].)

This feature is the home of the 1.0.1 work. It was made on 2026-12-17 so that [[FEAT-0001-Tone-Fill-First-Version]] could close. On 2026-12-18 Edwin asked for all of it to be built: "Implement FEAT-0008, 0009 0010 and all the issues." His words are the last entry in `source`. Two other features ship in the same build: [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]] (the band and the area in native code) and [[FEAT-0009-Undo-A-Fill-With-One-Tap]] (undo a fill). The order in which all their tasks are built is in `plan/PLAN.md`, "Implementation order".

## Scope
In scope, in this feature's own tasks:
- **A tag on every mark:** [[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]]. A new mark carries `tf1`, an id for its fill, and its part (`shape`, `edge` or `background`). Tone drawn by 1.0.0 and earlier keeps the old text `tone-fill`, and Replace still removes it.
- **One pass for the marks' band and the background's band:** [[TASK-0057-One-Pass-For-The-Marks-Band-And-The-Backgrounds-Band]], fix (2) of [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]. It halves the 58.7 s case on the JavaScript path and lands before the Kotlin copy of the band.
- **Areas and bands kept for choices already tried:** [[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]], fix (4) of [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]] and half of the fix for [[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]. Going back to a choice already tried in this opening answers at once, as long as it is still kept: the last four areas of Shape tone and the last two bands of Edge tone. So with all three Widths tried, the first is worked out again. A band takes about 15 MB, which is why only two are kept.
- **No new layer on a full page:** [[TASK-0059-No-New-Layer-On-A-Full-Page]], the fix for [[ISS-0003-New-Layer-Offered-When-The-Page-Has-No-Room]].
- **A back button as big as ✕:** [[TASK-0060-A-Back-Button-As-Big-As-Close]], the fix for [[ISS-0004-Back-Button-Smaller-Than-Close-And-System-Back]].
- **Partly erased lines count as outline:** [[TASK-0075-Partly-Erased-Lines-Count-As-Part-Of-The-Outline]], added on 2026-12-22 after Shape tone told Edwin that a closed rectangle had a gap.
- **A fast sample with lines that follow the outline:** [[TASK-0076-The-Sample-Answers-Fast-With-Lines-Along-The-Outline]], added on 2026-12-22 after a tap took 7 to 14 seconds on Edwin's rectangle.
- **The tablet sitting:** [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]], one build with all of the above and the two other features, walked by Edwin.

In scope, as a later step and not a task of this round:
- **The release itself:** the version, a release note, the GitHub release and the InkHub upload, by the same steps as 1.0.0 ([[FEAT-0007-First-Public-Release]]). The main session builds and installs 1.0.1 for Edwin's checks; publishing waits for Edwin.

Out of scope:
- **Fix (1) of ISS-0001, the band worked out in slices.** Dropped: with the native module the work runs off the JavaScript thread, so taps answer meanwhile (Findings, 2026-12-18).
- Fix (3) of ISS-0001 (work only on cells near the line), because it changes the band far from the line.
- Removing or replacing one single fill by its tag.
- Saved tones ([[FEAT-0006-Saved-Tones-On-A-Page-Of-The-Note]]), parked by Edwin on 2026-12-18.

## Acceptance
- **Taps answer while the tone is worked out.** On the Supernote, Edge tone on a line that runs over most of the page answers a tap on "Cancel" or on a setting within a second while the band under the title bar still says "Working out the tone…". This rests on the native module of [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]], which works on its own thread ([[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]], step 3).
- **On the fallback path** (the module missing or failing, which the log names "native unavailable"), the screen works the band out in JavaScript as in 1.0.0. A tap then waits until the band is done, as in 1.0.0, up to about 30 s on a page-long line. No build ships without the module, because the build stops when the module is missing ([[TASK-0051-A-Small-Native-Package-In-The-Build]]).
- **One pass.** With Shade White and Background Dark grey on such a line, the band is worked out once, not twice: a jest test shows both bands equal to two separate calls, and on the tablet the band takes about as long as without a background ([[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]], step 4).
- **Choices already tried.** On Shape tone, Close gaps Small, then Off, then Small again: the third tap's choice turns black at once, and the log shows a kept area, not a new one ([[TST-0002-Tone-Fill-On-Device]], step 57).
- **The tag.** Every mark of a fill made with 1.0.1 carries `tf1|<fill id>|<part>` in its `userData`, with one id for the whole fill. Replace removes tone drawn by 1.0.0 and by 1.0.1, and leaves alone a line that carries another plugin's tag ([[TST-0002-Tone-Fill-On-Device]], step 56).
- **A full page.** On a page with five layers, the Layer row starts on a layer the page has, "+ New layer" is greyed out with a sentence saying why, and Fill draws ([[TST-0002-Tone-Fill-On-Device]], step 54).
- **The back button.** On the Tone page, ‹ is about as big as the Supernote's own back icon ([[TST-0002-Tone-Fill-On-Device]], step 55). Build 1.0.1 drew it as big as ✕ was; since 1.0.23 it comes from the shared title bar, drawn after the Supernote's own.
- `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Verification
The device checks are [[TST-0002-Tone-Fill-On-Device]] steps 54 to 57, [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]] and [[TST-0008-Undo-A-Fill-On-Device]], walked in [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]].

- **A full page and choices already tried** (steps 54 and 57): passed on 2026-12-24 with build 1.0.27.
- **The tag** (step 56): a Replace over a fill with a background removed all 343 marks of that fill on 2026-12-28, build 1.0.29. Replace over tone drawn by 1.0.0 was not tried on the tablet; Edwin accepted that on 2026-12-28. The unit tests cover the old tag.
- **The back button** (step 55): passed on Edwin's word of 2026-12-19, "The back arrow looks good for all additional pages". No screenshot was measured. By the numbers in `src/Look.tsx` the ‹ is about 13 × 25 layout units. The Supernote's own back icon is 14 × 24.5, measured on its Sticker page on 2026-12-23 (supernote-plugins-common, REF-0008).
- **Taps while the tone is worked out:** a tap on a setting held in the walk ([[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]). A tap on "Cancel" at that moment closed the screen 0.09 s after the lift, on build 1.0.31 on 2026-12-28.

The full run of 2026-12-28 is the last line of [[TST-0001-Unit-Tests]]: 22 suites and 1108 tests, 0 failed, with `npx tsc --noEmit` and `npm run lint` clean.

## Review
**Round 1, 2026-12-28, on c624ef3: changes requested.** By two reviewers in a clean context (`model:claude-opus-5-6`), each with their own copy of the code. Neither found a fault in what is drawn, kept, read or removed.

| Claim | Verdict | What follows |
| --- | --- | --- |
| Going back to any choice already tried answers at once | refuted: Edge tone keeps two bands and Shape tone four areas | The Scope says so now |
| [[TST-0001-Unit-Tests]] fails when a full page is offered a new layer again | refuted for the Layer page itself; holds for the rules behind it | A test on the real screen, [[TASK-0109-The-Findings-Of-The-1-0-1-Review]] |
| A tap on "Cancel" answers while the tone is worked out | not checked | Tried on build 1.0.31 the same day: the screen closed 0.09 s after the tap |
| ‹ is about as big as the Supernote's own back icon | not checked: no size was recorded here | The sizes are under Verification now, from the code and an earlier measurement |
| On the tablet the band takes no longer with a background | not checked: the log of the walk was not read for it | A test counts one search for both bands. On 1.0.31 the band took 584 ms without and 578 ms with a background, on a 941-point line ([[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]) |
| Every other criterion, scope line and issue | holds | |

What was tried, in short: fills drawn in five ways all had the right tag and one id. Replace over new, old and other plugins' tags removed only Tone Fill's. A page that became full after opening got no marks and no new layer. In 1,280 bands and 135 areas the shared search gave the same cells as two searches. In 3,052 single changes of a setting no kept answer belonged to other settings.

**Round 2, 2026-12-28, on 933861d: approved.** One reviewer in a clean context (`model:claude-opus-5-6`) read the corrected sentence against the code, and broke the Layer page in three ways. The new test failed each time.

## Findings
- **2026-12-18, the release scope (assumption, recorded here because Edwin did not answer the question itself).** [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]] asked whether 1.0.1 waits for native code and drops fix (1), or ships fixes (1), (2) and (4) in JavaScript first. Edwin did not answer it directly. His request "Implement FEAT-0008, 0009 0010 and all the issues" is read as taking the recommendation: FEAT-0010 goes into 1.0.1 with fixes (2) and (4), and fix (1), the slices, is not built. The reason: the module runs on its own thread, so the screen answers taps while it works, which is what the slices were for. They would help only on the fallback path, when the module is missing, and the build cannot ship without it. If Edwin wants the slices after all, they become a task of their own here.
- **2026-12-18, where the fixes go.** The tasks for ISS-0001's fixes (2) and (4), and for ISS-0003 and ISS-0004, are under this feature, not under [[FEAT-0003-Edge-Tone]], which is done. This answers the old open question 1.
- Risk scan, 2026-12-17, for TASK-0045 and the fixes: no trigger applies. TASK-0045 may copy `src/tag.ts` from Edwin's own Figure Guides plugin, so it adds no new dependency. The fixes change no path, setting or contract.
- Risk scan, 2026-12-18, for the new tasks: [[TASK-0057-One-Pass-For-The-Marks-Band-And-The-Backgrounds-Band]], [[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]], [[TASK-0059-No-New-Layer-On-A-Full-Page]] and [[TASK-0060-A-Back-Button-As-Big-As-Close]] trigger nothing: no new dependency, setting, path or exposure. [[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]] keeps more in memory while the screen is open; it caps how many bands it keeps. The two other features have their own scans: [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]] (every trigger, [[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]) and [[FEAT-0009-Undo-A-Fill-With-One-Tap]] ([[RISK-0005-A-Fill-Drawn-As-A-Sticker-Can-Take-Away-The-Wrong-Strokes]]).
- Impact analysis, 2026-12-17 and 2026-12-18: the project has no `REQ-*` or `ADR-*` notes, so nothing can conflict with one. TASK-0045 touches Replace, and it lists the rules it must keep from [[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]], [[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]] and [[TASK-0032-Tone-Fill-Renamed-Shape-Tone]]. The three features share `App.tsx`, `src/tone.ts`, `src/plan.ts` and `src/supernote.ts`; that is why one implementer works at a time, in the order of `plan/PLAN.md`.

## Open questions
1. Which tablet checks must pass before 1.0.1 is published, and does the release need its own check, as 1.0.0 had [[TST-0006-Install-Published-Release-On-Device]]? Default until Edwin says otherwise: the checks walked in [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]] must pass, and TST-0006 is walked again on the published package. This blocks nothing before publishing.

## Links
- Plan: `plan/PLAN.md`
- Tasks: [[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]], [[TASK-0057-One-Pass-For-The-Marks-Band-And-The-Backgrounds-Band]], [[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]], [[TASK-0059-No-New-Layer-On-A-Full-Page]], [[TASK-0060-A-Back-Button-As-Big-As-Close]], [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]]
- Issues: [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]], [[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]], [[ISS-0003-New-Layer-Offered-When-The-Page-Has-No-Room]], [[ISS-0004-Back-Button-Smaller-Than-Close-And-System-Back]]
- Shipped in the same build: [[FEAT-0009-Undo-A-Fill-With-One-Tap]], [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]
