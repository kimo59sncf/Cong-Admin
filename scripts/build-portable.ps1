# Build Leave Manager Portable - PowerShell Script
# This script creates a portable Windows executable without code signing

$ErrorActionPreference = "Stop"

# Configuration
$ElectronVersion = "33.4.11"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$ElectronDir = Join-Path $ProjectRoot "electron"
$ReleaseDir = Join-Path $ElectronDir "release"
$WinUnpackedDir = Join-Path $ReleaseDir "win-unpacked"
$ElectronCache = Join-Path $env:LOCALAPPDATA "electron-builder\Cache\electron\$ElectronVersion\win32-x64"

Write-Host "=== Building Leave Manager Portable ===" -ForegroundColor Cyan
Write-Host ""

# Step 1: Compile Electron TypeScript
Write-Host "1. Compiling Electron TypeScript..." -ForegroundColor Yellow
Push-Location $ElectronDir
npx tsc
Pop-Location

# Step 2: Build API server
Write-Host "`n2. Building API server..." -ForegroundColor Yellow
Push-Location $ProjectRoot
$env:NODE_ENV = "production"
$env:PORT = "3000"
$env:BASE_PATH = "./"
pnpm --filter @workspace/api-server run build
Pop-Location

# Step 3: Build frontend
Write-Host "`n3. Building frontend..." -ForegroundColor Yellow
Push-Location $ProjectRoot
pnpm --filter @workspace/conges-kine run build
Pop-Location

# Step 4: Download Electron if not cached
Write-Host "`n4. Setting up Electron..." -ForegroundColor Yellow
$ElectronZip = Join-Path $env:TEMP "electron-$ElectronVersion-win32-x64.zip"

if (-not (Test-Path $ElectronCache)) {
    Write-Host "Downloading Electron $ElectronVersion..." -ForegroundColor Gray
    $ElectronUrl = "https://github.com/electron/electron/releases/download/v$ElectronVersion/electron-v$ElectronVersion-win32-x64.zip"
    
    # Download
    Invoke-WebRequest -Uri $ElectronUrl -OutFile $ElectronZip -UseBasicParsing
    
    # Extract
    Write-Host "Extracting Electron..." -ForegroundColor Gray
    New-Item -ItemType Directory -Force -Path $ElectronCache | Out-Null
    Expand-Archive -Path $ElectronZip -DestinationPath $ElectronCache -Force
    
    # Cleanup
    Remove-Item $ElectronZip -Force
}

# Step 5: Create release directory
Write-Host "`n5. Creating release directory..." -ForegroundColor Yellow
if (Test-Path $WinUnpackedDir) {
    Remove-Item $WinUnpackedDir -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $WinUnpackedDir | Out-Null

# Step 6: Copy Electron files
Write-Host "Copying Electron runtime..." -ForegroundColor Gray
Copy-Item -Path "$ElectronCache\*" -Destination $WinUnpackedDir -Recurse -Force

# Step 7: Copy application files
Write-Host "`n6. Copying application files..." -ForegroundColor Yellow

# Create resources directory
$ResourcesDir = Join-Path $WinUnpackedDir "resources"
New-Item -ItemType Directory -Force -Path $ResourcesDir | Out-Null

# Copy electron app (dist folder from electron/)
$AppDir = Join-Path $ResourcesDir "app"
New-Item -ItemType Directory -Force -Path $AppDir | Out-Null
Copy-Item -Path "$ElectronDir\dist" -Destination $AppDir -Recurse -Force

# Copy package.json for electron
Copy-Item -Path "$ElectronDir\package.json" -Destination $AppDir -Force

# Copy server
Write-Host "Copying server files..." -ForegroundColor Gray
$ServerDir = Join-Path $ResourcesDir "server"
New-Item -ItemType Directory -Force -Path $ServerDir | Out-Null
Copy-Item -Path "$ProjectRoot\artifacts\api-server\dist\*" -Destination $ServerDir -Recurse -Force

# Copy server node_modules
Write-Host "Copying server dependencies..." -ForegroundColor Gray
Copy-Item -Path "$ProjectRoot\artifacts\api-server\node_modules" -Destination "$ServerDir\node_modules" -Recurse -Force

# Copy frontend
Write-Host "Copying frontend..." -ForegroundColor Gray
$FrontendDir = Join-Path $ResourcesDir "app\frontend"
New-Item -ItemType Directory -Force -Path $FrontendDir | Out-Null
Copy-Item -Path "$ProjectRoot\artifacts\conges-kine\dist\public\*" -Destination $FrontendDir -Recurse -Force

# Copy database
Write-Host "Copying database..." -ForegroundColor Gray
$DbPath = Join-Path $ProjectRoot "artifacts\api-server\data.db"
if (Test-Path $DbPath) {
    Copy-Item -Path $DbPath -Destination $ResourcesDir -Force
}

# Step 8: Rename electron.exe to Leave Manager.exe
Write-Host "`n7. Renaming executable..." -ForegroundColor Yellow
$OldExe = Join-Path $WinUnpackedDir "electron.exe"
$NewExe = Join-Path $WinUnpackedDir "Leave Manager.exe"
if (Test-Path $OldExe) {
    Move-Item -Path $OldExe -Destination $NewExe -Force
}

# Step 9: Create launcher batch file
Write-Host "`n8. Creating launcher..." -ForegroundColor Yellow
$LauncherContent = @"
@echo off
cd "%~dp0"
start "" "%~dp0win-unpacked\Leave Manager.exe"
"@
$LauncherPath = Join-Path $ReleaseDir "Launch Leave Manager.bat"
Set-Content -Path $LauncherPath -Value $LauncherContent

# Done!
Write-Host "`n=== Build Complete! ===" -ForegroundColor Green
Write-Host ""
Write-Host "Executable location: $WinUnpackedDir" -ForegroundColor Cyan
Write-Host "Run: `"$NewExe`"" -ForegroundColor Cyan
Write-Host "Or use: `"$LauncherPath`"" -ForegroundColor Cyan
Write-Host ""
Write-Host "You can zip the 'win-unpacked' folder to distribute the application." -ForegroundColor Gray