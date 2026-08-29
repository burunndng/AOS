# Current Task
OpenAPK publishing ready: `package.json 1.0.0`, `docs/ANDROID_APK.md` rewritten for https://www.openapk.net/submitapp/ (App Title: Aura OS, Repo: https://github.com/burunndng/AOS), WebApp CI (`build-apk.yml` → GitHub Release `*.apk`) confirmed as OpenAPK source. Build 23s clean.

## Key Decisions
- WebApp/ is canonical for OpenAPK/F-Droid — Capacitor/TWA kept as local-only alternatives, not CI
- `strings.xml` app_name Aura OS matches OpenAPK App Title; version from `v*` tag → VERSION_NAME/CODE
- Debug fallback signing okay for first OpenAPK release; real SHA256 + assetlinks.json for signed stable

## Next Steps
- Tag `v1.0.0` → push → verify `auraos-1.0.0.apk` under https://github.com/burunndng/AOS/releases → submit at https://www.openapk.net/submitapp/
- If keeping long-term signing: generate keystore, add KEYSTORE_BASE64 secrets, update assetlinks.json SHA256
- Commit docs + version bump (`package.json`, `docs/ANDROID_APK.md`, `CONTEXT.md`, `.dual-graph/context-store.json`)
