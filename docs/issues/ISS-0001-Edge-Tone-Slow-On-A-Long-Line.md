---
type: "[[issue]]"
id: ISS-0001
title: "Edge tone shows Working out the tone for up to a minute on a long line"
status: open
phase:
owner: unassigned
created: 2026-12-15
updated: "2026-12-18"
source: []
reported_by: "user:Edwin"
question: ""
severity: medium
component: "src/tone.ts edgeBandOf; App.tsx Edge tone screen"
parent: "[[FEAT-0008-Tone-Fill-1-0-1]]"
related: ["[[FEAT-0003-Edge-Tone]]", "[[FEAT-0007-First-Public-Release]]", "[[TST-0002-Tone-Fill-On-Device]]", "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"]
tests: ["[[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]]", "[[TST-0002-Tone-Fill-On-Device]]"]
---

# Edge tone shows "Working out the tone…" for up to a minute on a long line

## Problem
On a line that runs over most of the page, the Edge tone screen shows "Working out the tone…" with Fill greyed out for 30 to 60 seconds, and nothing says it is still working. Edwin took it for a stuck screen. While the work runs, the screen does not answer taps; a tap made then is carried out when the work ends, so a tap on ✕ closes the screen a minute later. The time goes into finding the band beside the line (`edgeBandOf` in `src/tone.ts`), on the tablet; it grows with the size of the area the line spans.

> [!quote] As reported — 2026-12-15 (user:Edwin)
> Is the edge tone screen stuck?

> [!quote] As reported — 2026-12-15 (user:Edwin)
> That doesn't make any sense, to make this slow to simply show some stastistics?

What the minute is spent on (read from the code, 2026-12-15): the screen works out the band, and the marks in it, before Fill is tapped, so the line above Fill can give the count and the time, and Fill then draws those same marks without working them out again (`fillStateOf` in `src/plan.ts`). The band is worked out again whenever the light, Shadow, Width, Close gaps, the shade, or whether the background is drawn under the ink changes (`workReads`, case 'band'); setting Shade White with Background Dark grey is such a change. So the work is the fill's own, not only for the statistics, but it makes the screen wait a minute before anything is drawn, and repeats for those changes.

## Repro
1. On build 1.0.0, draw one open curved line from the top of the page to the bottom (about 1134 × 1949 px, 1594 points).
2. Lasso it and tap "Edge tone". Change settings on the Tone and Shadow pages.

## Expected
The line above Fill gives the count and time within a few seconds, or the screen says how far it has got.

## Actual
The band took 29.5 s when the screen opened, and 58.7 s again after a change of settings. Then the screen closed by itself, 0.4 s after the work ended, through the plugin's own close call (`closePluginView` in `src/supernote.ts`, the ✕ button's path): most likely a tap on ✕ made during the wait. Edwin: "It cancelled out could it because the selection is quite long?" Reopening the screen starts the work again.

## Evidence
- logcat, 2026-12-15: `21:45:16 TFTIME lasso: 1 outline lines, 1594 points`; `21:45:45 TFTIME screen: band 29497 ms`; `21:47:52 TFTIME screen: band 58711 ms`; `21:47:56 band's share 4029 ms`; `21:47:57.347 PluginApp closePluginView state:start`. The screen read "Found 1 line, 1134 × 1949 px." and "Working out the tone…".
- On the Mac the speed test for the band of a 600 × 600 px outline takes well under a second (`__tests__/tone.test.ts`).

## Measured on the Mac (2026-12-15, a helper, no code changed)
- The band for a similar page-long line (1594 points, 1134 × 1949 px) takes 176 ms on the Mac, and 94 ms for a line a quarter of the page long. The tablet's 29.5 s is about 170 times the Mac's time.
- The work runs over every cell of the line's bounding grid, 602,276 cells of 2 px, of which 14 % end up in the band. Half the time goes into the sweeps that find each cell's nearest piece of line (about 12 million steps), a fifth into finding enclosed areas (`findInside`), and a seventh into the share of each cell.
- The 58.7 s case worked out the band twice: once for the marks and once for the background's own band, because White marks and a Dark grey background follow different rules at the ink (`backgroundUnderInk`).
- The screen cannot answer taps meanwhile because the band is one call: `runInTurns` in `App.tsx` gives each piece of work its own turn, but the band is a single piece.
- Fixes, ranked: (1) work out the band in slices that each give the screen a turn, so taps answer at once and a change of setting stops the old work; the band itself does not change. (2) Find the marks' and the background's band in one pass, since they differ only at the ink; this halves the 58.7 s case. (3) Work only on cells near the line; a quick try gave about 25 % on the Mac, and it changes the band far from the line.

