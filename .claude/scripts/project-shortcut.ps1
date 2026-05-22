param(
    [ValidateSet("init", "reset")]
    [string]$Action = "init"
)

$ErrorActionPreference = "Stop"
$root = Resolve-Path (Join-Path $PSScriptRoot "..")

function Initialize-Project {
    $required = @(
        ".github\workflows",
        "scripts",
        "styles",
        "assets"
    )

    foreach ($folder in $required) {
        $fullPath = Join-Path $root $folder
        if (-not (Test-Path $fullPath)) {
            New-Item -ItemType Directory -Path $fullPath | Out-Null
        }
    }

    Write-Host "Project folders are initialized."
}

function Reset-Context {
    $buildFolders = @("dist", "build")

    foreach ($folder in $buildFolders) {
        $fullPath = Join-Path $root $folder
        if (Test-Path $fullPath) {
            Remove-Item -Path $fullPath -Recurse -Force
            Write-Host "Removed: $folder"
        }
    }

    Write-Host "Context reset complete (temporary build output removed)."
}

switch ($Action) {
    "init" { Initialize-Project }
    "reset" { Reset-Context }
}
