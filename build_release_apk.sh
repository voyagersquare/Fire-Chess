#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SDK_DIR="${ANDROID_HOME:-/opt/android-sdk}"
BUILD_TOOLS="${SDK_DIR}/build-tools/35.0.0"
PLATFORM_JAR="${SDK_DIR}/platforms/android-36/android.jar"

AAPT2="${BUILD_TOOLS}/aapt2"
D8="${BUILD_TOOLS}/d8"
ZIPALIGN="${BUILD_TOOLS}/zipalign"
APKSIGNER="${BUILD_TOOLS}/apksigner"

PACKAGE_NAME="com.voyagersquare.firechess"
MIN_SDK="24"
TARGET_SDK="36"
VERSION_CODE="${VERSION_CODE:-6}"
VERSION_NAME="${VERSION_NAME:-1.4.0}"

BUILD_DIR="${ROOT_DIR}/build/release-cli"
GEN_DIR="${BUILD_DIR}/gen"
OBJ_DIR="${BUILD_DIR}/obj"
DEX_DIR="${BUILD_DIR}/dex"
JNI_DIR="${ROOT_DIR}/build/jniLibs"
SF_SO="${JNI_DIR}/arm64-v8a/libstockfish.so"
SF_URL="https://github.com/official-stockfish/Stockfish/releases/download/sf_19/stockfish-android-arm64-universal.tar.gz"
OUT_APK="${ROOT_DIR}/build/Fire-Chess-v${VERSION_NAME}-Stockfish19.apk"

KS_PATH="${KS_PATH:-${HOME}/.android/firechess-release.jks}"
KEY_ALIAS="${KEY_ALIAS:-firechess}"
KS_PASS_FILE="${KS_PASS_FILE:-${HOME}/.android/firechess-release.pass}"

if [ -z "${KS_PASS:-}" ]; then
    if [ -f "${KS_PASS_FILE}" ]; then
        KS_PASS="$(cat "${KS_PASS_FILE}")"
    else
        echo "ERROR: Set KS_PASS or provide ${KS_PASS_FILE}" >&2
        exit 1
    fi
fi
KEY_PASS="${KEY_PASS:-${KS_PASS}}"

if [ ! -f "${KS_PATH}" ]; then
    echo "ERROR: Keystore not found at ${KS_PATH}" >&2
    exit 1
fi

echo "[1/8] Checking bundled web app assets..."
for f in index.html styles.css chess.min.js pieces.js data.js i18n.js app.js m2_core.js study_lessons.js online_tv.js lichess_puzzles.json famous_games.json eco_openings.tsv STOCKFISH_LICENSE.txt; do
    if [ ! -f "${ROOT_DIR}/app/src/main/assets/${f}" ]; then
        echo "ERROR: Missing asset app/src/main/assets/${f}" >&2
        exit 1
    fi
done

echo "[2/8] Ensuring official Stockfish 19 ARM64 binary is present..."
if [ ! -f "${SF_SO}" ]; then
    mkdir -p "${ROOT_DIR}/build/sf19" "$(dirname "${SF_SO}")"
    curl -sSL "${SF_URL}" -o "${ROOT_DIR}/build/sf19/sf19.tar.gz"
    tar -xzf "${ROOT_DIR}/build/sf19/sf19.tar.gz" -C "${ROOT_DIR}/build/sf19" stockfish/stockfish-android-arm64-universal
    cp "${ROOT_DIR}/build/sf19/stockfish/stockfish-android-arm64-universal" "${SF_SO}"
    chmod 755 "${SF_SO}"
fi
ls -lh "${SF_SO}"

echo "[3/8] Preparing release build directories..."
rm -rf "${BUILD_DIR}"
mkdir -p "${GEN_DIR}" "${OBJ_DIR}" "${DEX_DIR}" "$(dirname "${OUT_APK}")"

echo "[4/8] Compiling Android resources with aapt2..."
"${AAPT2}" compile --dir "${ROOT_DIR}/app/src/main/res" -o "${BUILD_DIR}/res.zip"

echo "[5/8] Linking manifest, resources, and assets (targetSdk=${TARGET_SDK}, version=${VERSION_NAME})..."
python3 -c '
from pathlib import Path
import sys
src = Path(sys.argv[1]).read_text(encoding="utf-8")
if "package=" not in src:
    src = src.replace("<manifest ", "<manifest package=\"" + sys.argv[3] + "\" ", 1)
Path(sys.argv[2]).write_text(src, encoding="utf-8")
' "${ROOT_DIR}/app/src/main/AndroidManifest.xml" "${BUILD_DIR}/AndroidManifest.xml" "${PACKAGE_NAME}"

"${AAPT2}" link \
    -o "${BUILD_DIR}/app-unaligned.apk" \
    -I "${PLATFORM_JAR}" \
    --manifest "${BUILD_DIR}/AndroidManifest.xml" \
    -A "${ROOT_DIR}/app/src/main/assets" \
    --java "${GEN_DIR}" \
    --min-sdk-version "${MIN_SDK}" \
    --target-sdk-version "${TARGET_SDK}" \
    --version-code "${VERSION_CODE}" \
    --version-name "${VERSION_NAME}" \
    --auto-add-overlay \
    "${BUILD_DIR}/res.zip"

echo "[6/8] Compiling Java sources and converting to release DEX..."
mapfile -t JAVA_FILES < <(find "${ROOT_DIR}/app/src/main/java" "${GEN_DIR}" -name '*.java')
javac -source 17 -target 17 -bootclasspath "${PLATFORM_JAR}" -cp "${PLATFORM_JAR}" -d "${OBJ_DIR}" "${JAVA_FILES[@]}" 2>/dev/null || \
javac --release 17 -cp "${PLATFORM_JAR}" -d "${OBJ_DIR}" "${JAVA_FILES[@]}"

mapfile -t CLASS_FILES < <(find "${OBJ_DIR}" -name '*.class')
"${D8}" --release --lib "${PLATFORM_JAR}" --min-api "${MIN_SDK}" --output "${DEX_DIR}" "${CLASS_FILES[@]}"

echo "[7/8] Packaging classes.dex + lib/arm64-v8a/libstockfish.so, aligning, and signing..."
(cd "${DEX_DIR}" && zip -q -u "${BUILD_DIR}/app-unaligned.apk" classes.dex)
mkdir -p "${BUILD_DIR}/lib/arm64-v8a"
cp "${SF_SO}" "${BUILD_DIR}/lib/arm64-v8a/libstockfish.so"
(cd "${BUILD_DIR}" && zip -q -u -6 "app-unaligned.apk" lib/arm64-v8a/libstockfish.so)
"${ZIPALIGN}" -f -p 4 "${BUILD_DIR}/app-unaligned.apk" "${BUILD_DIR}/app-aligned.apk"

"${APKSIGNER}" sign \
    --ks "${KS_PATH}" \
    --ks-pass "pass:${KS_PASS}" \
    --ks-key-alias "${KEY_ALIAS}" \
    --key-pass "pass:${KEY_PASS}" \
    --v1-signing-enabled true \
    --v2-signing-enabled true \
    --v3-signing-enabled true \
    --out "${OUT_APK}" \
    "${BUILD_DIR}/app-aligned.apk"

echo "[8/8] Verifying release APK signature and contents..."
"${APKSIGNER}" verify --verbose --print-certs "${OUT_APK}"
ls -lh "${OUT_APK}"
echo "SUCCESS! Built signed Stockfish 19 release APK: ${OUT_APK}"
