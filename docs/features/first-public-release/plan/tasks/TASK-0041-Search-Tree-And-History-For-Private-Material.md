---
type: "[[task]]"
id: TASK-0041
title: "Search the tree and every commit for private material, and fix the notes that cite scratchpad files"
status: done
phase:
owner: user:edwin
created: 2026-12-15
updated: 2026-12-15
source: ["Edwin, 2026-12-15: \"let's create a 1.0.0 release and publish it on inkhub, please check the perspectiveguide plugin on how to release these plugins.\""]
parent: "[[FEAT-0007-First-Public-Release]]"
effort: "S"
due: ""
depends: ["[[TASK-0039-Nothing-Developer-Only-Reaches-A-User]]", "[[TASK-0040-README-And-Plugin-Description-For-1-0-0]]"]
blocks: ["[[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]"]
related: ["[[RISK-0003-Private-Material-In-A-Public-Repo]]"]
tests: []
---

# Search the tree and every commit for private material, and fix the notes that cite scratchpad files

Anyone who clones the public repository can read every file in every commit. This task searches the working tree and the whole history for private material, fixes what it finds, and rewords the notes that point at files under `/private/tmp` that a public reader cannot open. Nothing is pushed here.

## Definition of Done
- [x] Before any change to the history, a backup exists outside the repository: `git bundle create ~/Dev/backups/supernote-tone-fill-before-publish-<date>.bundle --all`, and its path is in this note. (Make it even if no rewrite turns out to be needed; it costs nothing.)
- [x] The tree and the history were searched, and each finding is fixed or recorded here as harmless: tokens and keys (`ghp_`, `sk-` keys, `PRIVATE KEY`, `password`), `.env` files, chat transcripts (`*.jsonl`), copies of the Supernote's own app (`*.apk`, `*.dex`), `.cockpit/`, paths under `/Users` and `/private/tmp`, e-mail addresses, and `.claude/settings.json`. Commands: `rg` on the tree; `git log --all -p | rg ...` and `git log --all --name-only` on the history.
- [x] `git log --all -- .cockpit` prints nothing and `.cockpit/` is in `.gitignore` (both true on 2026-12-15; confirm).
- [x] The notes that cite scratchpad files say instead that the picture or script was a local working file and was not kept: [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] (two pictures of the icons at 48 px), [[TASK-0030-Reach-Boundary-And-Core-On-The-Straight-And-Round-Fades]] (the script for `flat-shading.png`), [[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]] (the copy of the tablet's host app) and any other note `rg -n '/private/tmp|scratchpad' docs` finds. [[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]] only says a script "stayed in the scratchpad"; it may stay.
- [x] Paths under `/Users` in notes (one found in [[TASK-0004-Run-The-First-Build-On-A-Supernote]], the cockpit command) are reworded or recorded as harmless. Paths inside `tools/` come from the public project-os repository and stay.
- [x] If an old commit holds private material, it is removed from every commit (`git filter-branch --index-filter ...` or `git filter-repo`), the refs under `refs/original/` are deleted, the reflog expired and `git gc --prune=now` run, and notes that cite changed commit ids are updated. If nothing is found, this note says no rewrite was needed.
- [x] `bash tools/scripts/validate-docs.sh` and `npm test` pass.

## Steps
- [x] Commit the work of [[TASK-0039-Nothing-Developer-Only-Reaches-A-User]] and [[TASK-0040-README-And-Plugin-Description-For-1-0-0]] first, so the tree is clean.
- [x] Make the backup bundle.
- [x] Run the searches; record each result here.
- [x] Reword the notes; rewrite the history only if a finding needs it.

## Notes
- No remote exists yet, so a rewrite changes nothing anyone else has. Do it before the first push, never after ([[RISK-0003-Private-Material-In-A-Public-Repo]]).
- The notes name other plugins (Palette, Canvas, Perspective Guides, Figure Guides). Edwin allows that in `docs/` only; it is not private material.
- Perspective Guides' search (its TASK-0035) found Edwin's e-mail in `tools/cockpit/pyproject.toml`, copied from the public project-os repository, and judged it harmless. The same file may be here.

## Outcome

Done on 2026-12-15 at commit 6e5a211 with a clean tree. No history rewrite was needed.

- Backup: `~/Dev/backups/supernote-tone-fill-before-publish-2026-12-15.bundle` (14 MB), made with `git bundle create ~/Dev/backups/supernote-tone-fill-before-publish-2026-12-15.bundle --all`. `git bundle verify` says it records a complete history.
- `.cockpit`: `git log --all -- .cockpit` and `git ls-files .cockpit` print nothing, and `.gitignore` line 81 holds `.cockpit/`.
- File names in every commit: `git log --all --name-only --format= | sort -u | grep -Ei '\.(jsonl|apk|dex|env|keystore|pem|p12|key)$|\.env|\.cockpit|\.claude/settings'` found only `.claude/settings.json` (holds only the project-os hooks, no personal paths), `android/app/debug.keystore` (React Native's public debug key, passwords `android`) and `ios/.xcode.env` (React Native's standard file). No `*.jsonl`, `*.apk`, `*.dex` or `.env`. All harmless.
- Tokens, keys and e-mail in every commit: `git log --all -p | grep -Eo 'ghp_...|sk-...|PRIVATE KEY|[Pp]assword...|<e-mail pattern>'`. No `ghp_` token and no key. The `sk-` hits are the word "risk-mitigation-planning" and similar skill names. `PRIVATE KEY` and `password` appear only in this note's own checklist and in `storePassword 'android'` of the debug keystore settings. The e-mail `edankert@gmail.com` appears once, in `tools/cockpit/pyproject.toml`, copied from the public project-os repository (harmless, as in Perspective Guides). `i@izs.me` is a package author in a lock file. The commits' e-mail addresses are Edwin's GitHub noreply address and `noreply@anthropic.com` (the co-author line).
- Authors: all 89 commits have author and committer `Edwin Dankert <22638418+edankert@users.noreply.github.com>`. Expected, as in the Perspective Guides repository; not rewritten.
- Paths in every commit: `git log --all -p | grep -Eo '/(Users|private/tmp|home)/...'` found only scratchpad paths in four notes, `/Users/Edwin/Dev/repos/` paths to three sibling plugin repositories and the cockpit command in TASK-0004, and `/Users/edwin/Dev/repos/project-os` in `.project-os-sync`. None is secret. The old scratchpad names stay in earlier commits; the apk itself was never committed, only its path was written in a note. Harmless, so no rewrite.
- The tree: `grep -rnE '/private/tmp|scratchpad|/Users/' docs src README.md SNAPSHOT.yaml CONTEXT.md CLAUDE.md package.json .gitignore .project-os-sync`. Reworded in the notes: TASK-0026 (two pictures), TASK-0030 (the script for `flat-shading.png`), TASK-0033 (the copy of the host app) and TASK-0027 ("stayed in the scratchpad") now say the picture, script or copy was a local working file and was not kept. TASK-0004 now names the sibling repositories and the cockpit command without `/Users` paths. What remains is in this note, FEAT-0007, PLAN and RISK-0003, which describe the search itself, and `.project-os-sync`, whose local path is harmless.
- No commit ids were changed, so no note needed new ids.
- Checks: `npx jest --runInBand` 540 passed, 540 total; `bash tools/scripts/validate-docs.sh` ends "validate-docs: OK".

Evidence for the steps: the work of TASK-0039 and TASK-0040 was committed (6e5a211) before the search.
