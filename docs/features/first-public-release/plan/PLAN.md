---
type: "[[plan]]"
title: "First public release: delivery plan"
status: active
owner: user:edwin
created: 2026-12-15
updated: 2026-12-15
source: ["Edwin, 2026-12-15: \"let's create a 1.0.0 release and publish it on inkhub, please check the perspectiveguide plugin on how to release these plugins.\""]
implements: ["[[FEAT-0007-First-Public-Release]]"]
related: ["[[REL-0001-v1.0.0]]"]
---

# First public release: delivery plan

## Delivery sequence
1. [[TASK-0039-Nothing-Developer-Only-Reaches-A-User]]: check every screen text and the lasso menu for developer-only parts; reword the two comments that name Edwin, or record why they stay. Can start now.
2. [[TASK-0040-README-And-Plugin-Description-For-1-0-0]]: README, plugin description, `package.json` description and `ROADMAP.md` for 1.0.0. Can start now, beside step 1.
3. [[TASK-0042-Run-The-Tests-On-GitHub]]: check that CI runs `npm test` the way it will on GitHub. Can start now.
4. [[TASK-0041-Search-Tree-And-History-For-Private-Material]]: search the tree and every commit for private material; fix the notes that cite scratchpad files. Best done after steps 1 and 2 are committed, so the search covers them. Nothing is pushed.
5. Device checks on the tablet, as Edwin answers open question 2 of [[FEAT-0007-First-Public-Release]]: either the open steps of [[TST-0002-Tone-Fill-On-Device]] (49 to 53) on build 1.0.0, or release exceptions with his reason ([[TASK-0004-Run-The-First-Build-On-A-Supernote]]).
6. [[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]: build 1.0.0, fill in [[REL-0001-v1.0.0]], then, after Edwin's explicit go, create the public repository, push `main` and the tag, create the release, compare the md5, wait for CI. Then [[TST-0006-Install-Published-Release-On-Device]].
7. [[TASK-0044-Upload-Tone-Fill-To-InkHub]]: the InkHub description and pictures; Edwin uploads on the tablet.
8. Close-out of this feature with a change note and its independent review.

## Dependencies
- **Hard:** steps 1, 2 and 4 before step 6. Edwin's explicit go before the repository is created and before anything is pushed. Step 6 before step 7, because the InkHub form takes the GitHub link and the package should be the released one.
- **Soft:** step 5 before step 6, as Edwin decides. Steps 1 and 2 before the 1.0.0 build, so the build has them.

## Open questions
- The five questions in [[FEAT-0007-First-Public-Release]], "Open questions": `docs/` published, the device checks, the repository name, the InkHub subcategory and the pictures.
