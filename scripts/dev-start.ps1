$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

$stopScript = Join-Path $PSScriptRoot 'dev-stop.ps1'
if (Test-Path $stopScript) { & $stopScript }

$env:NEXT_PUBLIC_API_URL = 'http://127.0.0.1:4500/api'
$env:NEXT_PUBLIC_WEB_URL = 'http://localhost:3005'
$env:NEXT_PUBLIC_SITE_URL = 'http://localhost:3005'
Remove-Item Env:VELTRACKERS_ISOLATED_MODE -ErrorAction SilentlyContinue

$pidFile = Join-Path $Root '.dev-pids.json'
$pApi = Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'npx --workspace=apps/api wrangler dev --port 4500' -PassThru -WindowStyle Hidden
$pWeb = Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'npx --workspace=apps/web next dev -p 3005' -PassThru -WindowStyle Hidden
$pAdm = Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'npx --workspace=apps/admin next dev -p 3006' -PassThru -WindowStyle Hidden

@{ api = $pApi.Id; web = $pWeb.Id; admin = $pAdm.Id } | ConvertTo-Json | Set-Content $pidFile

Write-Host 'Waiting for local dev servers (4500, 3005, 3006)...'
$urls = @('http://localhost:4500/api/health', 'http://localhost:3005/', 'http://localhost:3006/')
$deadline = (Get-Date).AddSeconds(60)
foreach ($u in $urls) {
  while ((Get-Date) -lt $deadline) {
    try {
      $r = Invoke-WebRequest -Uri $u -UseBasicParsing -TimeoutSec 3
      if ($r.StatusCode -eq 200) { break }
    } catch {}
    Start-Sleep -Milliseconds 500
  }
}

Write-Host 'VELTRACKERS normal dev started (.next, ports 4500/3005/3006):'
Write-Host '  Web   : http://localhost:3005'
Write-Host '  Admin : http://localhost:3006'
Write-Host '  API   : http://localhost:4500/api'
Write-Host 'Run scripts/dev-stop.ps1 when finished.'
