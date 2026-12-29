# Project: supernote-tone-fill

Read SNAPSHOT.yaml at session start to understand current project state and focus.
Read CONTEXT.md for the full edit policy and invariants.

## project-os documentation system (core rules -- always active)

@tools/instructions/LIFECYCLE.md

## Reference instructions (read when relevant)

These files contain detailed rules. Read them when performing the related operation:
- Status taxonomies and transitions: tools/instructions/STATUSES.md
- Quality, close-out, and verification gating: tools/instructions/QUALITY.md
- Snapshot structure and update rules: tools/instructions/SNAPSHOT.md
- Allowed taxonomy values: tools/instructions/TAXONOMY.md
- Required link graphs: tools/instructions/TRACEABILITY.md
- ADR conventions: tools/instructions/DECISIONS.md
- Ownership rules: tools/instructions/OWNERSHIP.md
- Obsidian conventions: tools/instructions/OBSIDIAN.md
- Writing clearly (prose, commit messages, replies): tools/instructions/WRITING.md
- Markdown authoring: tools/instructions/MARKDOWN.md
- Handoff/recovery: tools/instructions/HANDOFF.md
- Importing from existing projects: tools/instructions/IMPORTING.md
- Acceptance test sections and lifecycle: tools/instructions/TESTING.md
- Test runs and CI results you can watch: tools/instructions/TEST-RUNS.md
- When the person is needed again (estimates): tools/instructions/ESTIMATES.md
- Hook contracts: tools/instructions/HOOKS.md
- Syncing template updates: tools/instructions/SYNCING.md

## Skill playbooks (read before performing these operations)

- Issue intake: tools/skills/issue-intake/SKILL.md
- Phase planning: tools/skills/phase-planning/SKILL.md
- Feature scaffold: tools/skills/feature-scaffold/SKILL.md
- Task breakdown: tools/skills/task-breakdown/SKILL.md
- Close-out: tools/skills/close-out/SKILL.md
- Change note: tools/skills/change-note/SKILL.md
- Status transition: tools/skills/status-transition/SKILL.md
- Snapshot sync: tools/skills/snapshot-sync/SKILL.md
- Test authoring: tools/skills/test-authoring/SKILL.md
- ADR authoring: tools/skills/adr-authoring/SKILL.md
- Risk scan: tools/skills/risk-scan/SKILL.md
- Independent review: tools/skills/independent-review/SKILL.md
- Docs audit: tools/skills/docs-audit/SKILL.md
- Ad-hoc intake: tools/skills/ad-hoc-intake/SKILL.md
- Inbox triage: tools/skills/inbox-triage/SKILL.md
- Workflow authoring: tools/skills/workflow-authoring/SKILL.md
- Backlog grooming: tools/skills/backlog-grooming/SKILL.md
- Risk mitigation: tools/skills/risk-mitigation-planning/SKILL.md
- Impact analysis: tools/skills/impact-analysis/SKILL.md
- Release preparation: tools/skills/release-prep/SKILL.md
- Release verification: tools/skills/release-verification/SKILL.md
- Release test procedure: tools/skills/release-test-procedure/SKILL.md
- Release test preparation: tools/skills/release-test-prep/SKILL.md
- Adapter sync: tools/skills/adapter-sync/SKILL.md
- Project init: tools/skills/project-init/SKILL.md
- Project derive: tools/skills/project-derive/SKILL.md
- Design authoring: tools/skills/design-authoring/SKILL.md

## Project-specific notes

A Supernote plugin: a React Native 0.79.2 app built with Supernote's `sn-plugin-lib` and packaged into `build/outputs/ToneFill.snplg` by `npm run build:plugin`, which raises the plugin version and then runs `./buildPlugin.sh`. Always build with `npm run build:plugin`, never `./buildPlugin.sh` alone, so every build that reaches the device has a new version; tell Edwin the new version. `npm run install:device` copies the package to `MyStyle` on a Supernote connected by USB. The tone maths lives in `src/tone.ts` (unit-tested with `npm test`); the screen's choices and texts live in `src/plan.ts`; every device call lives in `src/supernote.ts`. Plugin API docs: https://docs.supernote.com/llms.txt.

Other plugins are named only in the notes under `docs/`. Nothing else in the repo mentions them: not the README, the code, its comments or the screen texts (Edwin, 2026-12-12). The rules about whose code may be used are on `docs/features/tone-fill-first-version/FEAT-0001-Tone-Fill-First-Version.md`, "What exists already".

The Supernote has no shape tool; its feature is called "Smart Straight Line". Never write "shape tool".
