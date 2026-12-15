---
type: "[[risk]]"
id: RISK-0003
title: "Private material in a public repository, in the tree or in an old commit"
status: open
owner: user:edwin
created: 2026-12-15
updated: 2026-12-15
source: ["Edwin, 2026-12-15: \"let's create a 1.0.0 release and publish it on inkhub, please check the perspectiveguide plugin on how to release these plugins.\""]
likelihood: low
impact: high
mitigation: ["[[TASK-0041-Search-Tree-And-History-For-Private-Material]]", "[[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]]"]
related: ["[[FEAT-0007-First-Public-Release]]"]
---

# Private material in a public repository, in the tree or in an old commit

## Description
Once the repository is public, anyone can read every file in every commit, and a push cannot be taken back: forks and caches keep what was pushed. Material that must not be public includes tokens and keys, `.env` files, chat transcripts, a copy of the Supernote's own app (one was unpacked in the scratchpad for [[TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet]]), and the cockpit's `.cockpit/` folder. A search on 2026-12-15 found no `*.apk`, `*.dex`, `*.jsonl` or `.env` in any commit, and `.cockpit/` was never tracked. Notes do cite scratchpad paths and one path under `/Users`; these are not secret but are meaningless to a public reader.

A history rewrite, if an old commit needs cleaning, changes every commit id after it. Notes that cite those ids then point at nothing. After the first push a rewrite would also break every clone.

The project notes in `docs/` quote Edwin's chat words and name other plugins. Whether they are published is Edwin's choice ([[FEAT-0007-First-Public-Release]], open question 1).

## Mitigation
- [[TASK-0041-Search-Tree-And-History-For-Private-Material]] searches the tree and every commit before the first push, makes a backup bundle first, and rewrites the history only if a finding needs it.
- [[TASK-0043-Publish-Tone-Fill-1-0-0-On-GitHub]] searches the built package for local paths and e-mail addresses, and pushes only after Edwin's explicit go.
- No history rewrite after the first push.

## Triggers
- A search hit for a token, key, `.env`, transcript or app copy in any commit.
- A note or file that names a path under `/private/tmp` or `/Users` outside `tools/`.
