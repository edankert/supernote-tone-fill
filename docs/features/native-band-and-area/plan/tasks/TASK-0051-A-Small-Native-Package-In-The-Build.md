---
type: "[[task]]"
id: TASK-0051
title: "The build ships a small native package, app.npk, with Tone Fill's own Kotlin module"
status: backlog
phase:
owner: unassigned
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"we have done the probe in the persepective project write up the implementation feature instead\""]
parent: "[[FEAT-0010-Band-And-Area-Worked-Out-In-Native-Code]]"
effort: "S"
due: ""
depends: []
blocks: ["[[TASK-0052-The-Closed-Area-Search-In-Kotlin]]", "[[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]]"]
related: ["[[RISK-0004-Native-Code-The-Plugin-Host-Must-Keep-Loading]]"]
tests: ["[[TST-0001-Unit-Tests]]"]
---

# The build ships a small native package with Tone Fill's own Kotlin module

After this task, `npm run build:plugin` puts a small `app.npk` into `ToneFill.snplg`, holding a Kotlin module of Tone Fill's own. The module does no work yet; [[TASK-0052-The-Closed-Area-Search-In-Kotlin]] and [[TASK-0053-The-Band-Beside-The-Lines-In-Kotlin]] fill it. Doing the build first keeps those tasks about the rules alone.

## What Tone Fill's build already has, and what it lacks
Compared on 2026-12-18 with supernote-perspective-guides (its `buildPlugin.sh`, `android/app/build.gradle` and `package.json`):
- **Already the same:** `buildPlugin.sh` scans `android/` for `ReactPackage` classes added in `MainApplication.kt`, runs `buildCustomApkDebug`, copies the APK as `app.npk` and writes `nativeCodePackage` and `reactPackages` into the generated `PluginConfig.json`. `android/build.gradle` is identical. `android/app/build.gradle` differs only in the namespace (`com.tonefill`) and in the three additions below. `package.json` needs no change.
- **Lacking 1, the small package:** `slimNpk` in Perspective Guides' `android/app/build.gradle`, called from `processCustomApk`. It keeps only `AndroidManifest.xml`, `resources.arsc`, `res/` and one `classes.dex` merged with `d8` from the plugin's own dex files, and stops the build when that dex does not name the `ReactPackage`. `FULL_NPK=1` skips it. Their TASK-0103 explains why the host needs nothing else: it takes React Native, androidx, sn-plugin-lib, Kotlin and RxJava classes from itself.
- **Lacking 2, a build that stops on failure:** Tone Fill's `buildPlugin.sh` prints "APK build failed" when gradle fails and still zips a package without the native code. Perspective Guides exits 1 there, and checks the finished `app.npk` with `verify_npk_has_native_package`.
- **Lacking 3, JUnit:** `testImplementation 'junit:junit:4.13.2'` in `android/app/build.gradle`.

## Definition of Done
- [ ] `android/app/src/main/java/com/tonefill/` holds a module class (extends `ReactContextBaseJavaModule`) named with Tone Fill's own name, for example `ToneFillGrid`, and its `ReactPackage`. `MainApplication.kt` adds the package in `getPackages()`, in the `add(…Package())` form that `buildPlugin.sh` reads. For now the module has one method that answers with its version, so the wrapper of [[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]] can tell an old module from a new one.
- [ ] `android/app/build.gradle` has `slimNpk` for `com/tonefill`, and `buildPlugin.sh` has `verify_npk_has_native_package` for `Lcom/tonefill/<Package>;` and exits 1 when gradle fails. The code may be copied from supernote-perspective-guides, which is Edwin's own.
- [ ] Every class the new `classes.dex` refers to, outside `java.`, `android.`, `dalvik.` and `com.tonefill`, exists in the host's dex files (`/system_ext/app/PluginHost/PluginHost.apk`, as Perspective Guides' TASK-0103 checked). The list and the result are written in Notes.
- [ ] JUnit runs: `cd android && ./gradlew :app:testDebugUnitTest` runs at least one test of the module's plain Kotlin code. The command is written into [[TST-0001-Unit-Tests]] with its count.
- [ ] `npm run build:plugin` succeeds. The `.snplg` holds `app.npk`, and its `PluginConfig.json` has `"nativeCodePackage": "/app.npk"` and the package under `reactPackages`. The sizes of `app.npk` and the `.snplg`, and the build time with and without gradle, are written in Notes. Edwin is told the new version.
- [ ] `docs/ARCHITECTURE.md` says what `android/` now holds, and names the Kotlin files.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Notes
- Name the module and its Kotlin package after Tone Fill alone. All plugins run in one host process, and whether two plugins with the same module name clash has not been tried (supernote-plugins-common REF-0013).
- No other plugin is named in the code, its comments, the README or the screen texts (`CLAUDE.md`). Citing Perspective Guides belongs in the notes under `docs/`.
- The Mac had JDK 21 and the Android SDK at `/Users/edwin/Library/Android/sdk` on 2026-12-18 (Perspective Guides FEAT-0016, Findings). Tone Fill has never run gradle, so the first build downloads its dependencies.
- GitHub's check needs no change: it runs `npm test`, not gradle (FEAT-0010, Assumptions).
