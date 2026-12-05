$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

node tests/isolation-guard.mjs --uat
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$env:VELTRACKERS_ISOLATED_MODE = 'uat'
$env:NEXT_PUBLIC_API_URL = 'http://127.0.0.1:4699/api'
$env:NEXT_PUBLIC_WEB_URL = 'http://127.0.0.1:3195'
$env:NEXT_PUBLIC_SITE_URL = 'http://127.0.0.1:3195'

Write-Host 'Building Admin & Web for UAT (.next-uat -> 127.0.0.1:4699/api)...'
npm --workspace=apps/admin run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npm --workspace=apps/web run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
node scripts/verify-api-url-config.mjs http://127.0.0.1:4699/api uat
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$pidFile = Join-Path $Root '.uat-pids.json'
$pApi = Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'npx --workspace=apps/api wrangler dev --config wrangler.uat.jsonc --port 4699 --ip 127.0.0.1 --persist-to .wrangler-uat/state' -PassThru -WindowStyle Hidden
$pWeb = Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'npx --workspace=apps/web next start -p 3195 -H 127.0.0.1' -PassThru -WindowStyle Hidden
$pAdm = Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', 'npx --workspace=apps/admin next start -p 3196 -H 127.0.0.1' -PassThru -WindowStyle Hidden

@{ api = $pApi.Id; web = $pWeb.Id; admin = $pAdm.Id } | ConvertTo-Json | Set-Content $pidFile
Write-Host 'VELTRACKERS UAT started (uses isolated .next-uat & .wrangler-uat/state; no auto-reset):'
Write-Host '  Public Web : http://127.0.0.1:3195'
Write-Host '  Admin/CRM  : http://127.0.0.1:3196'
Write-Host '  UAT API    : http://127.0.0.1:4699/api'
Write-Host 'Run scripts/uat-stop.ps1 when finished.'
