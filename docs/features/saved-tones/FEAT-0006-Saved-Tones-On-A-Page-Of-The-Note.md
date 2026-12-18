---
type: "[[feature]]"
id: FEAT-0006
title: "Saved tones: a tones page in the note that keeps named tones as swatches (later)"
status: deferred
phase: "[[PHASE-999-Parking-Lot]]"
owner: user:edwin
created: 2026-12-15
updated: 2026-12-18
source: ["Edwin, 2026-12-15: \"We should probably have a way to save different tones for reuse ... review this and suggest how to implement this if this makes sense?\"", "Edwin, 2026-12-15: \"As you say, tones are probably note (book) specific, so, can we use a (first or last) page to store them with sample? Also, we could create a tones note in the myStyles folder where we could store all the saved tones with samples?\"", "Edwin, 2026-12-15: \"We already know that we can write into the myStyles folder and some of the other questions are also already answered from the character-guides plugin.\"", "Edwin, 2026-12-15, cockpit card 4d2c331ef218, on which places to build, choosing \"Tones page in the note only\": \"Only defined the feature for now, do not implement yet, let's first try and deliver the current solution without the tone swatches page. (document that we might bring in the shared swatch note at a later stage)\"", "Edwin, 2026-12-15, the same card, on where the page goes, choosing \"First page\": \"It is easier to add pages to the end if there is no page there already (it is just a swipe), ideally you want to select where the page goes in the note and allow it to be moved.\"", "Edwin, 2026-12-15, the same card, on what a saved tone holds, choosing \"Tone and Shading, no Light\": \"Do we need to move the light direction out of the shade and tone pages?\"", "Edwin, 2026-12-18: \"Implement FEAT-0008, 0009 0010 and all the issues. (do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue)\""]
goal: "A person can save the tone they have set up under a name and use it again later in the same note. Each saved tone is a swatch of real tone on a tones page of the note, so the note carries its own tones and shows them."
requirements: []
tasks: []
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[FEAT-0001-Tone-Fill-First-Version]]", "[[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]]", "[[TASK-0004-Run-The-First-Build-On-A-Supernote]]"]
---

# Saved tones: a tones page in the note that keeps named tones as swatches (later)

This feature is built only if its absence becomes a problem. Edwin, 2026-12-18: "do not implement FEAT-0006 mark as larer, not really needed at the moment we will only do if this becomes an issue". It is parked in [[PHASE-999-Parking-Lot]] with status `deferred`, and is not part of 1.0.1.

## Goal
A person can save the tone they have set up under a name and use it again later in the same note. Each saved tone is a swatch of real tone on a tones page of the note, so the note carries its own tones and shows them.

This feature is defined only. Edwin decided on 2026-12-15 that it is not built yet: the current plugin is delivered first, without the tones page. His words are in `source`.

## What Edwin decided
- **Where the tones live:** on a tones page inside the note. A note of tones shared by all notes is not part of this feature; it may be brought in at a later stage.
- **Where the page goes:** it is added as the first page. Edwin's reason: adding a page at the end of a note is one swipe as long as no page is there already, so the end should stay free. Ideally the person chooses where the page goes, and can move it afterwards.
- **What a saved tone holds:** every row of the Tone page and of the Shading page except Light.

## How it is meant to work
1. **A saved tone is a swatch.** It is a small framed patch on the tones page, filled with the real tone by the same code that does a fill. The sample is ink on the page, not a picture kept elsewhere.
2. **The name and the settings ride in the swatch's marks.** Each mark the plugin draws can carry a hidden text (`userData`); the plugin uses it today for the tag `tone-fill`. A swatch's marks carry a tag of their own with the tone's name and its settings as a short code. Replace and the reading of an outline must leave swatches alone, and the tag `tone-fill` does not change.
3. **The tones page is an ordinary page.** The person can look at it, write beside the swatches, move it, and remove a tone by erasing its swatch.
4. **In the plugin** a row "Saved tones" on both screens opens a page of that name. It has "Save this tone" with a name box, as the Layer page has, and a list of the note's saved tones, each with the screen's own sample and its values in words. A tap uses a tone and returns to the main screen. Each tone has a remove button.
5. **Saving takes a few seconds**, because the swatch is drawn mark by mark like a small fill.

