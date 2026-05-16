$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$out = Join-Path $root "out"
$testOut = Join-Path $root "out-test"
$testRoot = Join-Path $root "src\test\java"

& (Join-Path $PSScriptRoot "build.ps1")

if (Test-Path $testOut) {
    Remove-Item $testOut -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $testOut | Out-Null

$tests = Get-ChildItem -Path $testRoot -Recurse -Filter *.java | ForEach-Object { $_.FullName }
javac --add-modules jdk.httpserver -cp $out -d $testOut $tests
java --add-modules jdk.httpserver -ea -cp "$out;$testOut" com.campushire.CandidateServiceTest

Write-Host "All tests passed."

