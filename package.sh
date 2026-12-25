#!/bin/sh
set -eu
cd "$(dirname "$0")"
version=$(node -p "require('./manifest.json').version")
mkdir -p releases
out="releases/agent-doctor-v$version.zip"
set -- manifest.json assets/icon.svg assets/icon.png assets/monitor.png assets/alert.png assets/diagnosis.png assets/recovery.png web/*.mjs web/*.css backend/*.mjs
for file do
  test -f "$file" || { echo "Missing $file" >&2; exit 1; }
done
zip -q -X -FS "$out" "$@"
unzip -t "$out"
