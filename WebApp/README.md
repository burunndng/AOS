# AuraOS Android — WebView Wrapper

Native Android shell for AuraOS (package: `space.auraos.app`). Loads `https://auraos.space` in a WebView with pull-to-refresh, offline fallback, and JavaScript bridge.

## Requirements

- JDK 17
- Android SDK (compileSdk 35, build-tools 35.0.0)
- Gradle (wrapper included — no install needed)

## Build

```bash
# Debug (no signing required)
./gradlew assembleDebug
# → WebApp/app/build/outputs/apk/debug/app-debug.apk

# Release (requires keystore — see below)
./gradlew assembleRelease
# → WebApp/app/build/outputs/apk/release/app-release.apk
```

## Release Signing Setup

The CI workflow reads signing credentials from GitHub Actions secrets. For local release builds, set these environment variables before running `./gradlew assembleRelease`:

| Variable | Description |
|---|---|
| `KEYSTORE_FILE` | Absolute path to the `.jks` keystore file |
| `KEYSTORE_PASSWORD` | Keystore password |
| `KEY_ALIAS` | Key alias (e.g. `auraos`) |
| `KEY_PASSWORD` | Key password |

If `KEYSTORE_FILE` is unset, `assembleRelease` falls back to the debug signing config (installable but not ideal for public distribution).

### Generate a release keystore (one-time)

```bash
keytool -genkeypair \
  -v \
  -keystore auraos-release.jks \
  -alias auraos \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -storepass YOUR_STORE_PASSWORD \
  -keypass YOUR_KEY_PASSWORD \
  -dname "CN=AuraOS, OU=AuraOS, O=AuraOS, L=Unknown, ST=Unknown, C=XX"
```

Keep this file safe and never commit it (`.gitignore` already excludes `*.jks`).

### Extract the signing cert SHA256 fingerprint

Needed for `assetlinks.json` (App Links / deep link verification):

```bash
keytool -list -v -keystore auraos-release.jks -alias auraos -storepass YOUR_STORE_PASSWORD \
  | grep "SHA256:" | awk '{print $2}'
```

Then update `public/.well-known/assetlinks.json` with the fingerprint (both in this repo and deploy to `auraos.space`).

## CI / GitHub Actions

On tag push (`v*`), `.github/workflows/build-apk.yml` builds the APK and publishes it to a GitHub Release.

### Required repo secrets

Set these in **Settings → Secrets and variables → Actions**:

| Secret | Value |
|---|---|
| `KEYSTORE_BASE64` | `base64 -w0 auraos-release.jks` |
| `KEYSTORE_PASSWORD` | Keystore password |
| `KEY_ALIAS` | Key alias (`auraos`) |
| `KEY_PASSWORD` | Key password |

```bash
# Encode the keystore for the secret
base64 -w0 auraos-release.jks
# Copy the output and paste as KEYSTORE_BASE64 in repo secrets
```

### Create a release

```bash
git tag v1.0.0
git push origin v1.0.0
```

The workflow builds, signs, and attaches `auraos-1.0.0.apk` to a GitHub Release.

## Publishing to OpenAPK

Once the APK is in a GitHub Release, submit the repo:

1. Go to https://www.openapk.net/submitapp/
2. Enter:
   - **App Title:** Aura OS
   - **Code Repository:** `https://github.com/burunndng/AOS`
   - **Your Name** and **Email**
3. Submit.

## F-Droid

`fdroid-metadata-reference.yml` provides the metadata template. F-Droid builds and signs from source automatically — no secrets needed.

## Asset Links (Deep Links)

`public/.well-known/assetlinks.json` must be published at `https://auraos.space/.well-known/assetlinks.json` to enable App Links auto-verification on Android.

After generating the keystore, replace the placeholder fingerprint with your real SHA256 fingerprint and deploy.
