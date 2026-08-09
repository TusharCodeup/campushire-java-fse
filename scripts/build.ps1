$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
. (Join-Path $PSScriptRoot "Find-Maven.ps1")
$mvn = Find-MavenCommand

if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
    throw "Node.js/npm is required for the React frontend."
}

Push-Location $root
& $mvn clean package
Pop-Location

Push-Location (Join-Path $root "frontend")
if (-not (Test-Path "node_modules")) {
    npm install
}
npm run build
Pop-Location

Write-Host "Build completed for Spring Boot services and React frontend."
