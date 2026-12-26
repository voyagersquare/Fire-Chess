#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SDK_DIR="${ANDROID_HOME:-/opt/android-sdk}"
BUILD_TOOLS="${SDK_DIR}/build-tools/35.0.0"
PLATFORM_JAR="${SDK_DIR}/platforms/android-34/android.jar"

AAPT2="${BUILD_TOOLS}/aapt2"
D8="${BUILD_TOOLS}/d8"
ZIPALIGN="${BUILD_TOOLS}/zipalign"
APKSIGNER="${BUILD_TOOLS}/apksigner"

PACKAGE_NAME="com.voyagersquare.firechess"
MIN_SDK="26"
TARGET_SDK="33"
VERSION_CODE="1"
VERSION_NAME="1.0.0"

BUILD_DIR="${ROOT_DIR}/build/cli"
GEN_DIR="${BUILD_DIR}/gen"
OBJ_DIR="${BUILD_DIR}/obj"
DEX_DIR="${BUILD_DIR}/dex"
OUT_APK="${ROOT_DIR}/build/Fire-Chess-debug.apk"
DEBUG_KS="${HOME}/.android/debug.keystore"

echo "[1/7] Checking bundled web app assets..."
for f in index.html styles.css chess.min.js pieces.js data.js app.js; do
    if [ ! -f "${ROOT_DIR}/app/src/main/assets/${f}" ]; then
        echo "ERROR: Missing asset app/src/main/assets/${f}" >&2
        exit 1
    fi
done
echo "All web app assets present."

echo "[2/7] Preparing build directories..."
rm -rf "${BUILD_DIR}"
mkdir -p "${GEN_DIR}" "${OBJ_DIR}" "${DEX_DIR}" "$(dirname "${OUT_APK}")" "$(dirname "${DEBUG_KS}")"

echo "[3/7] Compiling Android resources with aapt2..."
"${AAPT2}" compile --dir "${ROOT_DIR}/app/src/main/res" -o "${BUILD_DIR}/res.zip"

echo "[4/7] Linking manifest, resources, and assets (targetSdk=${TARGET_SDK})..."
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

echo "[5/7] Compiling Java sources and converting to DEX..."
mapfile -t JAVA_FILES < <(find "${ROOT_DIR}/app/src/main/java" "${GEN_DIR}" -name '*.java')
javac -source 17 -target 17 -bootclasspath "${PLATFORM_JAR}" -cp "${PLATFORM_JAR}" -d "${OBJ_DIR}" "${JAVA_FILES[@]}" 2>/dev/null || \
javac --release 17 -cp "${PLATFORM_JAR}" -d "${OBJ_DIR}" "${JAVA_FILES[@]}"

mapfile -t CLASS_FILES < <(find "${OBJ_DIR}" -name '*.class')
"${D8}" --lib "${PLATFORM_JAR}" --min-api "${MIN_SDK}" --output "${DEX_DIR}" "${CLASS_FILES[@]}"

echo "[6/7] Packaging, aligning, and signing APK..."
(cd "${DEX_DIR}" && zip -q -u "${BUILD_DIR}/app-unaligned.apk" classes.dex)
"${ZIPALIGN}" -f -p 4 "${BUILD_DIR}/app-unaligned.apk" "${BUILD_DIR}/app-aligned.apk"

if [ ! -f "${DEBUG_KS}" ]; then
    keytool -genkeypair -v \
        -keystore "${DEBUG_KS}" \
        -storepass android \
        -alias androiddebugkey \
        -keypass android \
        -keyalg RSA \
        -keysize 2048 \
        -validity 10000 \
        -dname "CN=Android Debug,O=Android,C=US" >/dev/null 2>&1
fi

"${APKSIGNER}" sign \
    --ks "${DEBUG_KS}" \
    --ks-pass pass:android \
    --ks-key-alias androiddebugkey \
    --key-pass pass:android \
    --v1-signing-enabled true \
    --v2-signing-enabled true \
    --v3-signing-enabled true \
    --out "${OUT_APK}" \
    "${BUILD_DIR}/app-aligned.apk"

echo "[7/7] Verifying APK signature and metadata..."
"${APKSIGNER}" verify --print-certs "${OUT_APK}"
ls -lh "${OUT_APK}"
echo "SUCCESS! Built signed Android 13 APK: ${OUT_APK}"
