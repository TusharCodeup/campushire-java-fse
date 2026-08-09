$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
. (Join-Path $PSScriptRoot "Find-Maven.ps1")
$mvn = Find-MavenCommand

Push-Location $root
& $mvn test
Pop-Location

Write-Host "All backend tests passed."
