#!/usr/bin/env bash
# Downloads the four libraries that are not bundled in this ZIP, at pinned versions,
# into ./vendor, then records SHA-256 checksums. Run once from the project root:
#   bash scripts/fetch-vendor-libs.sh
# After this, the site makes no requests to any CDN.
set -euo pipefail
cd "$(dirname "$0")/.."

fetch() {  # fetch <url> <destination>
  mkdir -p "$(dirname "$2")"
  echo "-> $2"
  curl -fsSL "$1" -o "$2"
}

fetch https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.4.1/papaparse.min.js        vendor/papaparse/papaparse.min.js
fetch https://cdnjs.cloudflare.com/ajax/libs/js-beautify/1.15.1/beautify.min.js       vendor/js-beautify/beautify.min.js
fetch https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js                vendor/sheetjs/xlsx.full.min.js
fetch https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui-bundle.js        vendor/swagger-ui/swagger-ui-bundle.js
fetch https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui.css              vendor/swagger-ui/swagger-ui.css

find vendor -type f \( -name '*.js' -o -name '*.css' \) -print0 | sort -z | xargs -0 sha256sum > vendor/CHECKSUMS.sha256
echo "Done. Checksums written to vendor/CHECKSUMS.sha256 - commit them with the files."
