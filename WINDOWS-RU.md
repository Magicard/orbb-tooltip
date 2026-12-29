# ORBB ToolTip for Windows x64 · Russian and English item names

This branch is based on Magicard/orbb-tooltip at `adbdd2056147cc723cb5d289fda4631be15d2856`. It adds bilingual item recognition and keeps the interface in English.

**The existing `lib/ocr/ocr_cpp.exe` is the upstream English-only scanner.** Pulling this branch updates its C++ source and adds the Russian model. The native scanner must be rebuilt before Russian OCR works. Electron Forge packages the scanner it finds on disk.

## Review and test

The Windows preview archive received a reported antivirus warning. The affected file and cause are still unknown. This branch excludes the preview executable and archive. Keep protection enabled and leave any flagged files quarantined pending review. The code has not been verified in a live Tarkov session.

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

## First run

1. Close other copies of ORBB. This app shares the upstream settings in `%APPDATA%\tarkov-price-tooltip`. Back up `user-config.json` if needed and keep any API keys private.
2. Enable tooltips in Settings and select the correct market. Use Tarkov in Borderless mode on the primary monitor. ORBB's Frameless Mode only affects its own window.
3. Hover an item until Tarkov shows its name. Moving the mouse clears the extra tooltip. Both languages use the same scanner with no language switch.
4. If neither language works, use the original calibration procedure. Hover an item with its tooltip visible, press F6 twice without moving the mouse, wait for completion, then restart ORBB.

## What to check

- Try Видеокарта, Блок питания and equipment containing Latin model codes. Try an English item if available. Check a trader tooltip and one near the right screen edge.
- Distinguish a missing overlay from a missing flea price. The seasonal feed can have no quote even when the trader value is available. Old quote indicates a scan older than a day or an unknown scan date. No regular PvP prices are substituted.
- Seasonal flea quotes use the market currency. RUB comparisons use the seasonal trader purchase rate for that currency, with the API base price as a fallback. A missing conversion rate contributes no flea value to totals.
- Enable Frameless Mode, open Settings again, then turn it off. If necessary close ORBB and set isFrameless to false in user-config.json. Keep your other settings.
- If a match is wrong, a cropped picture of the native tooltip and overlay, your resolution and Windows scaling are useful for reproducing it. Avoid including account details.

The fork leaves game-log monitoring, the quest panel, its map and Tracker synchronization disabled. Static quest and hideout requirements still come from tarkov.dev. No game files or game memory are accessed for recognition.
