#!/usr/bin/env bash
# Build the self-contained local-only PageMaker worker with the pinned open sources.
# Requires Emscripten 7.0.5, curl, tar, dpkg-deb and sha256sum.
set -euo pipefail
root="$(cd "$(dirname "$0")/../.." && pwd)"
cache="${1:-$(mktemp -d)}"
mkdir -p "$cache"; cd "$cache"
work="$(pwd)"
em++ --version | grep '7\.0\.5' >/dev/null || { echo 'Activate emsdk 7.0.5 first.' >&2; exit 1; }
fetch() {
  if [[ ! -f "$1" ]]; then curl -fL --retry 3 -o "$1" "$2"; fi
  echo "$3  $1" | sha256sum -c -
}
fetch libpagemaker-0.0.5.tar.xz https://dev-www.libreoffice.org/src/libpagemaker/libpagemaker-0.0.5.tar.xz 6411553abd9fc717a2ef3c62ac2e44b53eb3de59d2e86cd76fe1fea1185e7d84
fetch librevenge-0.0.7.tar.xz https://deb.debian.org/debian/pool/main/libr/librevenge/librevenge_0.0.7.orig.tar.xz 8ffaf60e29ba53a2becb662502987044d718cd5a79ee0dee173a8839b0f31360
fetch boost.deb https://deb.debian.org/debian/pool/main/b/boost1.83/libboost1.83-dev_1.83.0-4.2_amd64.deb 1f11fc6fb2ffe9378a0f0ebc8f2fd9223fb958b4a40bb9381c67a8857d947ca3
tar xf libpagemaker-0.0.5.tar.xz
tar xf librevenge-0.0.7.tar.xz
dpkg-deb -x boost.deb boost
pm="$work/libpagemaker-0.0.5"
rv="$work/librevenge-0.0.7"
mkdir -p "$root/src/reverse/native-assets"
em++ -std=c++17 -O2 -fexceptions -DNDEBUG -I "$pm/inc" -I "$rv/inc" -I "$work/boost/usr/include" \
  "$root/scripts/native-pmd/bridge.cpp" "$pm"/src/lib/*.cpp \
  "$rv"/src/lib/{RVNGBinaryData,RVNGProperty,RVNGPropertyList,RVNGPropertyListVector,RVNGString,RVNGStringVector,RVNGMemoryStream,RVNGOLEStream,RVNGZipStream,RVNGStreamImplementation,RVNGSVGDrawingGenerator}.cpp \
  -sUSE_ZLIB=1 -sMODULARIZE=1 -sEXPORT_ES6=1 -sENVIRONMENT=web,worker,node -sALLOW_MEMORY_GROWTH=1 -sINITIAL_MEMORY=33554432 -sMAXIMUM_MEMORY=268435456 -sDISABLE_EXCEPTION_CATCHING=0 -sFILESYSTEM=0 -sEXPORTED_FUNCTIONS='["_malloc","_free","_parse_native","_page_data"]' -sEXPORTED_RUNTIME_METHODS='["HEAPU8","UTF8ToString"]' -o "$root/src/reverse/native-assets/pagemaker.mjs"
chmod 644 "$root/src/reverse/native-assets/pagemaker.wasm"
