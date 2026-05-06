# Aura OS — Integral Life Practice

AI-guided Integral Life Practice platform covering Body, Mind, Spirit, and Shadow development through 36+ guided wizards, assessments, and AI coaching.

**Live at:** https://auraos.space

---

## Android App (F-Droid)

The `WebApp/` directory contains the native Android wrapper, targeting F-Droid distribution.

### Requirements

- Android Studio Hedgehog or later, **or** command-line tools with Java 17+
- Android SDK: compileSdk 35, minSdk 24 (Android 7.0+)

### Build

```bash
cd WebApp
./gradlew assembleDebug
# APK: app/build/outputs/apk/debug/app-debug.apk
```

### Install on device

```bash
adb install app/build/outputs/apk/debug/app-debug.apk
```

### Release build

```bash
./gradlew assembleRelease
```

Tag releases as `v1.0.0`, `v1.1.0`, etc. — F-Droid uses Git tags for auto-updates.

---

## Native Enhancements

The Android wrapper provides more than a bare WebView:

| Feature | Implementation |
|---|---|
| Pull-to-refresh | `SwipeRefreshLayout` |
| Offline page | Bundled `offline.html` with retry |
| Load progress | `ProgressBar` via `WebChromeClient` |
| Back navigation | WebView history stack |
| Native sharing | `Intent.ACTION_SEND` via JS bridge |
| Deep links | `auraos.space` URLs open in-app |
| Splash screen | `androidx.core:core-splashscreen` |

### JavaScript Bridge

Your webapp can call native Android features:

```js
// Toast notification
NativeApp.showToast("Practice complete");

// Native share sheet
NativeApp.shareText("I just completed a shadow work session.");

// Network status
const online = NativeApp.isOnline(); // boolean

// App version
const version = NativeApp.getAppVersion(); // "1.0.0"
```

---

## F-Droid Compliance

- No Google Play Services
- No Firebase or proprietary analytics
- No prebuilt JARs — all deps from Maven Central / Google Maven (FOSS only)
- `android:usesCleartextTraffic="false"` + network security config
- Anti-feature declared: `NonFreeNet` (depends on auraos.space web service)

---

## License

GPL-3.0-or-later — see [LICENSE](LICENSE).
