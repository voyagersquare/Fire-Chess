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
VERSION_CODE="${VERSION_CODE:-2}"
VERSION_NAME="${VERSION_NAME:-1.0.0}"

BUILD_DIR="${ROOT_DIR}/build/release-cli"
GEN_DIR="${BUILD_DIR}/gen"
OBJ_DIR="${BUILD_DIR}/obj"
DEX_DIR="${BUILD_DIR}/dex"
OUT_APK="${ROOT_DIR}/build/Fire-Chess-v${VERSION_NAME}.apk"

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

echo "[1/7] Checking bundled web app assets..."
for f in index.html styles.css chess.min.js pieces.js data.js app.js; do
    if [ ! -f "${ROOT_DIR}/app/src/main/assets/${f}" ]; then
        echo "ERROR: Missing asset app/src/main/assets/${f}" >&2
        exit 1
    fi
done

echo "[2/7] Preparing release build directories..."
rm -rf "${BUILD_DIR}"
mkdir -p "${GEN_DIR}" "${OBJ_DIR}" "${DEX_DIR}" "$(dirname "${OUT_APK}")"

echo "[3/7] Compiling Android resources with aapt2..."
"${AAPT2}" compile --dir "${ROOT_DIR}/app/src/main/res" -o "${BUILD_DIR}/res.zip"

echo "[4/7] Linking manifest, resources, and assets (targetSdk=${TARGET_SDK}, release)..."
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

echo "[5/7] Compiling Java sources and converting to release DEX..."
mapfile -t JAVA_FILES < <(find "${ROOT_DIR}/app/src/main/java" "${GEN_DIR}" -name '*.java')
javac -source 17 -target 17 -bootclasspath "${PLATFORM_JAR}" -cp "${PLATFORM_JAR}" -d "${OBJ_DIR}" "${JAVA_FILES[@]}" 2>/dev/null || \
javac --release 17 -cp "${PLATFORM_JAR}" -d "${OBJ_DIR}" "${JAVA_FILES[@]}"

mapfile -t CLASS_FILES < <(find "${OBJ_DIR}" -name '*.class')
"${D8}" --release --lib "${PLATFORM_JAR}" --min-api "${MIN_SDK}" --output "${DEX_DIR}" "${CLASS_FILES[@]}"

echo "[6/7] Packaging, aligning, and signing release APK..."
(cd "${DEX_DIR}" && zip -q -u "${BUILD_DIR}/app-unaligned.apk" classes.dex)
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

echo "[7/7] Verifying release APK signature and metadata..."
"${APKSIGNER}" verify --verbose --print-certs "${OUT_APK}"
ls -lh "${OUT_APK}"
echo "SUCCESS! Built signed release APK: ${OUT_APK}"
