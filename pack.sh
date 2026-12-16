#!/usr/bin/env bash
set -euo pipefail
version=$(sed -nE "s/.*'TidalIsles-([0-9.]+)\.html'.*/\1/p" build.mjs)
game="TidalIsles-${version}.html"
archive="TidalIsles-Source-${version}.zip"
test -s "$game"
test ! -e "$archive"
files=("$game" README.md CHANGELOG.md LICENSE-three.txt index.html style.css *.js *.mjs *.py *.txt *.json pack.sh archive/*/*.json archive/*/*.txt)
printf '%s\n' "${files[@]}" | LC_ALL=C sort -u | xargs sha256sum > SHA256SUMS
sha256sum -c SHA256SUMS
zip -q "$archive" SHA256SUMS $(cut -c67- SHA256SUMS)
unzip -tq "$archive"
