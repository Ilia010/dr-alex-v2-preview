# Publishes public-v2 to:
#   1) private source repo  (origin)  -> Ilia010/dr-alex-v2
#   2) public preview repo  (preview) -> Ilia010/dr-alex-v2-preview  (GitHub Pages)
#
# Usage (from anywhere):
#   powershell -ExecutionPolicy Bypass -File public-v2/tools/deploy-preview.ps1
#
# Free GitHub plan cannot serve Pages from a private repo, so the preview
# mirror is public. The private repo stays the source of truth.

$ErrorActionPreference = 'Stop'

$src  = Split-Path $PSScriptRoot -Parent          # public-v2
$work = Join-Path $env:TEMP 'opencode\dr-alex-v2-deploy'

function Invoke-Git([string[]]$gitArgs) {
  & git -C $work @gitArgs
  if ($LASTEXITCODE -ne 0) { throw "git $($gitArgs -join ' ') failed with $LASTEXITCODE" }
}

if (-not (Test-Path (Join-Path $work '.git'))) {
  New-Item -ItemType Directory -Force -Path $work | Out-Null
  & git -C $work init -b main | Out-Null
  & git -C $work remote add origin https://github.com/Ilia010/dr-alex-v2.git
  & git -C $work remote add preview https://github.com/Ilia010/dr-alex-v2-preview.git
  & git -C $work config user.name "Ilia010"
  & git -C $work config user.email "96650745+Ilia010@users.noreply.github.com"
}

# Mirror the working copy, keeping the deploy repo's own .git
& robocopy $src $work /MIR /NFL /NDL /NJH /NJS /XD ".git" | Out-Null
if ($LASTEXITCODE -ge 8) { throw "robocopy failed with $LASTEXITCODE" }

New-Item -ItemType File -Path (Join-Path $work '.nojekyll') -Force | Out-Null

$changes = (& git -C $work status --porcelain)
if (-not $changes) {
  Write-Output 'No changes to publish.'
  exit 0
}

Invoke-Git @('add', '-A')
$stamp = Get-Date -Format 'yyyy-MM-dd HH:mm'
Invoke-Git @('commit', '-m', "Publish preview $stamp")
Invoke-Git @('push', 'origin', 'main')
Invoke-Git @('push', 'preview', 'main')

Write-Output 'Published:'
Write-Output '  source : https://github.com/Ilia010/dr-alex-v2 (private)'
Write-Output '  preview: https://ilia010.github.io/dr-alex-v2-preview/'
