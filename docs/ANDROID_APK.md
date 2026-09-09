# Android APK — AuraOS (OpenAPK)

**Submission target: [OpenAPK](https://www.openapk.net) — not Play Store.** APKs are published via GitHub Releases.

---

## 1) OpenAPK submission — what OpenAPK needs

OpenAPK form at **https://www.openapk.net/submitapp/** asks for two fields:

| Field | Value for AuraOS |
|---|---|
| **App Title** | `Aura OS` |
| **Code Repository** | `https://github.com/burunndng/AOS` |
| | *You must have APK files in your repository release section* — see step 2 |

List instance: example given `https://github.com/mobilenetworkltd/openapk` is the OpenAPK directory repo itself, not your app. OpenAPK scrapes your repo's **Releases** for `*.apk` assets.

---

## 2) How APK gets into GitHub Releases (WebApp — canonical)

The repo already has the native wrapper at `WebApp/` (package `space.auraos.app`, `compileSdk 35`) and CI at `.github/workflows/build-apk.yml`.

**App metadata:** `WebApp/app/src/main/res/values/strings.xml` → `Aura OS` (matches OpenAPK App Title). Version is driven by git tag (`v1.0.0` → `VERSION_NAME=1.0.0`, `VERSION_CODE=10000`).

### Create a release (triggers build + publish)

```bash
# ensure WebApp builds locally first
npm run build              # vite build (PWA must be clean)
cd WebApp && ./gradlew assembleDebug  # quick check, no secrets needed

# tag + push — CI builds signed APK and publishes to GitHub Release
git tag v1.0.0
git push origin v1.0.0
# → Actions: "Build Android APK" → artifact `auraos-1.0.0.apk` → attached to Release v1.0.0
```

Manual trigger without tag: Actions → `Build Android APK` → `Run workflow` → optional `version_name`.

### Signing

- No secrets → release APK falls back to **debug keystore** (installable, fine for OpenAPK/F-Droid).
- For stable signing (recommended after first release): generate `auraos-release.jks` once, add repo secrets `KEYSTORE_BASE64`/`KEYSTORE_PASSWORD`/`KEY_ALIAS`/`KEY_PASSWORD` (see `WebApp/README.md`), then all future tags are release-signed. Extract SHA256 and put in `public/.well-known/assetlinks.json` for App Links verification.

---

## 3) After the Release exists — submit to OpenAPK

1. Verify Release at `https://github.com/burunndng/AOS/releases` shows `auraos-1.0.0.apk`.
2. Go to **https://www.openapk.net/submitapp/**
3. Fill:
   - App Title: **Aura OS**
   - Code Repository: **https://github.com/burunndng/AOS**
   - Your name + email
4. Submit. OpenAPK pulls icon/description/APK directly from the release.

**Keep category out of `openapk` repo** — OpenAPK crawls/releases; no PR needed to `mobilenetworkltd/openapk`.

---

## 4) Local builds (no CI)

```bash
cd WebApp
./gradlew assembleDebug          # → app/build/outputs/apk/debug/app-debug.apk
./gradlew assembleRelease        # → app/build/outputs/apk/release/app-release.apk (debug-signed if no env)
adb install app/build/outputs/apk/debug/app-debug.apk
```

Release with local keystore:
```bash
export KEYSTORE_FILE=/abs/path/auraos-release.jks KEYSTORE_PASSWORD=... KEY_ALIAS=auraos KEY_PASSWORD=...
./gradlew assembleRelease
```

---

## 5) Alternative: Capacitor / TWA (optional, not used by OpenAPK CI)

- **Capacitor** (`capacitor.config.ts`, `hooks/useCapacitor.ts`, `npm run build:android`) — local native wrapper with status-bar/splash/back-button handling. Not wired to `build-apk.yml`; use if you want a second APK source.
- **TWA/Bubblewrap** (`twa-manifest.json`) — `bubblewrap build --manifest ./twa-manifest.json`. Requires live `assetlinks.json` SHA256, otherwise falls back to Custom Tabs.

For OpenAPK, stick to **WebApp** path — it's F-Droid-compatible (no Play Services, FOSS-only deps).

---

## Checklist before `v*` tag

- [ ] `npm run build` passes (PWA 277 entries)
- [ ] `WebApp/app/src/main/res/values/strings.xml` app_name = `Aura OS`
- [ ] `public/.well-known/assetlinks.json` deployed to `https://auraos.space/.well-known/assetlinks.json` (placeholder okay for debug, real SHA256 for signed)
- [ ] `package.json` version `1.0.0` matches tag
- [ ] Release asset appears as `auraos-1.0.0.apk` under `https://github.com/burunndng/AOS/releases`
