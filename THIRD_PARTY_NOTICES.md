# Third-party notices

The `lib/ocr/` directory vendors prebuilt Windows binaries of the following
open-source libraries, which the OCR helper (`ocr_cpp.exe`) loads at runtime.
They are unmodified builds produced by vcpkg (`tesseract:x64-windows`). Each remains under its own
license; full texts are available at the linked upstream projects.

| Binary | Project | License |
| --- | --- | --- |
| `tesseract55.dll` | [Tesseract OCR](https://github.com/tesseract-ocr/tesseract) | Apache-2.0 |
| `eng.traineddata`, `rus.traineddata` | [tessdata_fast](https://github.com/tesseract-ocr/tessdata_fast/tree/87416418657359cb625c412a48b6e1d6d41c29bd) | Apache-2.0 |
| `leptonica-1.87.0.dll` | [Leptonica](http://www.leptonica.org/) | BSD 2-Clause (Leptonica License) |
| `libpng16.dll` | [libpng](http://www.libpng.org/pub/png/libpng.html) | PNG Reference Library License |
| `jpeg62.dll` | [libjpeg-turbo](https://libjpeg-turbo.org/) | IJG, BSD 3-Clause, zlib |
| `libwebp.dll`, `libwebpmux.dll`, `libsharpyuv.dll` | [libwebp](https://chromium.googlesource.com/webm/libwebp) | BSD 3-Clause |
| `openjp2.dll` | [OpenJPEG](https://www.openjpeg.org/) | BSD 2-Clause |
| `tiff.dll` | [LibTIFF](http://www.simplesystems.org/libtiff/) | libtiff License (MIT-style) |
| `gif.dll` | [giflib](https://giflib.sourceforge.net/) | MIT |
| `z.dll` | [zlib](https://zlib.net/) | zlib License |
| `zstd.dll` | [Zstandard](https://facebook.github.io/zstd/) | BSD 3-Clause |
| `lz4.dll` | [LZ4](https://lz4.org/) | BSD 2-Clause |
| `liblzma.dll` | [XZ Utils](https://tukaani.org/xz/) | 0BSD |
| `bz2.dll` | [bzip2](https://sourceware.org/bzip2/) | bzip2 License (BSD-style) |
| `archive.dll` | [libarchive](https://www.libarchive.org/) | BSD 2-Clause |
| `libcrypto-3-x64.dll` | [OpenSSL 3](https://www.openssl.org/) | Apache-2.0 |
| `libcurl.dll` | [curl](https://curl.se/) | curl License (MIT-style) |

Item price data is provided by the community-run
[tarkov.dev](https://tarkov.dev/) project ([the-hideout](https://github.com/the-hideout),
MIT) and optionally by [Tarkov Market](https://tarkov-market.com/) with an API key.
