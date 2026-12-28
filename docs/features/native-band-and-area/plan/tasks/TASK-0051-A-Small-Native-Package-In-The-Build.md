---
type: "[[task]]"
id: TASK-0051
title: "The build ships a small native package, app.npk, with Tone Fill's own Kotlin module"
status: done
phase:
owner: unassigned
created: 2026-12-18
updated: 2026-12-28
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
- [x] `android/app/src/main/java/com/tonefill/` holds a module class (extends `ReactContextBaseJavaModule`) named with Tone Fill's own name, for example `ToneFillGrid`, and its `ReactPackage`. `MainApplication.kt` adds the package in `getPackages()`, in the `add(…Package())` form that `buildPlugin.sh` reads. For now the module has one method that answers with its version, so the wrapper of [[TASK-0054-The-Screen-Uses-The-Native-Answer-Or-Falls-Back]] can tell an old module from a new one.
- [x] `android/app/build.gradle` has `slimNpk` for `com/tonefill`, and `buildPlugin.sh` has `verify_npk_has_native_package` for `Lcom/tonefill/<Package>;` and exits 1 when gradle fails. The code may be copied from supernote-perspective-guides, which is Edwin's own.
- [x] Every class the new `classes.dex` refers to, outside `java.`, `android.`, `dalvik.` and `com.tonefill`, exists in the host's dex files (`/system_ext/app/PluginHost/PluginHost.apk`, as Perspective Guides' TASK-0103 checked). The list and the result are written in Notes.
- [x] JUnit runs: `cd android && ./gradlew :app:testDebugUnitTest` runs at least one test of the module's plain Kotlin code. The command is written into [[TST-0001-Unit-Tests]] with its count.
- [~] `npm run build:plugin` succeeds. The `.snplg` holds `app.npk`, and its `PluginConfig.json` has `"nativeCodePackage": "/app.npk"` and the package under `reactPackages`. The sizes of `app.npk` and the `.snplg`, and the build time with and without gradle, are written in Notes. Edwin is told the new version. `npm run build:plugin` succeeded for every version up to 1.0.29, the sizes are in the Notes below, and Edwin was told the versions. Cut: the build time without gradle can no longer be measured, because the build stops when the native package is missing.
- [x] `docs/ARCHITECTURE.md` says what `android/` now holds, and names the Kotlin files.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass. Evidence: On 2026-12-24 at 8d4fe9c, `npm test` ran 22 suites and 1056 tests with 0 failed, and `npx tsc --noEmit` and `npm run lint` were clean.

## Notes
- **Sizes and time (from [[TASK-0064-Build-1-0-1-And-Walk-Its-Tablet-Checks]], 2026-12-18, build 1.0.1):** `app.npk` 710,852 bytes, `ToneFill.snplg` 937,879 bytes, whose `PluginConfig.json` names `"nativeCodePackage": "/app.npk"` and the package under `reactPackages`. The build with gradle took 17 s.
- Name the module and its Kotlin package after Tone Fill alone. All plugins run in one host process, and whether two plugins with the same module name clash has not been tried (supernote-plugins-common REF-0013).
- No other plugin is named in the code, its comments, the README or the screen texts (`CLAUDE.md`). Citing Perspective Guides belongs in the notes under `docs/`.
- The Mac had JDK 21 and the Android SDK at `/Users/edwin/Library/Android/sdk` on 2026-12-18 (Perspective Guides FEAT-0016, Findings). Tone Fill has never run gradle, so the first build downloads its dependencies.
- GitHub's check needs no change: it runs `npm test`, not gradle (FEAT-0010, Assumptions).

## Outcome
Done on 2026-12-18, without running `npm run build:plugin` (the main session builds). One line is left for it: the full build, its sizes and the new version.

- **The module.** `android/app/src/main/java/com/tonefill/` now holds `ToneFillGridModule.kt` (registered as `ToneFillGrid`, one method `version(promise)` that resolves 1), `ToneFillGridPackage.kt`, and `ToneFillNative.kt`, plain Kotlin with no Android classes (`VERSION`, `describe()`) so JUnit can run it. `MainApplication.kt` has `add(ToneFillGridPackage())`, the form `buildPlugin.sh` reads. The wrapper of TASK-0054 calls `NativeModules.ToneFillGrid.version()` and treats a missing module or a smaller number as the old module.
- **The build.** `slimNpk` is copied into `android/app/build.gradle` for `com/tonefill` and `ToneFillGridPackage`, with `FULL_NPK=1` to skip it. `buildPlugin.sh` has `verify_npk_has_native_package` for `Lcom/tonefill/ToneFillGridPackage;`, prints the `app.npk` size, and exits 1 when gradle fails or the class is missing. `testImplementation 'junit:junit:4.13.2'` is added.
- **Gradle run by hand** (`cd android && ./gradlew :app:buildCustomApkDebug`, the task `buildPlugin.sh` runs): succeeded in 8 s with warm caches. The custom APK is 0.64 MB (675,766 bytes; the whole APK is 113.46 MB), holding `AndroidManifest.xml`, `classes.dex` (7,968 bytes), `res/` and `resources.arsc`. The first run in this tree took 14 s for the unit tests, with the dependencies already cached on the Mac.
- **Classes the dex refers to, outside `java.`, `android.`, `dalvik.` and `com.tonefill`:** 20, all found in the two dex files of the host's `PluginHost.apk` (a copy read on the Mac, checked with `dexdump`): `com.facebook.react.bridge.{Promise, ReactApplicationContext, ReactContextBaseJavaModule}`, `com.facebook.react.defaults.{DefaultNewArchitectureEntryPoint, DefaultReactActivityDelegate, DefaultReactHost, DefaultReactNativeHost}`, `com.facebook.react.{PackageList, ReactActivity, ReactActivityDelegate, ReactApplication, ReactHost, ReactNativeHost, ReactPackage}`, `com.facebook.react.runtime.JSRuntimeFactory`, `com.facebook.react.soloader.OpenSourceMergedSoMapping`, `com.facebook.soloader.{ExternalSoMapping, SoLoader}`, `kotlin.collections.CollectionsKt`, `kotlin.jvm.internal.Intrinsics`. None missing.
- **JUnit:** `cd android && ./gradlew :app:testDebugUnitTest` ran 2 tests, 0 failed (`ToneFillNativeTest`). The command and count are in TST-0001.
- **Still to do by the main session:** run `npm run build:plugin`; check the `.snplg` holds `app.npk` and that its `PluginConfig.json` has `"nativeCodePackage": "/app.npk"` and `com.tonefill.ToneFillGridPackage` under `reactPackages`; write the sizes and the build time with and without gradle into Notes; tell Edwin the new version. Waiting for the tablet: nothing in this task; the module is first called on the device by TASK-0054 and TASK-0055.
- `npm run lint` reports 34 errors, all in `tools/cockpit/.../static/*.js` (not this task); `npx eslint src App.tsx index.js __tests__`, the command TST-0001 records, is clean.

## Close-out, 2026-12-28
Closed with the time without gradle cut.
