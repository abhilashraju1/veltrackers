$ErrorActionPreference = 'SilentlyContinue'
$Root = Split-Path -Parent $PSScriptRoot
$pidFile = Join-Path $Root '.uat-pids.json'

if (Test-Path $pidFile) {
  $pids = Get-Content $pidFile | ConvertFrom-Json
  foreach ($id in @($pids.api, $pids.web, $pids.admin)) {
    if ($id) { taskkill /PID $id /T /F | Out-Null }
  }
  Remove-Item $pidFile -Force
  Write-Host 'VELTRACKERS UAT processes stopped.'
} else {
  Write-Host 'No .uat-pids.json found.'
}
