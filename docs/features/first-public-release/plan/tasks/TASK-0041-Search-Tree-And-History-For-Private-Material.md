---
type: "[[task]]"
id: TASK-0041
title: "Search the tree and every commit for private material, and fix the notes that cite scratchpad files"
status: backlog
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
- [ ] Before any change to the history, a backup exists outside the repository: `git bundle create ~/Dev/backups/supernote-tone-fill-before-publish-<date>.bundle --all`, and its path is in this note. (Make it even if no rewrite turns out to be needed; it costs nothing.)
- [ ] The tree and the history were searched, and each finding is fixed or recorded here as harmless: tokens and keys (`ghp_`, `sk-` keys, `PRIVATE KEY`, `password`), `.env` files, chat transcripts (`*.jsonl`), copies of the Supernote's own app (`*.apk`, `*.dex`), `.cockpit/`, paths under `/Users` and `/private/tmp`, e-mail addresses, and `.claude/settings.json`. Commands: `rg` on the tree; `git log --all -p | rg ...` and `git log --all --name-only` on the history.
- [ ] `git log --all -- .cockpit` prints nothing and `.cockpit/` is in `.gitignore` (both true on 2026-12-15; confirm).
- [ ] The notes that cite scratchpad files say instead that the picture or script was a local working file and was not kept: [[TASK-0026-A-Picture-For-Each-Lasso-Item-And-No-Repeat-Tone]] (two pictures of the icons at 48 px), [[TASK-0030-Reach-Boundary-And-Core-On-The-Straight-And-Round-Fades]] (the script for `flat-shading.png`), [[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]] (the copy of the tablet's host app) and any other note `rg -n '/private/tmp|scratchpad' docs` finds. [[TASK-0027-Samples-That-Show-What-Will-Be-Drawn]] only says a script "stayed in the scratchpad"; it may stay.
- [ ] Paths under `/Users` in notes (one found in [[TASK-0004-Run-The-First-Build-On-A-Supernote]], the cockpit command) are reworded or recorded as harmless. Paths inside `tools/` come from the public project-os repository and stay.
- [ ] If an old commit holds private material, it is removed from every commit (`git filter-branch --index-filter ...` or `git filter-repo`), the refs under `refs/original/` are deleted, the reflog expired and `git gc --prune=now` run, and notes that cite changed commit ids are updated. If nothing is found, this note says no rewrite was needed.
- [ ] `bash tools/scripts/validate-docs.sh` and `npm test` pass.

## Steps
- [ ] Commit the work of [[TASK-0039-Nothing-Developer-Only-Reaches-A-User]] and [[TASK-0040-README-And-Plugin-Description-For-1-0-0]] first, so the tree is clean.
- [ ] Make the backup bundle.
- [ ] Run the searches; record each result here.
- [ ] Reword the notes; rewrite the history only if a finding needs it.

## Notes
- No remote exists yet, so a rewrite changes nothing anyone else has. Do it before the first push, never after ([[RISK-0003-Private-Material-In-A-Public-Repo]]).
- The notes name other plugins (Palette, Canvas, Perspective Guides, Figure Guides). Edwin allows that in `docs/` only; it is not private material.
- Perspective Guides' search (its TASK-0035) found Edwin's e-mail in `tools/cockpit/pyproject.toml`, copied from the public project-os repository, and judged it harmless. The same file may be here.
