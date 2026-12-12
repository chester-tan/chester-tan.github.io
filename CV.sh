#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INPUT="${DIR}/CV.html"
OUTPUT="${DIR}/CV.pdf"
TMP_OUTPUT="${DIR}/.CV.pdf.tmp.$$"
trap 'rm -f "$TMP_OUTPUT"' EXIT

uri_encode_path() {
  local LC_ALL=C
  local raw="$1"
  local encoded=""
  local i char
  for ((i = 0; i < ${#raw}; i++)); do
    char="${raw:i:1}"
    case "$char" in
      [a-zA-Z0-9._~:/-]) encoded+="$char" ;;
      *) printf -v char '%%%02X' "'$char"; encoded+="$char" ;;
    esac
  done
  printf '%s' "$encoded"
}

if command -v cygpath >/dev/null 2>&1; then
  INPUT_PATH="$(cygpath -m "$INPUT")"
  INPUT_URL="file:///$(uri_encode_path "$INPUT_PATH")"
  OUTPUT_ARG="$(cygpath -w "$TMP_OUTPUT")"
else
  INPUT_URL="file://$(uri_encode_path "$INPUT")"
  OUTPUT_ARG="$TMP_OUTPUT"
fi

CHROME=""
for candidate in \
  google-chrome \
  google-chrome-stable \
  chromium \
  chromium-browser \
  chrome \
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  "/Applications/Chromium.app/Contents/MacOS/Chromium" \
  "/c/Program Files/Google/Chrome/Application/chrome.exe" \
  "/c/Program Files (x86)/Google/Chrome/Application/chrome.exe"
do
  if command -v "$candidate" >/dev/null 2>&1; then
    CHROME="$(command -v "$candidate")"
    break
  elif [[ -x "$candidate" ]]; then
    CHROME="$candidate"
    break
  fi
done

if [[ -z "$CHROME" ]]; then
  echo "Error: Chrome or Chromium not found." >&2
  exit 1
fi

"$CHROME" \
  --headless=new \
  --disable-gpu \
  --no-pdf-header-footer \
  --virtual-time-budget=5000 \
  --print-to-pdf="$OUTPUT_ARG" \
  "$INPUT_URL"

if [[ ! -s "$TMP_OUTPUT" ]]; then
  echo "Error: failed to generate non-empty PDF from ${INPUT}." >&2
  exit 1
fi

mv -f "$TMP_OUTPUT" "$OUTPUT"