## Findings
**Calls the Supernote documents for this** (docs.supernote.com, read 2026-12-15; all are in `sn-plugin-lib` 0.2.5): `insertNotePage({notePath, page, template})`, `getNoteTotalPageNum(notePath)`, `getElements(page, notePath)`, `insertElements(notePath, page, elements)`, `deleteElements`, `insertKeyWord(notePath, page, keyword)` and `getKeyWords(notePath, pageList)`. `insertText` writes a text box only on the page that is open.

**Proven on Edwin's Supernote by his Figure Guides plugin** (its `docs/reference/REF-0001-How-The-Plugin-Finds-Saved-Characters.md`, measured 2026-12-14):
- A `userData` text of 300 characters is read back whole.
- `getElements`, `insertElements` and `deleteElements` work on a page of a note that is not open.
- A page with one line reads in 31 ms, a page of 151 lines in 557 ms. Lines go in at 63 to 80 ms each.
- `createNote` refused the open page's template (error 802) and took a plain white system template. `insertNotePage` also takes a template name, so the same may hold there.
- A keyword of 300 characters was refused (error 1001). No shorter keyword was tried.
- `FileUtils.getExternalDirPath` closes the plugin. A file call that fails inside the Supernote's own code can close the plugin too.

**Not yet tried on the Supernote:**
- `insertNotePage` on the note that is open, and what the open screen shows afterwards.
- Marks drawn on a page of the open note that is not the page shown.
- A short keyword on a page, and finding the page by it.

**A first page moves every page.** When the tones page is added before page 1, the page the person is drawing on gets a number one higher while the plugin is open. Every later call that names a page must use the new number.

**Nothing is kept outside the note.** [[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]] found no documented call that writes or reads a text. This feature needs none: the tones are in the note. The last settings used are still forgotten when the plugin's code loads again; that stays TASK-0029's subject.

**Set aside:** saved tones kept in the names of empty folders (the calls are not in Supernote's API reference), and a trial build (most of what it would check is already proven, see above).

## Open questions
1. **Does Light have to leave the Shading page?** Edwin asked. Answer given on 2026-12-15: no. A saved tone can leave the light alone while the Light row stays where it is. Moving Light to the main screen would also put it on another page than "Fades toward", which only works with the light at Front; that is the fault the "Covers" row had on the Tone page. Edwin has not replied to this answer.
2. **Front or a side is part of how a tone looks.** With Shading Flat, the light at Front gives rings and a light from a side gives a fade straight across. A saved tone that drops Light altogether can therefore look different when it is used. Proposed: a saved tone keeps whether the light is at Front or at a side, and leaves the side's direction to the picture. Not decided.
3. **How the tones page is found again**, wherever it has been moved: by a short keyword on the page, or by looking through the note's pages for swatch marks. The keyword is untried; looking through a long note costs a read for each page.
4. **Choosing where the page goes.** Edwin's ideal is a choice at the moment the page is made. What the choice looks like on the screen is open: first page, last page, or before the page that is open.
5. **A name on the page.** A printed name beside each swatch needs a text box on a page that is not open, which the documented call does not do. Without it the name shows only in the plugin's list, and the person can write it on the page by hand.
6. **Edge tone's own rows.** Whether a saved tone also holds Strokes, and the Shadow page's Shadow and Width.
7. **The shared note of tones.** Edwin: it might be brought in at a later stage. Under `MyStyle` it would rest on calls already proven by Figure Guides. It is not planned.

## Links
- Tasks: none yet. The plan, the tasks, the risk notes and the acceptance check are written when the work starts.
- Related: [[FEAT-0001-Tone-Fill-First-Version]], [[TASK-0029-Settings-Kept-Between-Runs-Of-The-Plugin]], [[TASK-0004-Run-The-First-Build-On-A-Supernote]].
