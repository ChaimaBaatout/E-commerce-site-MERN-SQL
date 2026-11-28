# Prépare le site pour MonsterASP : crée deploy\ma-boutique.zip
# Le ZIP contient le serveur, les pages, web.config et node_modules (sans les outils de développement).
# Utilisation (depuis le dossier du projet) :  powershell -ExecutionPolicy Bypass -File .\build-deploy.ps1

$ErrorActionPreference = 'Stop'
$root   = $PSScriptRoot
$out    = Join-Path $root 'deploy'
$site   = Join-Path $out 'site'
$zip    = Join-Path $out 'ma-boutique.zip'

Write-Host '1/4 Nettoyage du dossier deploy...'
if (Test-Path $out) { Remove-Item $out -Recurse -Force }
New-Item -ItemType Directory -Path $site | Out-Null

Write-Host '2/4 Copie des fichiers du site...'
foreach ($item in 'src', 'public', 'web.config', 'package.json', 'package-lock.json') {
  Copy-Item (Join-Path $root "server\$item") $site -Recurse
}
New-Item -ItemType Directory -Path (Join-Path $site 'logs') | Out-Null
Set-Content (Join-Path $site 'logs\LISEZMOI.txt') 'Les journaux de Node (erreurs, console.log) sont ecrits ici.'

Write-Host '3/4 Installation des dépendances de production...'
Push-Location $site
try {
  npm ci --omit=dev --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) { throw 'npm ci a échoué' }
} finally {
  Pop-Location
}

Write-Host '4/4 Création du ZIP...'
# tar.exe (inclus dans Windows 10/11) crée un ZIP standard avec des chemins en "/"
tar.exe -a -c -f $zip -C $site src public logs node_modules web.config package.json package-lock.json
if ($LASTEXITCODE -ne 0) { throw 'La création du ZIP a échoué' }

$size = [math]::Round((Get-Item $zip).Length / 1MB, 1)
Write-Host "Terminé : $zip ($size Mo)"
Write-Host "Envoyez ce ZIP dans le dossier wwwroot de votre site MonsterASP, puis décompressez-le."
