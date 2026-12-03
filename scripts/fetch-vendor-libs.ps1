# Windows version of fetch-vendor-libs.sh. Run from the project root:
#   powershell -ExecutionPolicy Bypass -File scripts\fetch-vendor-libs.ps1
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$files = @{
  'vendor/papaparse/papaparse.min.js'     = 'https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.4.1/papaparse.min.js'
  'vendor/js-beautify/beautify.min.js'    = 'https://cdnjs.cloudflare.com/ajax/libs/js-beautify/1.15.1/beautify.min.js'
  'vendor/sheetjs/xlsx.full.min.js'       = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js'
  'vendor/swagger-ui/swagger-ui-bundle.js'= 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui-bundle.js'
  'vendor/swagger-ui/swagger-ui.css'      = 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui.css'
}
foreach ($dest in $files.Keys) {
  New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
  Write-Host "-> $dest"
  Invoke-WebRequest -UseBasicParsing -Uri $files[$dest] -OutFile $dest
}
Get-ChildItem vendor -Recurse -Include *.js,*.css | Sort-Object FullName | ForEach-Object {
  "{0}  {1}" -f (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLower(), (Resolve-Path -Relative $_.FullName)
} | Set-Content vendor/CHECKSUMS.sha256
Write-Host 'Done. Checksums written to vendor/CHECKSUMS.sha256 - commit them with the files.'
