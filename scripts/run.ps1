$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$frontend = Join-Path $root "frontend"

if (-not (Get-Command mvn -ErrorAction SilentlyContinue)) {
    throw "Maven is required. Install Maven first, then run .\scripts\run.ps1 again."
}

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    throw "Node.js/npm is required for the React frontend."
}

$readinessCommand = "cd `"$root`"; mvn -pl services/readiness-service spring-boot:run"
$candidateCommand = "cd `"$root`"; mvn -pl services/candidate-service spring-boot:run"
$frontendCommand = "cd `"$frontend`"; if (-not (Test-Path node_modules)) { npm install }; npm run dev"

Start-Process powershell -ArgumentList "-NoExit", "-Command", $readinessCommand
Start-Sleep -Seconds 4
Start-Process powershell -ArgumentList "-NoExit", "-Command", $candidateCommand
Start-Sleep -Seconds 4
Start-Process powershell -ArgumentList "-NoExit", "-Command", $frontendCommand

Write-Host "CampusHire is starting:"
Write-Host "Readiness service: http://localhost:8081/api/readiness/health"
Write-Host "Candidate service : http://localhost:8080/api/health"
Write-Host "React frontend    : http://localhost:5173"
