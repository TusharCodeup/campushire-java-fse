$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$port = if ($args.Count -gt 0) { $args[0] } else { "8080" }

& (Join-Path $PSScriptRoot "build.ps1")
java --add-modules jdk.httpserver -cp (Join-Path $root "out") com.campushire.CampusHireApplication $port

