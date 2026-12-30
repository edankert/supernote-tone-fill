---
type: "[[feature]]"
id: FEAT-0019
title: "A sideways layout with the sample beside the rows"
status: backlog
phase:
owner: user:edwin
created: 2026-12-30
updated: 2026-12-30
source: ["Edwin, 2026-12-30, said in the Comic Panels session and passed on by it: \"Let's not change the screen layout (for the other plugins) if we don't really have to for now but create a separate feature in the different plugins to look at that for later releases. (but can you make sure the scrolling works correctly ... scrolls to the right location for all the pages, not just the plugin main pages.\""]
goal: "Someone who holds the tablet sideways sees the sample and more of the settings at once."
requirements: []
tasks: []
tests: []
related: ["[[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]"]
---

# A sideways layout with the sample beside the rows

## Goal
On a tablet held sideways the sample stands beside the settings, not above them. Today it stands above them, and on a Nomad only two of the six rows of Shape tone show at once.

## Findings
For a later release; nothing is built. Edwin decided on 2026-12-30 to keep today's layout for now. Everything can be reached with it ([[FEAT-0018-Tone-Fill-On-A-Tablet-Held-Sideways]]).

### The sketches
The Comic Panels session made them on 2026-12-30, on the Mac, with an example drawing. Nothing was tried on a tablet.

- **A.** The boxes and some rows at the left, the other rows at the right. On a Nomad the boxes scroll away with the page.
- **B, recommended there.** The two boxes above each other at the left, all rows at the right in today's order. The boxes always stay in sight. A Manta then shows all six rows of Shape tone, a Nomad three.

![[tone-fill-sideways-manta.png]]

![[tone-fill-sideways-nomad.png]]

### What B needs
- The size of the boxes is worked out once, when the plugin is loaded (`SAMPLE_SIDE` in `App.tsx`). In B it differs between upright and sideways, so it has to be worked out again when the tablet is turned.
- "Left: your whole area. Right: the framed part" becomes "Top" and "Bottom".

## Open questions
- Is it A, B or another arrangement? Edwin has not chosen.
- In which release?
