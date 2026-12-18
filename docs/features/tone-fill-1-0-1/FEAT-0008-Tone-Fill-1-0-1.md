---
type: "[[feature]]"
id: FEAT-0008
title: "Tone Fill 1.0.1: a faster Edge tone on long lines and a tag that names each fill"
status: backlog
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can we close the other features as well?\""]
goal: "In Tone Fill 1.0.1, the Edge tone screen keeps answering taps while it works out the tone beside a long line, and it finishes sooner. Every mark a new fill draws says which fill it belongs to and whether it is tone or background."
requirements: []
tasks: ["[[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[FEAT-0003-Edge-Tone]]", "[[FEAT-0007-First-Public-Release]]", "[[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]", "[[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]", "[[REL-0001-v1.0.0]]", "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"]
---

# Tone Fill 1.0.1: a faster Edge tone on long lines and a tag that names each fill

## Goal
In Tone Fill 1.0.1, the Edge tone screen keeps answering taps while it works out the tone beside a long line, and it finishes sooner. Every mark a new fill draws says which fill it belongs to and whether it is tone or background.

This feature is the home of the 1.0.1 work. It was made on 2026-12-17 so that [[FEAT-0001-Tone-Fill-First-Version]] can close: FEAT-0001 held [[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]], which is planned for 1.0.1, and could not reach done while it held it. Edwin's request that led to this is in `source`.

## Scope
In scope:
- **A tag on every mark:** [[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]]. A new mark carries `tf1`, an id for its fill, and its part (`shape`, `edge` or `background`). Tone drawn by 1.0.0 and earlier keeps the old text `tone-fill`, and Replace still removes it.
- **Edge tone on a long line:** the two fixes listed under Next Actions in [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]. Fix 1: the band beside the line is worked out in slices, and each slice gives the screen a turn, so taps answer at once and a change of setting stops the old work. Fix 2: the band for the marks and the band for the background are found in one pass, which roughly halves the 58.7 s case. The same fixes make Shape tone's Close gaps and Inner shapes answer at once ([[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]]). No task exists for this work yet.
- The release itself: a build, a release note and the published package, as 1.0.0 was published in [[FEAT-0007-First-Public-Release]].

Out of scope:
- Fix 3 of ISS-0001 (work only on cells near the line), because it changes the band far from the line.
- Keeping the band between changes of setting. ISS-0001 lists it as a question still to answer, not as a fix.
- Removing or replacing one single fill by its tag.
- Saved tones ([[FEAT-0006-Saved-Tones-On-A-Page-Of-The-Note]]).

## Acceptance
- On the Supernote, Edge tone on a line that runs over most of the page answers a tap on ✕ or on a setting within a second while the line above Fill still says "Working out the tone…".
- With Shade White and Background Dark grey on such a line, the band is worked out once, not twice: the `band` time in the device log is about half of the 58.7 s that 1.0.0 took.
- Every mark of a fill made with 1.0.1 carries `tf1|<fill id>|<part>` in its `userData`, with one id for the whole fill.
- Replace removes tone drawn by 1.0.0 and tone drawn by 1.0.1, and leaves alone a line that carries another plugin's tag.
- `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Verification
Not started.

## Findings
- ISS-0001 says the two fixes need their own task, and its handoff of 2026-12-17 puts that task under [[FEAT-0003-Edge-Tone]]. This note names the fixes in Scope but no task has been written for them yet.
- Risk scan, 2026-12-17: no trigger applies. TASK-0045 may copy `src/tag.ts` from Edwin's own Figure Guides plugin, so it adds no new dependency. The fixes change no path, setting or contract. Fix 1 makes no step longer. [[RISK-0001-A-Fill-May-Take-Too-Long]] already covers how long a fill takes.
- 2026-12-18: [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]] plans moving the band and the closed area into a Kotlin module. Fixes (2) and (4) stay here and complement it. Fix (1), the slices, would then help only when the module is missing; whether this feature still builds it is FEAT-0010's open question 1, for Edwin. This feature's scope is unchanged until he answers.
- Impact analysis, 2026-12-17: the project has no `REQ-*` notes, so nothing can conflict with one. TASK-0045 touches Replace, and it already lists the rules it must keep from [[TASK-0008-Replace-Removes-Only-Tone-The-Plugin-Drew]], [[TASK-0011-Replace-Uses-The-Old-Rule-On-A-Separate-Tone-Layer]] and [[TASK-0032-Tone-Fill-Renamed-Shape-Tone]].

## Open questions
1. Does the task for the ISS-0001 fixes go under this feature or under [[FEAT-0003-Edge-Tone]]? ISS-0001's handoff says FEAT-0003. Under this feature, all of 1.0.1 would sit in one place and FEAT-0003 could close separately.
2. Which tablet checks must pass before 1.0.1 is published, and does the release need its own acceptance check, as 1.0.0 had [[TST-0006-Install-Published-Release-On-Device]]?

## Links
- Tasks: [[TASK-0045-A-Tag-That-Names-The-Fill-And-The-Part]]
- Issue: [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]
- Plan: `plan/PLAN.md`
