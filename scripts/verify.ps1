$ErrorActionPreference = 'Stop'
function Invoke-KisanQCheck($Folder, $Program, $Arguments) {
    Push-Location (Join-Path $PSScriptRoot "../$Folder")
    try {
        Write-Output "[$Folder] $Program $Arguments"
        & $Program @Arguments
        if ($LASTEXITCODE -ne 0) { throw "$Folder verification failed" }
    } finally { Pop-Location }
}
Invoke-KisanQCheck database npm.cmd @('test')
Invoke-KisanQCheck backend '.\.venv\Scripts\python.exe' @('-m','pytest','-q')
Invoke-KisanQCheck frontend npm.cmd @('run','build')
