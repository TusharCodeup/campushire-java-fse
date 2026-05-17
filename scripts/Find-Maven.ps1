function Find-MavenCommand {
    $maven = Get-Command mvn -ErrorAction SilentlyContinue
    if ($maven) {
        return $maven.Source
    }

    $knownInstall = "D:\tools\apache-maven-3.9.15\bin\mvn.cmd"
    if (Test-Path $knownInstall) {
        return $knownInstall
    }

    $latestDDriveInstall = Get-ChildItem -Path "D:\tools" -Directory -Filter "apache-maven-*" -ErrorAction SilentlyContinue |
        Sort-Object Name -Descending |
        Select-Object -First 1

    if ($latestDDriveInstall) {
        $candidate = Join-Path $latestDDriveInstall.FullName "bin\mvn.cmd"
        if (Test-Path $candidate) {
            return $candidate
        }
    }

    throw "Maven is required. Install Maven first, then run this script again."
}

