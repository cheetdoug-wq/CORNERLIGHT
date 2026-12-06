# Getting Cornerlight.ipa onto your iPhone (from a Chromebook)

The repo has the full Xcode project (`ios/`) and a GitHub Actions workflow
(`.github/workflows/ios-build.yml`). The workflow builds and signs the app on a
GitHub macOS machine, so you never need a Mac.

**Steps marked 🍎 need a paid Apple Developer Program membership ($99/year,
developer.apple.com/programs).** A free Apple ID can't be used: it can only sign
apps from Xcode on a Mac, and it can't make the certificate and profile a cloud
build needs. Every other step is free.

> Want to play right now? Open the playable HTML link in Safari, then Share →
> **Add to Home Screen**. It runs offline in landscape. The app below is the same game.

---

## 1. Make a signing key (Chromebook, free)

Turn on Linux: Settings → Advanced → Developers → Linux development environment.
Then open the **Terminal** app. Google Cloud Shell works too.

```bash
mkdir ~/cornerlight-signing && cd ~/cornerlight-signing
```

```bash
openssl req -new -newkey rsa:2048 -nodes -keyout cornerlight.key -out cornerlight.csr -subj "/CN=Cornerlight Signing/C=US"
```

Keep `cornerlight.key` private. Never commit it.

## 2. Certificate 🍎

1. Go to developer.apple.com → Account → **Certificates** → **+**.
2. Pick **Apple Distribution**, which is used for Ad Hoc installs. Upload `cornerlight.csr`.
3. Download the `.cer` file into `~/cornerlight-signing` and rename it `cornerlight.cer`. Then run:

```bash
openssl x509 -inform DER -in cornerlight.cer -out cornerlight.pem
```

```bash
openssl pkcs12 -export -legacy -inkey cornerlight.key -in cornerlight.pem -out cornerlight.p12
```

Choose an export password and remember it. If your OpenSSL says `-legacy` is
unknown, run the same command without it.

## 3. Register your iPhone 🍎

Apple needs your iPhone's **UDID**.

- **Without a Mac:** open a UDID-lookup site such as `udid.tech` in Safari on the iPhone. It installs a temporary profile that shows the UDID. This is a third-party service, so delete the profile afterwards.
- **From a Windows PC:** iTunes or the Apple Devices app also shows the UDID.

Then go to developer.apple.com → **Devices** → **+**, and paste the UDID.

## 4. App ID and provisioning profile 🍎

1. **Identifiers** → **+** → App IDs → App. Choose an explicit Bundle ID, for example `com.yourname.cornerlight`. No extra capabilities are needed.
2. **Profiles** → **+** → **Ad Hoc**. Select that App ID, your Apple Distribution certificate, and your iPhone.
3. Download the `.mobileprovision` into `~/cornerlight-signing` and rename it `cornerlight.mobileprovision`.

## 5. Put the secrets in GitHub (free)

```bash
base64 -w0 cornerlight.p12 > p12.txt
```

```bash
base64 -w0 cornerlight.mobileprovision > profile.txt
```

On GitHub, open the repo → **Settings → Secrets and variables → Actions → New repository secret**, and add:

| Secret | Value |
|---|---|
| `IOS_CERTIFICATE_P12_BASE64` | contents of `p12.txt` |
| `IOS_CERTIFICATE_PASSWORD` | the export password from step 2 |
| `IOS_PROVISIONING_PROFILE_BASE64` | contents of `profile.txt` |
| `IOS_BUNDLE_ID` | *(optional)* only if your App ID is a wildcard |

The signing credentials live only in GitHub Secrets. The workflow puts them in a
temporary keychain and deletes it when the build ends.

## 6. Build (free)

On GitHub, open **Actions → Build iOS app → Run workflow**. The workflow file must be on
the repository's default branch; merge the branch into `main` first if needed.
The build takes about 5–10 minutes. Private repos spend GitHub Actions minutes,
and macOS minutes count 10×.

When it's green, open the run and download the **Cornerlight-ipa-ad-hoc** artifact.
It's a .zip that contains `Cornerlight.ipa`.

If you haven't added the secrets yet, the run still finishes and uploads
**Cornerlight-UNSIGNED-ipa**. That only proves the project builds; it **cannot be
installed** on a normal iPhone.

## 7. Install on the iPhone

An Ad Hoc IPA installs over the air from a link:

- **Easiest:** upload `Cornerlight.ipa` to an Ad Hoc install service such as Diawi (diawi.com, a third party). Open the link it gives you **in Safari on the iPhone** and tap Install.
- **Self-hosted:** host the IPA plus a `manifest.plist` on any HTTPS server, and open `itms-services://?action=download-manifest&url=https://…/manifest.plist`.

Only an iPhone whose UDID is in the profile can run the app. To add another
device, add it in step 3, regenerate the profile in step 4, and update the secret.

**Alternative: TestFlight 🍎.** This needs no UDID, and builds last 90 days.
1. Make an **App Store** profile instead of Ad Hoc.
2. Create the app in App Store Connect.
3. Add the secrets `ASC_KEY_ID`, `ASC_ISSUER_ID` and `ASC_KEY_P8_BASE64`, from an App Store Connect API key.

The workflow then uploads the build, and you install it with the TestFlight app.

**If you used an Apple *Development* certificate and an "iOS App Development" profile instead:**
iOS 16+ asks you to turn on Settings → Privacy & Security → **Developer Mode**
and restart the phone before the app opens.

## What's in the box

```
game/src/*.js          game source (Canvas 2D, WebAudio, no external assets)
game/build.mjs         node game/build.mjs -> dist/Cornerlight.html + ios/Cornerlight/Web/index.html
ios/Cornerlight.xcodeproj
ios/Cornerlight/       AppDelegate.swift, GameViewController.swift (WKWebView host), Info.plist, Assets.xcassets, Web/
ios/project.yml        optional XcodeGen spec to regenerate the project
.github/workflows/ios-build.yml
```

How the app is built:

- **Landscape only.** The status bar and home indicator are hidden, and edge gestures are deferred so swipes don't leave the game.
- **Multitouch** comes from WKWebView pointer events.
- **Fully offline.** Navigation away from the bundled file is blocked.
- **Saves are bundled.** Every save is also written to `Application Support/cornerlight_save.json` and handed back to the game at launch, so progress survives iOS clearing web storage.
- **Pauses** when you leave the app.
