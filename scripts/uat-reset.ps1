$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

node tests/isolation-guard.mjs --uat
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$uatState = Join-Path $Root 'apps\api\.wrangler-uat\state'
if (Test-Path $uatState) {
  Remove-Item $uatState -Recurse -Force
}

Write-Host 'Initializing isolated UAT D1 schema and pure synthetic fixtures (no business/staff/catalogue rows)...'
npx --workspace=apps/api wrangler d1 execute veltrackers-uat-db --local --config wrangler.uat.jsonc --persist-to .wrangler-uat/state --file migrations/0001_init.sql
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npx --workspace=apps/api wrangler d1 execute veltrackers-uat-db --local --config wrangler.uat.jsonc --persist-to .wrangler-uat/state --file migrations/0003_inventory_booking.sql
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
npx --workspace=apps/api wrangler d1 execute veltrackers-uat-db --local --config wrangler.uat.jsonc --persist-to .wrangler-uat/state --file ../../tests/fixtures/0002_synthetic_seed.sql
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Write-Host 'UAT pure synthetic reset complete.'
