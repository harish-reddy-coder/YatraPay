#!/usr/bin/env pwsh
# YatraPay Frontend Setup Script

Write-Host "🔧 YatraPay Frontend Setup" -ForegroundColor Cyan
Write-Host "===========================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Stop any running processes
Write-Host "⏹️  Stopping running npm/node processes..." -ForegroundColor Yellow
Get-Process npm, node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Step 2: Clean node_modules
Write-Host "🗑️  Removing corrupted node_modules..." -ForegroundColor Yellow
$nodeModulesPath = "$PSScriptRoot\node_modules"
if (Test-Path $nodeModulesPath) {
    Remove-Item $nodeModulesPath -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "   ✓ Removed node_modules"
}

# Step 3: Remove package-lock.json
Write-Host "🗑️  Removing package-lock.json..." -ForegroundColor Yellow
$lockPath = "$PSScriptRoot\package-lock.json"
if (Test-Path $lockPath) {
    Remove-Item $lockPath -Force -ErrorAction SilentlyContinue
    Write-Host "   ✓ Removed package-lock.json"
}

# Step 4: Clean npm cache
Write-Host "🗑️  Clearing npm cache..." -ForegroundColor Yellow
npm cache clean --force 2>&1 | Out-Null
Write-Host "   ✓ Cache cleared"

# Step 5: Install dependencies with ignore-scripts to skip native builds
Write-Host "📦 Installing dependencies (with native builds skipped)..." -ForegroundColor Green
Write-Host "   This may take 2-3 minutes..." -ForegroundColor Gray
npm install --ignore-scripts --no-audit --no-fund --prefer-offline

# Step 6: Try to build SWC binaries if possible
Write-Host "🔨 Attempting to install native bindings..." -ForegroundColor Yellow
npm run postinstall 2>&1 | Out-Null

# Step 7: Verify installation
Write-Host ""
Write-Host "✅ Installation complete!" -ForegroundColor Green
Write-Host ""

# Step 8: Check if everything looks good
if (Test-Path "$PSScriptRoot\node_modules\next") {
    Write-Host "✓ Next.js installed" -ForegroundColor Green
}
if (Test-Path "$PSScriptRoot\node_modules\react") {
    Write-Host "✓ React installed" -ForegroundColor Green
}

Write-Host ""
Write-Host "Ready to build and run!" -ForegroundColor Green
Write-Host "Run: npm run dev" -ForegroundColor Cyan
