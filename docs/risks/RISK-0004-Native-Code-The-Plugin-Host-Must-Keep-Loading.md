---
type: "[[risk]]"
id: RISK-0004
title: "Tone Fill's speed rests on native code that the Supernote's plugin host must keep loading"
status: open
owner: user:edwin
created: 2026-12-18
updated: 2026-12-28
source: ["Edwin, 2026-12-18: \"we have done the probe in the persepective project write up the implementation feature instead\""]
likelihood: low
impact: medium
mitigation: ["[[TASK-0051-A-Small-Native-Package-In-The-Build]]", "[[TASK-0052-The-Closed-Area-Search-In-Kotlin]]", "[[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]", "[[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]", "[[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]]", "[[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]"]
related: ["[[FEAT-0014-Fill-Is-Much-Faster]]", "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]", "[[RISK-0001-A-Fill-May-Take-Too-Long]]", "[[RISK-0002-Device-Calls-Not-Yet-Run]]"]
---

# Tone Fill's speed rests on native code that the Supernote's plugin host must keep loading

## Description
With [[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]], Edge tone's band and Shape tone's closed area are worked out by a Kotlin module shipped inside the plugin as `app.npk`. That brings new ways for things to go wrong:
- **A firmware update could stop the host loading `app.npk`,** or change how it loads it. The plugin then falls back to JavaScript: it still works, but the band of a page-long line takes about 29.5 s again, and each Close gaps tap 1.6 to 2.7 s. The host's loader is not documented beyond Supernote's statement that plugins may call Java; how it loads was read from `PluginHost.apk` by Perspective Guides (its TASK-0103).
- **The rules live twice,** in `src/tone.ts` and in Kotlin. A change made on one side only gives different tone depending on whether the module loaded.
- **Small differences in arithmetic** between Kotlin on the tablet and JavaScript could put a cell on the other side of a threshold, so the band could differ by a few cells.
- **The module runs inside the host that every plugin shares.** A crash or running out of memory there can stop every plugin, not only Tone Fill. A band of a page-long line holds grids of about 600,000 cells, roughly 15 to 20 MB per kept band.
- **The build needs more:** the JDK, the Android SDK and gradle on the Mac, and each build takes longer. If gradle fails, the build must stop, or a package without the module would ship.

