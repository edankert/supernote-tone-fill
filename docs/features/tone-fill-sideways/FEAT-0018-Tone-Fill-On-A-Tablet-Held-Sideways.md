---
type: "[[feature]]"
id: FEAT-0018
title: "Tone Fill works on a tablet held sideways"
status: done
phase:
owner: user:edwin
reviewed_by: "round 1: two independent-reviewer sessions; round 2: one (all claude-opus-5-6), clean context"
review_date: "2026-12-30"
review_verdict: "approved"
acceptance_exception: "Edwin tried build 1.1.2 sideways on the Manta on 2026-12-30: \"done, all checked and they all work\". The steps are in TASK-0121."
created: 2026-12-30
updated: "2026-12-30"
source: ["Edwin, 2026-12-30, said in the Comic Panels session, read in REF-0009 of supernote-plugins-common: \"We need to support both orientations\" and \"Also the settings pages all need to support landscape as well. (which means that more will need to support the more below message)\""]
goal: "Someone who holds the tablet sideways can reach every setting of Tone Fill, and a fill fits their page."
requirements: []
tasks: ["[[TASK-0117-Check-And-Mend-The-Pages-On-A-Tablet-Held-Sideways]]", "[[TASK-0118-Every-List-Stands-At-The-Right-Place]]", "[[TASK-0119-The-Drop-Down-Opens-At-The-Chosen-Value]]", "[[TASK-0122-A-Tiny-Fill-Is-Never-Made-Larger-On-A-Guess]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
related: ["[[FEAT-0017-Tone-Fill-On-A-Nomad-And-An-A5X]]", "[[TASK-0116-The-More-Below-Bar-Has-Bold-Text-In-The-Middle]]"]
---

# Tone Fill works on a tablet held sideways

## Goal
Someone who turns the tablet on its side can use every page of Tone Fill, on a Manta, an A5X and a Nomad. [[FEAT-0017-Tone-Fill-On-A-Nomad-And-An-A5X]] checked these tablets upright only, because sideways was not wanted then. Edwin changed that on 2026-12-30, for all the plugins.

## Scope
- [[TASK-0117-Check-And-Mend-The-Pages-On-A-Tablet-Held-Sideways]]: lay out every page in the three windows turned sideways, and mend what cannot be reached or used.
- [[TASK-0118-Every-List-Stands-At-The-Right-Place]]: every page opens at its top, and going back shows the page before where it was left.
- [[TASK-0119-The-Drop-Down-Opens-At-The-Chosen-Value]]: an open drop-down list shows the chosen value, and closes when the tablet is turned.
- [[TASK-0121-Tone-Lands-Right-However-Note-And-Tablet-Are-Held]]: a fill has its right size and place, however the note and the tablet are held.

Out of scope: another arrangement of a page, such as the sample beside the rows. Edwin put that off to a later release on 2026-12-30 ([[FEAT-0019-A-Sideways-Layout-With-The-Sample-Beside-The-Rows]]).

## Acceptance
- [x] In windows of 1365 × 1024 (Manta), 1325 × 994 (A5X) and 998 × 749 units (Nomad), every row of every page can be reached, and nothing passes the right edge or lies over something else.
- [x] A tablet that is turned while the plugin is loaded still gets whole pages, both ways round.
- [x] A fill on a page of 2560 × 1920 and of 1872 × 1404 pixels is worked out from that page's own size.
- [x] Upright, no page is laid out differently than before.
- [x] A page opened from a row starts at its top, and going back shows the page before where the user left it.
- [x] An open drop-down list shows the chosen value, and closes when the tablet is turned.
- [x] A fill has its right size and place, however the note and the tablet are held ([[TASK-0121-Tone-Lands-Right-However-Note-And-Tablet-Are-Held]]).
- [x] Edwin has used Tone Fill sideways on the Manta: "done, all checked and they all work" (2026-12-30). Build 1.1.2, with the repair of [[TASK-0121-Tone-Lands-Right-However-Note-And-Tablet-Are-Held]], was used for this.

## Verification
- `npm test`, 2026-12-30, after [[TASK-0122-A-Tiny-Fill-Is-Never-Made-Larger-On-A-Guess]]: 25 suites and 1427 tests, 0 failed. The type check and the lint are clean.
- One fault was found and mended: the sample boxes were too large after a Nomad or an A5X was turned from sideways to upright. The heights left for the rows are in [[TASK-0117-Check-And-Mend-The-Pages-On-A-Tablet-Held-Sideways]].
- Going back showed the main page at its top; it now shows it where the user left it ([[TASK-0118-Every-List-Stands-At-The-Right-Place]]).
- The layout in the tests is an estimate. Edwin went through the pages on the Manta with build 1.1.2, and all of it worked. Nobody has tried an A5X or a Nomad.

## Open
- **One Replace on a sideways note lost its undo.** The tone was right. The cause is not known: [[ISS-0009-Replace-On-A-Sideways-Note-Once-Lost-Its-Undo]].

## Review
Round 1, 2026-12-30, on c4eb28b, two reviewers with a clean context. **Changes requested**, for one narrow fault. The commits also hold the dialog of [[TASK-0120-A-Dialog-Says-When-A-Fill-Went-Wrong]]; no claim covered it, and it was not reviewed.

| Claim | Verdict |
|---|---|
| In the three windows held sideways every row can be reached, and nothing is cut or overlaps | holds, within the test's estimate of the layout |
| A tablet turned while the plugin is loaded still gets whole pages, both ways round | holds: with the old size of the sample boxes 8 tests failed |
| A fill on a page of 2560 × 1920 and of 1872 × 1404 is worked out from that page's own size | holds |
| Upright, no page is laid out differently | holds, by reading the code |
| A page starts at its top, and going back shows the page before where it was left | holds |
| A drop-down list shows the chosen value and closes when the tablet is turned | holds |
| A fill has its right size and place, however note and tablet are held | holds against the stand-in |
| Edwin has used Tone Fill sideways on the Manta | not checked: the reviewers have only the quote in the notes |
| TST-0001 fails when what it guards is broken | holds for the three faults a reviewer put in: the size of a shrunken sticker, marks past the short side, the sample boxes after a turn. Going back and the drop-down list were not tried |
| Without the sticker's size, or the page's, a fill still goes on the page and undo works | holds; undo without the page's size had no test |
| With note and tablet upright a fill makes the same calls with the same numbers as before | holds when the Supernote gives the sticker's size; **refuted** when it does not: a dot under about 4 pixels was made a third larger |

[[TASK-0122-A-Tiny-Fill-Is-Never-Made-Larger-On-A-Guess]] mends the refuted part and adds the missing test. One reviewer could not put faults in, because a hook refused the edit while no task was in focus.

Round 2, 2026-12-30, on 72851fc, one reviewer with a clean context. **Approved.** The refuted claim is fixed: over a million upright cases without the sticker's size gave the same box as before, and so did eight whole fills. The added undo test does not notice when the selection stays open after a fill on a page whose size is not known; a test beside it does. Nothing was tried on a Supernote in the review.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-30 (user:edwin)
> Shall I make a test build with all of this for your Manta?
> → Accept — option 1: Yes, build it and install it when the tablet is connected (proposed)

> [!note] Answered in the bar, asked by agent:claude — 2026-12-30 (user:edwin)
> Shall I build Tone Fill 1.1.2 with the sideways repair and put it on your Manta?
> → Accept — option 1: Yes, build 1.1.2 and install it (proposed)

> [!note] Answered in the bar, asked by agent:claude — 2026-12-30 (user:edwin)
> Shall I push the Tone Fill commits to GitHub once the review is done?
> → Accept — option 1: Yes, push when the review is done (proposed)
