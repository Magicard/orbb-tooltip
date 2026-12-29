#!/usr/bin/env bash
# Linux x64 build host. Stage native helpers away from the tracked English binaries.
set -euo pipefail
cd "$(dirname "$0")/.."
work=$(mktemp -d "${RUNNER_TEMP:-/tmp}/orbb.XXXXXX")
export ORBB_OCR_DIR="$work/ocr"
mkdir "$ORBB_OCR_DIR" "$work/llvm" "$work/nsis"
fetch() {
  curl --fail --silent --show-error --location --retry 3 "$1" -o "$work/$2"
  echo "$3  $work/$2" | sha256sum --check
}

fetch https://github.com/mstorsjo/llvm-mingw/releases/download/20261215/llvm-mingw-20261215-ucrt-ubuntu-22.04-x86_64.tar.xz llvm.tar.xz 7f4e94c4c3a22644d55d161c15c3c0cb4aae2373a83af87e460bb8c0af7058be
fetch https://codeload.github.com/tesseract-ocr/tesseract/tar.gz/refs/tags/5.5.0 tess.tar.gz f2fb34ca035b6d087a42875a35a7a5c4155fa9979c6132365b1e5a28ebc3fc11
fetch https://codeload.github.com/DanBloomberg/leptonica/tar.gz/refs/tags/1.87.0 lept.tar.gz fa2b40c5caea96d1bb93a97486262aed8731b69ce25a84a6bf5d25323e33f631
tar -xJf "$work/llvm.tar.xz" -C "$work/llvm" --strip-components=1
tar -xzf "$work/tess.tar.gz" -C "$work"
tar -xzf "$work/lept.tar.gz" -C "$work"
ln -s leptonica-1.87.0/src "$work/leptonica"
echo '#define L_LITTLE_ENDIAN' > "$work/leptonica/endianness.h"
headers="$work/tesseract-5.5.0/include"
sed -e 's/@GENERIC_MAJOR_VERSION@/5/g' -e 's/@GENERIC_MINOR_VERSION@/5/g' \
  -e 's/@GENERIC_MICRO_VERSION@/0/g' -e 's/@PACKAGE_VERSION@/5.5.0/g' \
  "$headers/tesseract/version.h.in" > "$headers/tesseract/version.h"

# Build import libraries for the C APIs of the same DLLs shipped upstream.
export PATH="$work/llvm/bin:$PATH"
for lib in tesseract55 leptonica-1.87.0; do
  {
    printf 'LIBRARY %s.dll\nEXPORTS\n' "$lib"
    llvm-readobj --coff-exports "lib/ocr/$lib.dll" | awk '$1=="Name:" && $2 ~ /^[a-zA-Z_][a-zA-Z_0-9]*$/ {print $2}'
  } > "$work/$lib.def"
  llvm-dlltool -m i386:x86-64 -d "$work/$lib.def" -l "$work/$lib.lib"
done
for name in ocr_cpp configure_screen; do
  x86_64-w64-mingw32-clang++ -std=c++20 -O2 -static -DNDEBUG -DTESS_IMPORTS -D_WIN32_WINNT=0x0A00 \
    -I"$headers" -I"$work" -Ilib/ocr_cpp/packages/nlohmann.json.3.12.0/build/native/include \
    "lib/$name/$name.cpp" -o "$ORBB_OCR_DIR/$name.exe" "$work/tesseract55.lib" \
    "$work/leptonica-1.87.0.lib" -lgdi32 -lshcore -luser32
done
cp lib/ocr/{*.dll,eng.traineddata,rus.traineddata,scanningConfig.json} \
  THIRD_PARTY_NOTICES.md "$work/tesseract-5.5.0/LICENSE" "$ORBB_OCR_DIR/"

# The Debian NSIS build includes the amd64-unicode installer target.
mirror=https://deb.debian.org/debian/pool/main/n/nsis
fetch "$mirror/nsis_3.11-1_amd64.deb" compiler.deb e6eb6ffb70f0df09e95dedb2d2cf55ad3c2679f7c2ae357d0c00cc4c83178690
fetch "$mirror/nsis-common_3.11-1_all.deb" common.deb 103a3284c1a5356efa0aba90fdfc391c3cde8e7df8726377cef0f98471584047
dpkg-deb -x "$work/compiler.deb" "$work/nsis"
dpkg-deb -x "$work/common.deb" "$work/nsis"
export PATH="$work/nsis/usr/bin:$PATH"
export NSISDIR="$work/nsis/usr/share/nsis"
fetch https://download.visualstudio.microsoft.com/download/pr/ced55bd0-7b56-4221-832d-ba87f2f40e8c/CC0FF0EB1DC3F5188AE6300FAEF32BF5BEEBA4BDD6E8E445A9184072096B713B/VC_redist.x64.exe VC_redist.x64.exe cc0ff0eb1dc3f5188ae6300faef32bf5beeba4bdd6e8e445a9184072096b713b

export WINE_BINARY="${WINE_BINARY:-/usr/lib/wine/wine64}"
npm run package -- --platform=win32 --arch=x64
node scripts/windows-setup.mjs out/ORBBToolTip-win32-x64 "$work/VC_redist.x64.exe"
