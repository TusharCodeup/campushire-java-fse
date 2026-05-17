$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")

if (-not (Get-Command mvn -ErrorAction SilentlyContinue)) {
    throw "Maven is required for this Spring Boot version. Install Maven, then run this script again."
}

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    throw "Node.js/npm is required for the React frontend."
}

Push-Location $root
mvn clean package
Pop-Location

Push-Location (Join-Path $root "frontend")
if (-not (Test-Path "node_modules")) {
    npm install
}
npm run build
Pop-Location

Write-Host "Build completed for Spring Boot services and React frontend."
