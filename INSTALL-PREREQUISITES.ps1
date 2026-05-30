# YatraPay - Prerequisites Installation Helper
# Run this script to install Node.js and Docker

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  YatraPay Prerequisites Installer  " -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "⚠️  Please run this script as Administrator" -ForegroundColor Yellow
    Write-Host "   Right-click PowerShell -> Run as Administrator" -ForegroundColor Yellow
    Write-Host ""
    pause
    exit
}

Write-Host "Installing prerequisites..." -ForegroundColor Green
Write-Host ""

# Install Chocolatey (Windows Package Manager)
Write-Host "Step 1: Installing Chocolatey package manager..." -ForegroundColor Yellow
if (!(Get-Command choco -ErrorAction SilentlyContinue)) {
    Set-ExecutionPolicy Bypass -Scope Process -Force
    [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072
    Invoke-Expression ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
    Write-Host "✅ Chocolatey installed" -ForegroundColor Green
} else {
    Write-Host "✅ Chocolatey already installed" -ForegroundColor Green
}
Write-Host ""

# Install Node.js
Write-Host "Step 2: Installing Node.js 20 LTS..." -ForegroundColor Yellow
if (!(Get-Command node -ErrorAction SilentlyContinue)) {
    choco install nodejs-lts -y
    Write-Host "✅ Node.js installed" -ForegroundColor Green
} else {
    $nodeVersion = node --version
    Write-Host "✅ Node.js already installed: $nodeVersion" -ForegroundColor Green
}
Write-Host ""

# Install Docker Desktop
Write-Host "Step 3: Installing Docker Desktop..." -ForegroundColor Yellow
if (!(Get-Command docker -ErrorAction SilentlyContinue)) {
    choco install docker-desktop -y
    Write-Host "✅ Docker Desktop installed" -ForegroundColor Green
    Write-Host "⚠️  You need to START Docker Desktop manually after installation" -ForegroundColor Yellow
} else {
    $dockerVersion = docker --version
    Write-Host "✅ Docker already installed: $dockerVersion" -ForegroundColor Green
}
Write-Host ""

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  Installation Complete!             " -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "IMPORTANT NEXT STEPS:" -ForegroundColor Yellow
Write-Host "1. Close this PowerShell window" -ForegroundColor White
Write-Host "2. Open Docker Desktop from Start Menu" -ForegroundColor White
Write-Host "3. Wait for Docker to start (whale icon in taskbar)" -ForegroundColor White
Write-Host "4. Open a NEW PowerShell window" -ForegroundColor White
Write-Host "5. Run: cd 'd:\Documents\BTECH\YatraPay\YATRAPAY PROJECT'" -ForegroundColor White
Write-Host "6. Run: .\scripts\deploy-local.ps1" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to exit..." -ForegroundColor Cyan
pause
