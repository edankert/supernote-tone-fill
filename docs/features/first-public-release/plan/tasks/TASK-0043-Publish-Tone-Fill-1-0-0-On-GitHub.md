---
type: "[[task]]"
id: TASK-0043
title: "Publish Tone Fill 1.0.0 as a public GitHub repository and release"
status: done
phase:
owner: user:edwin
created: 2026-12-15
updated: 2026-12-15
source: ["Chat, 2026-12-15"]
parent: "[[FEAT-0007-First-Public-Release]]"
effort: "S"
due: ""
depends: ["[[TASK-0039-Nothing-Developer-Only-Reaches-A-User]]", "[[TASK-0040-README-And-Plugin-Description-For-1-0-0]]", "[[TASK-0041-Search-Tree-And-History-For-Private-Material]]", "[[TASK-0042-Run-The-Tests-On-GitHub]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]"]
blocks: ["[[TASK-0044-Upload-Tone-Fill-To-InkHub]]"]
related: ["[[REL-0001-v1.0.0]]", "[[RISK-0003-Private-Material-In-A-Public-Repo]]"]
tests: ["[[TST-0006-Install-Published-Release-On-Device]]"]
---

# Publish Tone Fill 1.0.0 as a public GitHub repository and release

This task puts Tone Fill on GitHub: a public repository and a release v1.0.0 with `ToneFill.snplg` attached, the fallback download beside InkHub. Creating the repository and pushing are outward-facing and cannot be taken back, so they wait for the owner's explicit go.

## Definition of Done
- [x] Open questions 1 to 3 of [[FEAT-0007-First-Public-Release]] (`docs/` published, the device checks, the repository name) are decided, and the answers are recorded. Evidence: the answers on cockpit card d11a7151732a are in the decision record of [[TASK-0039-Nothing-Developer-Only-Reaches-A-User]] and in [[FEAT-0007-First-Public-Release]], "Open questions".
- [x] The device checks are settled as decided in open question 2: run with a result in each check's Evidence, or recorded in [[REL-0001-v1.0.0]] as release exceptions with their reason.
- [x] [[REL-0001-v1.0.0]] is filled in by `tools/skills/release-prep/SKILL.md`: features included, known issues, verification, build, the user-facing text. The open issues were audited (none on 2026-12-15).
- [x] The release build is made with `PLUGIN_VERSION=1.0.0 npm run build:plugin`. `PluginConfig.json` and `package.json` say 1.0.0, `versionCode` is 19 (or one above the last build), and the md5 is in [[REL-0001-v1.0.0]]. The package was searched for local paths and e-mail addresses; none found.
- [x] The 1.0.0 build is installed with `npm run install:device` and the owner has opened the Shape tone screen once on it.
- [~] `bash tools/scripts/validate-docs.sh --as-committed` passes. Not met as written, and cut for this reason: it unpacks HEAD with `git archive`, without `.git`, so it cannot find the day the rule reached this repository and reports six old VERIFY-ACCEPTANCE findings (TASK-0008 to TASK-0013). A shallow clone of HEAD, as CI makes, passes, and CI is green. The defect is in the project-os template's script, not in this repository.
- [x] The owner has given an explicit go to create the repository and push, recorded in this note.
- [x] `gh repo create edankert/supernote-tone-fill --public --source . --remote origin` (or the chosen name) has run, with a one-line description, and `main` is pushed.
- [x] The tag `v1.0.0` is on `main` and pushed, and `gh release create v1.0.0 build/outputs/ToneFill.snplg` has published the release titled "Tone Fill 1.0.0", with the user-facing text from [[REL-0001-v1.0.0]] (no first person, no "you", no other plugin, and the Supernote feature called "straight lines").
- [x] The file downloaded back from the release has the same md5 as the build.
- [x] `python3 tools/scripts/ci-status.py --wait` reports green ([[TASK-0042-Run-The-Tests-On-GitHub]]).
- [x] [[TST-0006-Install-Published-Release-On-Device]] is run from the release page, and [[REL-0001-v1.0.0]] moves to `released` through `tools/skills/release-verification/SKILL.md`. TST-0006 passed on the tablet on 2026-12-15 (ledger entry in `docs/releases/ledgers/WORKING-supernote.json`), and REL-0001 is `released`.

## Steps
- [x] Run `tools/skills/release-prep/SKILL.md` for 1.0.0, platform supernote.
- [x] Build, install, have the owner open the screen.
- [x] Ask the owner for the go. Do not create the repository or push before it.
- [x] Create the repository, push `main` and the tag, create the release, download and compare.
- [x] Wait for CI; run [[TST-0006-Install-Published-Release-On-Device]] with the owner.

## Notes
- 2026-12-15, published: https://github.com/edankert/supernote-tone-fill, tag `v1.0.0` on commit 5bea8ef, release https://github.com/edankert/supernote-tone-fill/releases/tag/v1.0.0 titled "Tone Fill 1.0.0" with `ToneFill.snplg` attached. The file downloaded back from the release has md5 `2030abf883b56a2b376bab6102a541b7`, the same as the build. The pre-push hook ran `npm test` (TST-0001 passing). The first CI run failed one test on Node 20; see [[TASK-0042-Run-The-Tests-On-GitHub]]. After the fix, CI was green on commit 186eeba (run 49665908628). The tag `v1.0.0` stays on 5bea8ef: the fix changed only a test, and the package is the same.
- The go was given on 2026-12-15 (cockpit card 4e006ad4a849). It covers the public repository `edankert/supernote-tone-fill`, the push of `main` and the tag, and the GitHub release "Tone Fill 1.0.0" with its package and the text of REL-0001. After that come the check of the md5 and CI, and the InkHub text and pictures. `validate-docs.sh --as-committed` failed on 2026-12-15 with six VERIFY-ACCEPTANCE errors (TASK-0008 to TASK-0013, TST-0002 not settled). It unpacks HEAD with `git archive`, without `.git`, so the validator cannot find the day the rule reached this repo, and those six notes, finished before it, lose their exemption. A `git clone --depth 1` of HEAD, as GitHub's checkout makes, passes. The defect is in the project-os template's script, not this repo; it is reported to the owner as a follow-up there. Before publishing, three uses of "you" were taken out of the release text in [[REL-0001-v1.0.0]].
- After the first push the history must not be rewritten ([[RISK-0003-Private-Material-In-A-Public-Repo]]).
- After 1.0.0, `npm run build:plugin` without the option goes on raising the last number (1.0.1, 1.0.2).
