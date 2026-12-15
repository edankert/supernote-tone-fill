---
type: "[[task]]"
id: TASK-0039
title: "Check that nothing developer-only reaches a user of 1.0.0"
status: done
phase:
owner: user:edwin
created: 2026-12-15
updated: "2026-12-15"
source: ["Edwin, 2026-12-15: \"let's create a 1.0.0 release and publish it on inkhub, please check the perspectiveguide plugin on how to release these plugins.\""]
parent: "[[FEAT-0007-First-Public-Release]]"
effort: "S"
due: ""
depends: []
blocks: ["[[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]"]
related: ["[[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]]"]
tests: ["[[TST-0001-Unit-Tests]]", "[[TST-0006-Install-Published-Release-On-Device]]"]
---

# Check that nothing developer-only reaches a user of 1.0.0

A Supernote owner who installs 1.0.0 should see the two lasso items and their screens, and nothing built only for testing on Edwin's tablet. Unlike Perspective Guides, this plugin has no probe or inspect screen; this task checks that and fixes what it finds. Lines written to the device log are fine: a user never sees them.

## Definition of Done
- [x] The lasso menu gets exactly two items from `index.js`: "Shape tone" and "Edge tone". No toolbar button is registered. Checked by reading `index.js` and `src/buttons.ts`.
- [x] Every text a screen can show (in `App.tsx` and `src/plan.ts`) was read, and none shows a code id, a load time, a time in ms, a log tag such as "TFTIME", a build number or a test-only message. What was found and what was changed is listed in this note. The estimate "about 40 seconds" and the sleep message are user texts and stay.
- [x] The unregister call for the old "Repeat tone" button (id 101) in `index.js` is kept or removed, and this note says which and why. It writes only to the log.
- [x] The comments that name Edwin (`src/plan.ts`, the comment on the fill time; `src/tone.ts`, "Edwin tunes these on the device") say "the author's Supernote" or similar, or this note records why they stay.
- [x] No code, comment or screen text names another plugin: `rg -n -i "palette|canvas|perspective" App.tsx index.js src __tests__` finds nothing that does. The Supernote feature for straight lines is called "Smart Straight Line" or "straight lines" wherever it is named (CLAUDE.md, "Project-specific notes").
- [x] `npm test`, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` pass.

## Steps
- [x] Read `index.js`, `src/buttons.ts` and the screen modes in `App.tsx`.
- [x] List every string a screen can show (search `src/plan.ts` for the message functions and `App.tsx` for `<Text>`), and look for developer read-outs.
- [x] Make the changes, run the checks.

## Acceptance checks reopened
- None if only comments change. If a screen text changes, [[TST-0002-Tone-Fill-On-Device]] at the screen that shows it.

## Notes
- Assumption: log lines (`logLine`, the "TFTIME" lines) stay; they are how device runs are read, and a user cannot see them.

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-15 (user:edwin)
> 3 questions
> → Accept:
> 1. Tone Fill 1.0.0 on GitHub, as Perspective Guides: what is published, and where? → Whole repo, public (Recommended): edankert/supernote-tone-fill, public, with docs/ (the notes quote your words and name other plugins, as Perspective Guides does). Local paths are removed first. I still ask for your go before creating it and pushing.
> 2. Build 0.1.18 is on the tablet and untried, and no device check of this plugin has a verdict. What must pass before 1.0.0 is published? → Newest steps on 1.0.0 (Recommended): I build 1.0.0 and install it; you run TST-0002 steps 49 to 53 (Edge tone background, Background covers, scrolling to the end). Everything else is recorded as a release exception with your reason, as for Perspective Guides.
> 3. Which pictures go to InkHub (up to six) and at the top of the README? → Tablet and computer (Recommended): Three screenshots from the tablet (a page with Shape tone fills, the Shape tone screen, Edge tone beside lines) and three of the computer-drawn pictures (patterns, flat shading, each area). The README opens with the tablet page. — Also add a cover page like done for the perspective guides.

## Outcome
Every box is ticked and the task is `done` (2026-12-15). [[TST-0006-Install-Published-Release-On-Device]], which covers it, passed on the tablet with the published 1.0.0; its verdict is a `pass` entry in `docs/releases/ledgers/WORKING-supernote.json`.

Nothing developer-only reaches a user, and only two comments changed.
- Lasso menu: `index.js` registers exactly two buttons, "Shape tone" (id 100) and "Edge tone" (id 102), both with `registerButton(2, ['NOTE'], ...)`. No toolbar button (type 1) is registered. `src/buttons.ts` holds only the ids.
- Screen texts: the message constants in `src/plan.ts` and every `<Text>` in `App.tsx` were read. None shows a code id, a load time, a time in ms, "TFTIME", a build number or a test-only message. Those appear only in `loadLine`, `openLine`, `tapLine` and the `fill:` lines, which go to the device log through `logLine`. The only times a user sees are the estimate ("about N seconds") and the sleep sentence ("slept for 6 min 46 s"), both user texts. Changed: nothing.
- Unregister of button 101: kept. It writes only to the log, costs one call at load, and a user who got an earlier 0.1.x build from the author may still hold that button.
- The two comments naming Edwin now say "the author's Supernote" (`src/plan.ts`) and "The author tunes these on the device" (`src/tone.ts`).
- `rg -n -i "palette|canvas|perspective" App.tsx index.js src __tests__` finds nothing. "shape tool" is written nowhere.
- Checks: `npx jest --runInBand` 540 passed, `npx tsc --noEmit` and `npx eslint src App.tsx index.js __tests__` exit 0. One test, "finds the band of a 600 x 600 px outline ... well under a second" (`__tests__/tone.test.ts`, 1000 ms limit), failed once when jest ran with parallel workers on a fresh copy and passes in band; it is timing-sensitive and was not changed.

## Next Actions (handoff)

2026-12-15 22:51, Edwin: "Done". The plugin page shows 1.0.0 with the release md5 (TST-0006 step 4). The tablet log has no Tone Fill run after 22:19, so steps 5 to 7 (one Shape tone fill, one Edge tone fill on the published package) were asked of Edwin again. Then TST-0006 passing, REL-0001 released, close-outs.

2026-12-15, Edwin: "I have done the upload to inkhub". My Hub shows Tone Fill under Review with the title picture as cover (TASK-0044). TST-0006 steps 1, 2 and 8 are done (release md5, the release file in `MyStyle`, repository front page). Next: Edwin runs TST-0006 steps 3 to 7 on the tablet (remove the old Tone Fill, install from `MyStyle`, plugin list entry, Shape tone and Edge tone fills); then REL-0001 to released and the close-outs.

2026-12-15, published on Edwin's go (cockpit card 4e006ad4a849, "Publish now"): https://github.com/edankert/supernote-tone-fill is public, tag `v1.0.0`, release "Tone Fill 1.0.0" with `ToneFill.snplg` (md5 matches the build). CI failed once on Node 20 over one test's recorded values; fixed under TASK-0042, and CI is green on 186eeba. `validate-docs.sh --as-committed` still reports six old VERIFY-ACCEPTANCE errors because it unpacks HEAD without `.git`; a shallow clone, as CI uses, passes (TASK-0043 notes; a fix belongs in the project-os template). Next: Edwin adds the thumbnails and taps Upload on InkHub; then TST-0006, installing from the release page; then REL-0001 to released and the close-outs.

2026-12-15, InkHub form: on Edwin's request ("The upload page is on the screen, feel free to fill in the information") the Upload Item form was filled over adb: Title "Tone Fill", Category Plugins, Subcategory Drawing, License MIT, and the description that TASK-0044 records. Edwin asked "Is it just manga style tone? I thought it was a little more than that?", so the first sentence now names even tone, shading from a chosen light, and shadow beside lines. Six numbered pictures are in `Document/ToneFill-InkHub` on the tablet. Edwin picked the package and ticked Open Source; on his request ("Can you add the github link to the last field?") the link field holds the GitHub URL. Next: Edwin checks the package (`MyStyle/ToneFill.snplg`, md5 `2030abf883b56a2b376bab6102a541b7`), adds the pictures and taps Upload. The GitHub publish (TASK-0043) still waits on his go on cockpit card 4e006ad4a849; the link in the description gives a 404 until then.
- 2026-12-15, 22:17: TST-0002 steps 49 to 53 all passed on 1.0.0 (Edwin, step 53: "There is no scroll on the pages anymore. So, Step 53 is also reviewed."). [[REL-0001-v1.0.0]] is written: the checks done, the release exceptions with Edwin's reason, ISS-0001 as a known issue, and the GitHub release text; nothing in the package changed since abba653. Waiting on Edwin's go (cockpit card 4e006ad4a849) to run TASK-0043: `gh repo create edankert/supernote-tone-fill --public --source . --remote origin`, `bash tools/scripts/validate-docs.sh --as-committed`, push main, tag v1.0.0, `gh release create` with build/outputs/ToneFill.snplg, compare the downloaded md5, `python3 tools/scripts/ci-status.py --wait`. Then TASK-0044 (InkHub text and pictures; Edwin uploads) and TST-0006.
- 2026-12-15, 21:55: Edwin chose "Ship, fix in 1.0.1" for [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]] (now open; listed in [[REL-0001-v1.0.0]] Known Issues and in the README's Limits, 2a3357a). Fixes 1 and 2 of the issue are for 1.0.1. Steps 50 to 53 still wait on Edwin.
- 2026-12-15, 21:53: Edwin: "Step 49 works correctly." Recorded in [[TST-0002-Tone-Fill-On-Device]] (4e47c96). Edwin asked "What is the next step?" and was given step 50; steps 50 to 53 wait on him. The band measurement for [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]] is still running.
- 2026-12-15, 21:51: Edwin: "That doesn't make any sense, to make this slow to simply show some stastistics?" Answered: the screen works out the fill's own marks ahead, and Fill reuses them, but a minute with no answer to taps is wrong. A helper (implementer, measuring only, no code change) is timing where the band's 30 s go on the Mac and ranking fixes; its result goes into [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]]. Next: show Edwin the fixes and let him choose whether the fix goes into 1.0.0. Edwin may carry on with steps 50 to 53 meanwhile.
- 2026-12-15, 21:49: during step 49 Edwin asked "Is the edge tone screen stuck?" and then "It cancelled out could it because the selection is quite long?". His line spanned most of the page; the band took 30 s, then 59 s, the screen answers no taps meanwhile, and a late tap on ✕ most likely closed it. Filed as [[ISS-0001-Edge-Tone-Slow-On-A-Long-Line]] (a0750d7), at triage. Recommended to Edwin: a known issue in 1.0.0, fixed in 1.0.1; his decision is open. Still waiting on his results for TST-0002 steps 49 to 53, with a line a quarter of the page long.
- 2026-12-15, 21:41: Edwin said "Use the current page for shape tones ..."; it is `docs/images/shape-tone-page.png` and opens the README (b4a2b94). It has a small stray mark under the second square of the first row; Edwin was told. Proposed for InkHub (six pictures at most): title, Shape tone page, Edge tone page, Shape tone screen, flat-shading, each-area; patterns.png dropped. Still waiting on Edwin: the results of TST-0002 steps 49 to 53 on 1.0.0. Then REL-0001 with the release exceptions, and his go before `gh repo create`.
- 2026-12-15, 21:19: Edwin said "I have the shape tone screen up"; it is `docs/images/shape-tone-screen.png` (23c2466). Still waiting on Edwin: a page with Shape tone fills (the README's first picture) and the results of TST-0002 steps 49 to 53 on 1.0.0.
- 2026-12-15, 21:16: Edwin said "I have some edge tones on the page". That page is now `docs/images/edge-tone-page.png`, and its three clouds are the title picture's crop (5560155). Still waiting on Edwin: a page with Shape tone fills (the README's first picture), the Shape tone screen, and the results of TST-0002 steps 49 to 53 on 1.0.0.
- 2026-12-15, later: build 1.0.0 (versionCode 19) is in MyStyle on the tablet, md5 2030abf883b56a2b376bab6102a541b7 on both sides (abba653). The title picture is made with a computer-drawn crop (a10788e); `scripts/make-title-picture.py` remakes it from a tablet screenshot. Waiting on Edwin: install 1.0.0, run TST-0002 steps 49 to 53 and report, and put three screens up for screenshots (a page with Shape tone fills, the Shape tone screen, Edge tone beside lines). Then: the screenshots and the title picture's crop, REL-0001 with the release exceptions, and Edwin's go before `gh repo create`.
- 2026-12-15: every box is ticked, but the validator refuses `done` until [[TST-0006-Install-Published-Release-On-Device]] has a result, and that check needs the published 1.0.0. So this task stays `doing` until the release is installed on the tablet. Done so far for FEAT-0007: TASK-0039, TASK-0040 (pictures box open) and TASK-0042 (CI box waits for the push) are committed in 6e5a211; TASK-0041 is done (cc280d5, no history rewrite needed, backup bundle in ~/Dev/backups). Next: Edwin's answers on cockpit card d11a7151732a (what is published on GitHub and under which name; which device checks must pass before 1.0.0; which pictures). Then build with `PLUGIN_VERSION=1.0.0 npm run build:plugin`, fill in REL-0001, and ask Edwin for the go before `gh repo create` and the push (TASK-0043). InkHub (TASK-0044) is Edwin's upload from the tablet. Set aside: building 1.0.0 before his answer, since a later fix would then have to be 1.0.1.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-15 (user:edwin)
> Edge tone takes 30 s on a page-long line (59 s with a background under white marks), and the screen ignores taps meanwhile. What goes into 1.0.0?
> → Accept — option 3: Ship, fix in 1.0.1: Publish 1.0.0 now with this as a known issue in the release note; fix it in 1.0.1.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-15 (user:edwin)
> Tone Fill 1.0.0 is ready to publish (REL-0001). May I create the public repository edankert/supernote-tone-fill, push main with its whole history and docs/, tag v1.0.0 and publish the GitHub release with ToneFill.snplg attached?
> → Accept — option 1: Publish now (Recommended): gh repo create edankert/supernote-tone-fill --public, push main and the tag, release "Tone Fill 1.0.0" with the notes from REL-0001 and the package; then I check its md5, CI, and prepare the InkHub text and pictures for your upload.