## Mitigation
- The JavaScript stays as the fallback, and the device log says "TFTIME screen: native unavailable: <reason>" when it runs ([[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]]).
- A fixture shared by jest and JUnit fails a test on whichever side changes alone ([[TASK-0052-The-Closed-Area-Search-In-Kotlin]], [[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]). `npm test` runs the JavaScript side on GitHub too.
- `StrictMath` and the JavaScript's order of operations keep the arithmetic the same; the tablet run compares the cells once and must show "differ 0" ([[TASK-0055-Run-The-Native-Band-And-Area-On-The-Tablet]]).
- The module keeps only a few bands and runs on one thread; its peak memory on the long line is measured ([[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]).
- The build stops when gradle fails or `app.npk` lacks Tone Fill's package; `FULL_NPK=1` ships the whole APK if the host ever needs more than the plugin's own classes ([[TASK-0051-A-Small-Native-Package-In-The-Build]]).
- After a firmware update, open Edge tone once and read the log. If it says "native unavailable", compare `PluginConfig.json` and `app.npk` with Supernote's plugin documentation and with Perspective Guides, which uses the same route.

## Scan for the pictures (2026-12-22, TASK-0078)
No new dependency, permission or setting. Two hazards are new.

- **Memory in the shared process.** A picture of 600 × 600 pixels takes about 1.4 MB while it is drawn. One thread draws them, so there is never more than one at a time. The module also keeps the marks of the last 3 sends, a few hundred KB for a few thousand marks. `Image` holds the decoded pictures it shows.
- **Files in the host's cache folder.** The pictures are PNG files in `tone-fill-pictures`. The module keeps 4 of each box and deletes all other files in that folder, also an earlier run's. A failed write makes the screen draw with Views.

If the module or `Image` fails, the screen draws as before and logs `screen: pictures unavailable: <reason>`. The times and the memory are not measured on the tablet.

## Scan for the lines (2026-12-23, TASK-0079)
No new dependency, permission or setting. The module version is 5. Two hazards are new.

- **Two copies of the line rules.** A change to `toneLines` in `src/tone.ts` must be made in `ToneFillLines.kt` too. The shared fixture `lines-fixture.txt` fails a test on whichever side changes alone, for the settings it holds. A new pattern or setting needs new cases in it.
- **Memory and threads in the shared process.** The module keeps the last 4 areas with their wall measures, and the lines of the last 3 sends for the pictures. Each request for lines runs on a thread of its own, so quick taps can have several running at once. Neither the memory nor the times are measured on the tablet.

If the module fails, JavaScript works out the lines as before and the log says `screen: native unavailable: <reason>`.

## Scan for calls into the library (2026-12-23, FEAT-0014, planned)
With [[FEAT-0014-Fill-Is-Much-Faster]] the plugin's Kotlin calls the module of `sn-plugin-lib` itself, to make strokes and to read the page. Nothing of it is built yet. Four hazards are new.

- **The call could count as the host's, not ours.** The Supernote gives a plugin only its own tags, and how it works out whose call it is, is not known. With the wrong identity the tags come back empty or are stored under another id, and Replace no longer finds its tone. So Kotlin calls the library only on React's native modules thread, where calls from JavaScript arrive too. A trial on a small fill comes before the rest is built ([[TASK-0080-Kotlin-Makes-The-Strokes-And-Writes-The-Sticker]]).
- **That thread is shared with the plugin's other calls.** Work on it goes in groups of about 100 strokes, so nothing waits for seconds.
- **The class is not documented for plugins,** and the host's copy may be another version than the one the plugin is built with. Every failure, a missing method included, sends the step to JavaScript with the reason in the log.
- **The library's cache of elements is limited.** Elements made or read in Kotlin have to be released, or the library refuses new ones.

## Scan for Kotlin writing the sticker (2026-12-23, TASK-0080 step 3)
No new dependency, permission or setting. The module version is 8. Three hazards are new.

- **Kotlin copies what the library's JavaScript does to an element** before `convertElement2Sticker`: the list objects, `numInPage` and the null fields. A newer `sn-plugin-lib` may change these, and no test on the Mac would fail. Compare `createElement`, `convertElement2Sticker` and `verifyParams` with `ToneFillHostLibrary.kt` at each upgrade.
- **The sticker could be written by two at once.** When Kotlin stops waiting for the sticker, JavaScript writes the same file while the Supernote may still be writing it. The limit is about ten times the measured time.
- **All strokes of a fill are kept at once** in the library's cache, as they were in JavaScript. A fill Kotlin cannot finish releases them before JavaScript makes its own.

## Scan for Edge tone's lines (2026-12-23, TASK-0090)
No new dependency, permission or setting. The module version is 9. Two hazards are new.

- **Two copies of Edge tone's line rules.** A change to `edgeLines` in `src/tone.ts` must be made in `ToneFillEdgeLines.kt` or `ToneFillLines.kt` too. The fixture `edge-lines-fixture.txt` fails a test on whichever side changes alone, for the settings it holds.
- **A run exactly 4 px long can differ between the two.** The last bit of `pow`, `hypot` or a sine decides whether it is drawn. The Mac showed one such line with Layered. The tablet has not been compared.

If the module fails, JavaScript works out the lines as before and the log says `screen: native unavailable: <reason>`.

## Triggers
- The log says "treat as host identity" after a fill, or Replace leaves tone that Tone Fill drew.
- The log says "TFTIME screen: pictures unavailable".
- The log says "TFTIME screen: native unavailable" on a tablet that loaded the module before.
- The band of the long line takes more than 5 s, or a Close gaps tap more than about half a second.
- Tone drawn with the module differs from tone drawn by build 1.0.0 for the same lines and settings.
- Another plugin, or Tone Fill, closes by itself while the module works.

## What the tablet showed (2026-12-28)
- **It loads.** On 1.0.29 the log has "area native 642 ms (in Kotlin 369 ms)" and "made 120 pen strokes through Kotlin". The host's own load lines were not recorded.
- **Times, 1.0.27, 2026-12-24:** the band of a 2,005-point line 1,746 to 2,501 ms; the closed area 20 to 420 ms, and 711 ms (570 ms in Kotlin) the first time after loading.
- **Times, 1.0.29, 2026-12-28:** the area of a 1,321-point outline 642 ms at the first opening and 155 ms at the next; 120 pen strokes made through Kotlin in 336 ms.
- **Same cells:** "differ 0" for the areas and bands compared on 2026-12-23. Edge tone's lines and the lines of "Loose pen" were compared with JavaScript on the Mac only.
- **Memory** was not logged.
