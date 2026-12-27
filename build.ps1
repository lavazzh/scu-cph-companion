#requires -Version 7
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$dist = Join-Path $PSScriptRoot 'dist'
New-Item -ItemType Directory -Path $dist -Force | Out-Null
$vsix = Join-Path $dist 'scu-c-template.vsix'
$zip = Join-Path $dist 'scu-cph-companion.zip'
$vsce = if ($IsWindows) {'vsce.cmd'} else {'vsce'}
Push-Location SCU-Template
try {
  & (Join-Path $PSScriptRoot "tests/node_modules/.bin/$vsce") package --no-dependencies --skip-license --out $vsix
  if ($LASTEXITCODE) { throw 'VSIX packaging failed' }
} finally { Pop-Location }
$manifest = Get-Content SCU-C/manifest.json -Raw | ConvertFrom-Json
$files = @('README.md','SCU-C/manifest.json','SCU-C/LICENSE','SCU-C/js/background.js','SCU-C/js/scu.js')
$files += $manifest.icons.PSObject.Properties.Value | ForEach-Object { "SCU-C/$_" }
$stream = [IO.File]::Create($zip)
$archive = [IO.Compression.ZipArchive]::new($stream,'Create')
try {
  $files += 'SCU-Template/NOTICE.md'
  $files += Get-ChildItem SCU-Template/licenses -File -Filter '*.txt' | ForEach-Object { "SCU-Template/licenses/$($_.Name)" }
  foreach ($file in $files) {
    [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,(Join-Path $PSScriptRoot $file),$file) | Out-Null
  }
  [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,$vsix,'scu-c-template.vsix') | Out-Null
} finally { $archive.Dispose(); $stream.Dispose() }
Get-FileHash $zip,$vsix | ForEach-Object { $_.Hash.ToLower() + '  ' + (Split-Path $_.Path -Leaf) } | Set-Content "$dist/SHA256SUMS.txt" -Encoding utf8NoBOM
Get-Content "$dist/SHA256SUMS.txt"
