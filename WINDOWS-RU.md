# ORBB ToolTip for Windows x64 · Russian and English item names

This branch is based on Magicard/orbb-tooltip at `adbdd2056147cc723cb5d289fda4631be15d2856`. It adds bilingual item recognition and a Russian interface.

## Install the Windows preview

Get `ORBBToolTip-RU-Setup-x64.exe` from the [fork's releases](https://github.com/Lobseer/orb-tooltip-ru/releases). Exit any running copy first (right-click its tray icon, then Exit). For a copy that needs no installation, get `ORBBToolTip-RU-Portable-x64.zip`, extract the whole folder and run `ORBBToolTip.exe`. The installer adds **ORBB ToolTip RU** to the Start menu and includes both OCR models. If the Visual C++ runtime is missing, Microsoft’s installer opens. Windows Settings → Apps removes ORBB and preserves the shared user settings.

Preview builds are unsigned. Keep browser and Windows protection on. If either blocks a download, leave it blocked and report the exact message and filename.

## Building from source

**The `lib/ocr/ocr_cpp.exe` in this branch is rebuilt from its C++ source and reads Russian and English.** It and `configure_screen.exe` were compiled with LLVM-MinGW, using the same flags as `scripts/build-windows-ci.sh`. Rebuild them after changing the native source. Electron Forge packages the scanner it finds on disk.

## Review and test

A browser blocked an earlier preview ZIP. The affected file and cause are still unknown. This branch excludes the preview executable and archive. Keep protection enabled and leave any flagged files quarantined pending review. The code has not been verified in a live Tarkov session.

The Russian language model comes from [tessdata_fast](https://github.com/tesseract-ocr/tessdata_fast/blob/87416418657359cb625c412a48b6e1d6d41c29bd/rus.traineddata). Its SHA-256 is `e16e5e036cce1d9ec2b00063cf8b54472625b9e14d893a169e2b0dedeb4df225`.

After reviewing the source and dependencies, use Node.js 22 and npm at the repository root. These tests mock the Windows interfaces and do not launch the scanner. The upstream lockfile failed `npm ci` in Cloud, so the install below keeps it unchanged.

```powershell
npm install --no-save
node -r ts-node/register/transpile-only --test tests/tooltip.cjs
npx --no-install tsc --noEmit
```

## Windows build

Use Windows 10 or 11 x64, the Microsoft Visual C++ x64 runtime, Visual Studio 2022 Build Tools with Desktop development with C++, the Windows SDK and vcpkg. Use Developer PowerShell after security review. Building writes the executable and runtime libraries to `lib/ocr`. Check the build result and scan the output before launching it.

```powershell
vcpkg install tesseract:x64-windows
vcpkg integrate install
msbuild lib\ocr_cpp\ocr_cpp.vcxproj /p:Configuration=Release /p:Platform=x64 /p:PlatformToolset=v143
```

For a verified build, `npm start` runs the development app. `npm run package` produces the portable folder under `out`.

### Build the single-file installer

Use NSIS 3.11 with x64 target support and put `makensis` on PATH. Rebuild both native projects with the same toolchain. The setup script uses the [Microsoft Visual C++ x64 redistributable](https://download.visualstudio.microsoft.com/download/pr/ced55bd0-7b56-4221-832d-ba87f2f40e8c/CC0FF0EB1DC3F5188AE6300FAEF32BF5BEEBA4BDD6E8E445A9184072096B713B/VC_redist.x64.exe) and checks its SHA-256. Save that file as `out/VC_redist.x64.exe`.

```powershell
msbuild lib\configure_screen\configure_screen.vcxproj /p:Configuration=Release /p:Platform=x64 /p:PlatformToolset=v143
npm run package -- --platform=win32 --arch=x64
Push-Location out\ORBBToolTip-win32-x64\resources\ocr
try {
  .\ocr_cpp.exe --check-languages
  if ($LASTEXITCODE -ne 0) { throw "Both OCR models must load" }
} finally { Pop-Location }
node scripts/windows-setup.mjs
```

The installer and checksum are written to `out/setup`. For a clean staging directory set `ORBB_OCR_DIR` to an absolute directory named `ocr` containing the rebuilt helpers, runtime DLLs, language data, notices and scanning configuration. `ORBB_ELECTRON_ZIP_DIR` optionally points Forge to a verified local Electron archive directory. The default paths are unchanged.

### Publish a release

Push a version tag. GitHub Actions then runs the tests, builds the app, scans it with ClamAV, checks both OCR models on Windows and puts the zip, installer and checksums on a draft release.

```powershell
git tag v1.5.2-ru.1
git push origin v1.5.2-ru.1
```

Review the draft on the Releases page and press Publish. Raise the last number for the next release. A published version is never overwritten.

## First run

1. Exit other copies of ORBB. This app shares the upstream settings in `%APPDATA%\tarkov-price-tooltip`. Back up `user-config.json` if needed and keep any API keys private.
2. Enable tooltips in Settings and select the correct market. Use Tarkov in Borderless mode on the primary monitor. ORBB's Frameless Mode only affects its own window.
3. Hover an item until Tarkov shows its name. Moving the mouse clears the extra tooltip. Both languages use the same scanner with no language switch.
4. If neither language works, use the original calibration procedure. Hover an item with its tooltip visible, press F6 twice without moving the mouse, wait for completion, then choose Exit in the tray menu and start ORBB again.

## Tray icon

Closing or minimizing the window hides it in the tray and the overlay keeps working. Click the icon to bring the window back. Right-click it for Settings and Exit, which is how to quit the app. Starting ORBB again while it is running reopens the same window. The search log does not record items while the window is hidden.

## Interface language

The app and overlay start in Russian. Switch between Русский and English at the top of Settings; it applies at once and does not affect recognition. Item, trader, quest and hideout names come from tarkov.dev, with English shown where a Russian name is unavailable. The disabled quest panel, map and Tracker settings are not translated.

## What to check

- Try Видеокарта, Блок питания and equipment containing Latin model codes. Try an English item if available. Check a trader tooltip and one near the right screen edge.
- Distinguish a missing overlay from a missing flea price. The seasonal feed can have no quote even when the trader value is available. Old quote indicates a scan older than a day or an unknown scan date. No regular PvP prices are substituted.
- Seasonal flea quotes use the market currency. RUB comparisons use the seasonal trader purchase rate for that currency, with the API base price as a fallback. A missing conversion rate contributes no flea value to totals.
- Enable Frameless Mode, open Settings again, then turn it off. If necessary exit ORBB from the tray and set isFrameless to false in user-config.json. Keep your other settings.
- If a match is wrong, a cropped picture of the native tooltip and overlay, your resolution and Windows scaling are useful for reproducing it. Avoid including account details.

The fork leaves game-log monitoring, the quest panel, its map and Tracker synchronization disabled. Static quest and hideout requirements still come from tarkov.dev. No game files or game memory are accessed for recognition.
