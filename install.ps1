$ErrorActionPreference = 'Stop'
$repo = if ($env:PMD_CONVERTER_REPO) { $env:PMD_CONVERTER_REPO } else { 'https://github.com/gulshanhex/pmdconverter.git' }
$install = if ($env:PMD_CONVERTER_HOME) { $env:PMD_CONVERTER_HOME } else { Join-Path $HOME '.pmd-converter' }
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js 24 is required.' }
if (-not (Test-Path (Join-Path $install '.git'))) { if (Test-Path $install) { Remove-Item $install -Recurse -Force }; git clone $repo $install } else { git -C $install pull --ff-only }
Push-Location $install
npm install --omit=dev
Pop-Location
$bin = Join-Path $HOME 'bin'
New-Item -ItemType Directory -Force $bin | Out-Null
@"`nnode `"$install\cli\pmd-converter.mjs`" `$args`n"@ | Set-Content (Join-Path $bin 'pmd-converter.cmd')
Write-Host "Installed. Add $bin to PATH, then run: pmd-converter"
