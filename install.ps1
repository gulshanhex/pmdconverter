$ErrorActionPreference = 'Stop'
function Check-Exit($label) { if ($LASTEXITCODE -ne 0) { throw "$label failed (exit $LASTEXITCODE). Installation did not complete." } }
Write-Host "`nPMD CONVERTER - Installation started" -ForegroundColor Cyan
Write-Host '[1/4] Checking Node.js, npm and Git...'
foreach ($tool in @('node','npm','git')) { if (-not (Get-Command $tool -ErrorAction SilentlyContinue)) { throw "$tool is missing. Install it, then retry." } }
$repo = if ($env:PMD_CONVERTER_REPO) { $env:PMD_CONVERTER_REPO } else { 'https://github.com/gulshanhex/pmdconverter.git' }
$install = if ($env:PMD_CONVERTER_HOME) { $env:PMD_CONVERTER_HOME } else { Join-Path $HOME '.pmd-converter' }
Write-Host '[2/4] Downloading or updating the repository...'
if (Test-Path (Join-Path $install '.git')) { git -C $install pull --ff-only; Check-Exit 'Git update' }
elseif (Test-Path $install) { throw 'Install destination exists. Set PMD_CONVERTER_HOME to an empty directory. No files were removed.' }
else { git clone --progress $repo $install; Check-Exit 'Git clone' }
Write-Host '[3/4] Installing dependencies and verifying...'
node (Join-Path $install 'scripts/setup.mjs'); Check-Exit 'Setup'
Write-Host '[4/4] Creating the command...'
$bin = if ($env:PMD_CONVERTER_BIN) { $env:PMD_CONVERTER_BIN } else { Join-Path $HOME 'bin' }
New-Item -ItemType Directory -Force $bin | Out-Null
$launcher = "@echo off`r`nnode `"$install\cli\pmd-converter.mjs`" %*`r`nexit /b %errorlevel%`r`n"
Set-Content -Path (Join-Path $bin 'pmd-converter.cmd') -Value $launcher -Encoding ascii
Set-Content -Path (Join-Path $bin 'pmdconverter.cmd') -Value $launcher -Encoding ascii
Write-Host "INSTALLATION COMPLETE. Command: $bin\pmd-converter.cmd" -ForegroundColor Green
Write-Host "Add $bin to PATH or run the full command path. Conversion and the local web app work offline after setup."
