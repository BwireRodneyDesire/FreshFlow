$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$mysqlEnv = Join-Path $PSScriptRoot ".env"
$mysqlEnvExample = Join-Path $PSScriptRoot ".env.example"
$nextEnv = Join-Path $projectRoot ".env.local"
$nextEnvExample = Join-Path $projectRoot ".env.option-b.example"
$composeFile = Join-Path $projectRoot "docker-compose.option-b.yml"

if (-not (Test-Path $mysqlEnv)) {
  Copy-Item $mysqlEnvExample $mysqlEnv
  Write-Host "Created mysql/.env from the template. Change its local development passwords if needed." -ForegroundColor Yellow
}

if (-not (Test-Path $nextEnv)) {
  Copy-Item $nextEnvExample $nextEnv
  Write-Host "Created .env.local for the Option B dashboard." -ForegroundColor Yellow
}

docker compose --env-file $mysqlEnv -f $composeFile up -d

Write-Host ""
Write-Host "Option B MySQL is starting for Dino." -ForegroundColor Green
Write-Host "Dashboard: run npm run dev, then open http://localhost:3000/option-b"
Write-Host "Database UI: http://localhost:8080 (server: mysql-option-b; user: dino)"
