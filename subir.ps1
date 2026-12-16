# Guarda tudo e envia ao GitHub pelo Windows. Uso: .\subir.ps1 ["mensagem do commit"]
# As checagens ficam so no subir.sh: este arquivo apenas o executa no WSL ou no Bash do Git para Windows.
param([string]$Mensagem = "")
$ErrorActionPreference = "Stop"
$pasta = $PSScriptRoot
$extra = @(); if ($Mensagem) { $extra = @($Mensagem) }
if ($pasta -match '^(?:Microsoft\.PowerShell\.Core\\FileSystem::)?\\\\wsl(?:\.localhost|\$)\\([^\\]+)(\\.*)$') {
    $distro = $Matches[1]; $linux = $Matches[2] -replace '\\', '/'
    & wsl.exe -d $distro --cd $linux -- bash ./subir.sh @extra
} else {
    $git = Get-Command git.exe -ErrorAction SilentlyContinue
    if (-not $git) { Write-Host "Instale o Git para Windows: winget install Git.Git"; exit 1 }
    $bash = Join-Path (Split-Path (Split-Path $git.Source)) "bin\bash.exe"
    if (-not (Test-Path $bash)) { Write-Host "Nao achei o bash do Git em $bash"; exit 1 }
    Push-Location $pasta
    try { & $bash ./subir.sh @extra } finally { Pop-Location }
}
exit $LASTEXITCODE
