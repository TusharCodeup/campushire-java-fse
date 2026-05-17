$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")

if (-not (Get-Command mvn -ErrorAction SilentlyContinue)) {
    throw "Maven is required to run Spring Boot tests. Install Maven, then run this script again."
}

Push-Location $root
mvn test
Pop-Location

Write-Host "All backend tests passed."