- Shape tone has the same fault, smaller, measured 2026-12-17 in [[TST-0002-Tone-Fill-On-Device]] step 35 (build 1.0.0). On the main screen every tap on Close gaps or Inner shapes finds the closed area again (`screen: area`), 1.6 to 2.7 s on an outline a third of the page wide (872 points). The area is one piece of work, so a tap made meanwhile turns black only when it ends: Edwin, "choices turned black lateish"; six taps took 9.7 s to their result. Going back to a choice already tried (Off after Small) works the area out again, because the screen keeps only the latest area.
- Fixes this adds: fix (1) covers the area as well as the band; and (4) keep the areas and bands already worked out in this opening, by their settings, so going back to a choice is instant.

## Next Actions

Handoff, 2026-12-18 (22:50): every 1.0.1 code task is built and committed: TASK-0045, 0051 to 0054, 0057 to 0062 (last code commit 1b93ca5, CI green). Build 1.0.1 (versionCode 20), with the one-time native comparison on, is in MyStyle on the tablet. Next, TASK-0064: Edwin installs it and walks TST-0002 steps 54 to 57, TST-0007 and TST-0008; the live log copy runs as background task bf37o9f19 into the scratchpad file tf101-logcat.txt. Then the results go into each check's Evidence, the comparison comes out (build 1.0.2 is the release candidate), and the three features get their reviews.

Handoff, 2026-12-18 (17:18): FEAT-0010 is filed (backlog, commit 5e02df7): Edge tone's band and Shape tone's closed area move into a Kotlin module shipped as `app.npk`, the route Perspective Guides proved on the tablet. Its tasks are TASK-0051 to TASK-0056, its tablet check TST-0007, its risk RISK-0004. Asked Edwin, unanswered: put FEAT-0010 in 1.0.1 with this issue's fixes (2) and (4) and drop fix (1), or ship fixes (1), (2) and (4) in JavaScript first. Recommended: the first.

Handoff, 2026-12-18 (16:57): Edwin asked how much faster native code would be. Measured on the Mac with the band of a page-long line (1594 points): Node with its JIT 0.18 s, Node without its JIT 1.43 s, Hermes (the tablet's engine, no JIT) 1.03 s, Hermes with bytecode compiled ahead of time also 1.03 s; the tablet took 29.5 s. So the tablet's processor costs about 29 times and Hermes about 6 times. Native code would cut the band to about 4 to 5 s, perhaps 2 s using all four cores, and would barely change a fill, where the Supernote's own writing of the marks takes about 96 % of the time. Perspective Guides already ships a Kotlin module this way, as `app.npk`, and it loads on the tablet (its CHG-20261218-Native-Template-Decode: 25.3 s in JavaScript, 0.57 s native, package 0.68 MB). The gain on the tablet may be larger than the Mac suggests, since an interpreter suffers more on the tablet's simple cores; only a probe on the tablet can say. Recommended to Edwin: this issue's fixes (1), (2) and (4) under FEAT-0008 first, native code only if still too slow. Asked Edwin, 17:01, unanswered: whether to file a probe task under FEAT-0008 that moves only the band's nearest-line sweeps to Kotlin, with the JavaScript as fallback, and times the long line on the tablet. Nothing in the code changed; the scripts are in the session scratchpad, not kept. This paragraph is not committed, because another session's uncommitted FEAT-0009 work is in the tree.

Handoff, 2026-12-17 (15:40): FEAT-0005 is `done` after review round 2 (approved); its round-one finding, a tap counted twice in the device log, was fixed by TASK-0050, which is in the code but not yet in a build. Its criterion 7 (a tap answers at once) is cut to 1.0.1 with this issue and ISS-0002. Next: this issue's fixes under FEAT-0008 (1.0.1).

Handoff, 2026-12-17 (15:15): FEAT-0001 is `done`: its independent review needed two rounds and ended approved, and the round-one fixes were tests and note text only (TASK-0049). Shape tone's late answers on Close gaps and Inner shapes are now filed as their own issue, [[ISS-0002-Shape-Tone-Choices-Answer-Late-On-The-Main-Screen]], fixed by this issue's fixes (1) and (4). Next: FEAT-0005's review round 2, then this issue's fixes under FEAT-0008 (1.0.1).

Handoff, 2026-12-17 (14:45): TST-0002's tablet steps are all run. Steps 13, 47 and 26 passed after the 14:36 handoff; only step 35 failed in part, which is this issue's fault in Shape tone (fix (4) above). The results are in TST-0002's Evidence. The live tablet log copy ended when the tablet restarted. Next: FEAT-0001's independent review, then FEAT-0005 round 2; this issue's fixes are planned under FEAT-0008 (1.0.1).

Handoff, 2026-12-17 (14:36): TST-0002 on the tablet. Steps 10, 12, 19, 20, 22 and 32 passed. Step 35 failed in part: on Shape tone's main screen, Close gaps and Inner shapes answer late, because each tap finds the closed area again in 1.6 to 2.7 s; that is this issue's fault in Shape tone, recorded above with fix (4). The step results are in TST-0002's Evidence. Next: steps 13 (icons, Edwin is opening the lasso menu for a screenshot), 47 (Battery page) and 26 (restart, last). The live tablet log copy, background task b9wfwrrf3, still runs; it ends when the tablet restarts.

Handoff, 2026-12-17 (13:42): FEAT-0003 (Edge tone) and FEAT-0004 (Shadows and the light) passed their independent review, round 1, approved, and are `done`. The reviewers' fixes are TASK-0047 and TASK-0048 (tests only). TST-0004 and TST-0005 are `active`. Next: TST-0002's remaining tablet steps (10, 12, 13, 19, 20, 22, 26, 32, 35, 47), then FEAT-0001's review. The live tablet log copy, background task b9wfwrrf3, still runs.

Handoff, 2026-12-17 (13:18): Edwin settled the Nomad question: a page may scroll on a smaller screen ("I don't mind if it scrolls on a nomad"). Supernote's plugin documentation has no UI guidelines; what it does say, the A5 X2 measured over USB, and that rule are now supernote-plugins-common REF-0009 (commits d07f853 and the one after, not pushed: that repo has no remote). All four plugins already meet it. Next: the independent reviews of FEAT-0003 and FEAT-0004, then TST-0002's remaining tablet steps.

Handoff, 2026-12-17 (13:09): TST-0004 step 7 and TST-0005 step 16 passed on Edwin's A5 X2. FEAT-0003 and FEAT-0004 have no acceptance line left waiting on the tablet; their independent reviews are next. Edwin pointed out that a Nomad's smaller screen is not checked. Measured from the screenshots, Edge tone's Tone page and Shape tone's Shading page would most likely scroll on a Nomad. Open question for Edwin: must the pages fit without scrolling on a Nomad too (then a layout task under FEAT-0008), or is "▼ More below" enough on smaller screens? Still left on the tablet: TST-0002 steps 10, 12, 13, 19, 20, 22, 26, 32, 35 and 47. The live tablet log copy, background task b9wfwrrf3, still runs.

Handoff, 2026-12-17 (12:56): Edwin is running TST-0005 step 16 and has Shape tone's Shading page open. That page shows 75 lines and about 17 s, which matches the estimate. The cockpit cannot record the run, because TST-0005 has a `command:`. Edwin was asked to say whether any of the three pages shows "▼ More below". When he answers, write the result into TST-0005's Evidence and tick the step 16 lines on FEAT-0003 and FEAT-0004. The live tablet log copy, background task b9wfwrrf3, still runs.

Handoff, 2026-12-17 (12:00): TST-0004 step 7 passed (Edwin). The Along fill drew 79 bent lines as polygons, and the device took them, in 14.4 s against an estimate of 17.2 s. The counts and times are in TST-0004's Evidence, and FEAT-0003's pattern line is ticked (ee93367). FEAT-0003 now waits only on TST-0005 step 16. The cockpit refused Edwin's "Record run" because TST-0004 has a `command:` (ADR-0038). Offered, not done: let the cockpit record a run of the hand steps as a log entry without a status. Until then, hand-step verdicts are written into the notes in this session. The live tablet log copy, background task b9wfwrrf3, still runs.

Handoff, 2026-12-17 (11:35): Edwin ran TST-0004 step 7 and will mark the run passed. The tablet's log held only the last fill, because it keeps about the last minute or two. That fill was Layered: 220 of 220 lines, 25.9 s against an estimate of 28.2 s, nothing asleep. The Along fill's time, and whether the device refused its polygons (which decides `BENT_LINE_AS`), were lost. Edwin was asked for one more Along fill with Replace. A live copy of the tablet log now runs on the Mac as background task b9wfwrrf3, writing to the session's tasks folder; stop it by its task id when device testing ends.

Handoff, 2026-12-17 (11:27): Edwin asked whether the timings and counts are logged, for TST-0004 in particular. Every fill writes its counts and times to the tablet's log on `TFTIME` lines. That log is a rolling buffer, and on 2026-12-17 it held no Tone Fill lines, so it has to be read with adb soon after the steps are run. Offered, not done: reword TST-0004 step 7 so Edwin no longer times the Along fill or notes the counts, which are read from the log instead. Nothing in this issue changed.

Handoff, 2026-12-17 (11:12): at Edwin's request, the stuck worker cards are filed in project-os-cockpit as ISS-0333 (triage), commit 66b09a69, not pushed. A web-fetch helper reproduces the problem: its tool calls reach the cockpit, but no SubagentStart or SubagentStop does, and only SubagentStop takes a helper off its card. Nothing in this issue changed; its fixes are still planned under FEAT-0008.

Handoff, 2026-12-17 (11:05): Edwin's card answer asked for the idle sessions to be closed as well. 17 idle Claude sessions were stopped by pid with SIGTERM, each after `ps` matched its start time to `~/.claude/sessions/<pid>.json`. Their last real turns ended between 14 November and 16 December. 19 cockpit terminals left with an empty shell were closed with `tmux kill-session`. Two stayed open: this session, and the supernote-perspective-guides session (pid 73157), because it launched a background session that was busy. Every session can be reopened with `claude --resume`. The man-on-spacehopper card stays live until about 11:10, because the cleanup's own stop message counted as activity and the cockpit waits ten minutes after the last one.

Handoff, 2026-12-17 (11:00): Edwin asked to remove the leftover cockpit workers. The cockpit was showing 36 helper agents as still working, in 10 projects, though they had finished between 20 November and 16 December. Each was cleared by sending its sidecar the SubagentStop message Claude Code would have sent, marked with `_cockpit_plugin`, because the cockpit drops unmarked messages for sessions its plugin has claimed. Nothing was killed. Every session the cockpit lists as live still has a running Claude process. Two older sessions in the parent `~/Dev/repos` folder were left running, pending Edwin. Not yet filed: an issue in project-os-cockpit on why those stop messages never cleared the cards. Nothing in this issue changed; its fixes are still planned under FEAT-0008.
- **Handoff, 2026-12-17 (fifth):** Edwin: "yes, fix the hand_steps count in the cockpit", then "We need this supported for all the current projects." Done: project-os-cockpit commit 80ba2f0a on its main (ISS-0332, TASK-0845 there; not pushed) makes the tests panel, the step runner and the checks card show only `hand_steps` when a test has `command:`. It takes effect after Edwin restarts the cockpit; then Tone Fill's device checks should show 18, 0, 1 and 1 steps. The cockpit's uncommitted work of 2026-12-08 was set aside and put back unchanged. Next is unchanged from the third handoff: the tablet steps, then the reviews of FEAT-0001, 0003 and 0004 and round 2 of FEAT-0005.
- **Handoff, 2026-12-17 (fourth):** Edwin saw the device checks shown with 25, 31 and 90 steps. Cause one, fixed (36cad38): the reason lines under each step were bullets, and the cockpit counted each as a step; they are now quoted lines, so its parser reads 53, 13, 13 and 16. Cause two, open: the cockpit's feature test panel (`scope_tests_payload` in project-os-cockpit `cockpit.py`, `len(manual_test_steps(test.body))`) and its step runner ignore `hand_steps`, so they still show every step rather than 18, 0, 1 and 1; `release-test.py` does honour it. Next: Edwin decides whether that fix is made in the cockpit repo; the tablet steps and feature reviews in the third handoff are unchanged.
- **Handoff, 2026-12-17 (third):** Done: every task of FEAT-0001 to FEAT-0005 is done; FEAT-0002 is done after two approving reviews; TASK-0045 moved to the new FEAT-0008 (Tone Fill 1.0.1); FEAT-0005's review asked for changes, so TST-0002 steps 19 and 35 are back on the hand list (20 tablet steps in all) and an Edge tone preset tap that logs two taps must be fixed in App.tsx (about lines 937-940) before its round 2. Next: Edwin runs or recalls the tablet steps; the features wait on them as follows: FEAT-0001 on TST-0002 steps 12, 20, 22; FEAT-0003 on TST-0004 step 7 and TST-0005 step 16; FEAT-0004 on TST-0005 step 16; FEAT-0005 on TST-0002 steps 13, 19, 35. Then independent reviews of FEAT-0001, 0003 and 0004, and round 2 of FEAT-0005. Note: reviewers that break code to test it must each work in their own copy, because two in the shared checkout edited the same files at once.
- **Handoff, 2026-12-17 (second):** Done today: the four device checks TST-0002 to TST-0005 now run `npm test` and list only 18 tablet steps in `hand_steps` (TASK-0046, with TASK-0014 to 0017 and TASK-0025 done as a result); FEAT-0007 is done after Edwin chose "Record an exception" for the old scratchpad citations (cockpit card 00443445286f) and a round-2 review found it accurate. Next: Edwin reports which of the nine unrecorded tablet steps he has already seen (TST-0002 steps 10, 12, 20, 22, 26, 32, 47; TST-0004 step 7; TST-0005 step 16), then a short tablet session for the rest; then 1.0.1 with this issue's two fixes (a task under FEAT-0003 first) and TASK-0045. Set aside: using `acceptance_exception:` for the history exception, because that field means a feature can never have a check.

2026-12-17, Edwin: "Review features, mark what is done and suggest what is next." Feature review done (commits 3c4a122, 78e7048): boxes that evidence settles were ticked or marked [~], obsolete criteria in FEAT-0001 and FEAT-0004 reworded, TASK-0030 done. Every other task with all boxes settled was refused done by VERIFY-ACCEPTANCE, because TST-0002 to TST-0005 have no ledger verdict. Suggested next, for Edwin to choose: FEAT-0007's exception (cockpit card 00443445286f) then review round 2; a tablet session for TST-0003, TST-0004, TST-0005 and the rest of TST-0002, or excused ledger entries; 1.0.1 with this issue's fixes 1 and 2 and TASK-0045.

2026-12-15, handoff: 1.0.0 is published with this issue as a known issue (Edwin: "Ship, fix in 1.0.1"). No work on the fix has started. Next: write a task under FEAT-0003 for fixes 1 and 2 above (the band worked out in slices that yield, and one pass for both grounds), then hand it to an implementer. Separately, cockpit card 00443445286f (filed under this issue because it is the focus) asks Edwin whether FEAT-0007 closes with an exception for six old commits that cite scratchpad paths; on his answer, record it in FEAT-0007 and run review round 2 with one reviewer.
- [x] Edwin decided on 2026-12-15 (cockpit card 1267643013fa): "Ship, fix in 1.0.1: Publish 1.0.0 now with this as a known issue in the release note; fix it in 1.0.1." It is listed under Known Issues in [[REL-0001-v1.0.0]].
- [ ] In 1.0.1 (planned 2026-12-18, under [[FEAT-0008-Tone-Fill-1-0-1]]): fix (2) is [[TASK-0057-One-Pass-For-The-Marks-Band-And-The-Backgrounds-Band]] and fix (4) is [[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]]. The native band of [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]] runs off the JavaScript thread, so taps answer while it works, and fix (1), the slices, is not built; the assumption is in FEAT-0008, Findings. The tablet check is [[TST-0007-Band-And-Area-Worked-Out-Natively-On-Device]].
- [x] Find which setting changes make the band be worked out again, and whether the band could be kept between them: the settings are those `workReads` names for the 'band' piece in `src/plan.ts`, and keeping the band for choices already tried is [[TASK-0058-Areas-And-Bands-Kept-For-Choices-Already-Tried]].

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-17 (user:edwin)
> FEAT-0007 review: six old commits in the now-public Tone Fill repo have notes citing session scratchpad paths (/private/tmp/claude-502/…), e.g. a script name and the place a host app copy was kept; nothing secret, and the current tree is clean. The acceptance line says no commit may hold such a citation. History can no longer be rewritten. How should FEAT-0007 close?
> → Accept — option 1: Record an exception (Recommended): Write the six commits into acceptance_exception with the reason (harmless paths, history fixed once public); one reviewer re-checks; FEAT-0007 goes to done.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-17 (user:edwin)
> Which leftover workers should I remove? Nothing of the old cockpit is still running: its 20 helper processes stopped with it. This session has no sub-agents still running either. (any number may be chosen)
> → Accept — option 3: Something else: Tell me what the cockpit shows, and where.; Both worker cards without sessions and with stale / idle sessions and also close the idle sessions.
