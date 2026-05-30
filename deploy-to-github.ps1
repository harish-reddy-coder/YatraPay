# YatraPay - Quick Production Deployment Script (PowerShell)
# This script automates pushing code to GitHub

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  YatraPay - Production Deployment Automation" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# Check if git is installed
try {
    git --version | Out-Null
} catch {
    Write-Host "[!] Git is not installed. Please install Git first." -ForegroundColor Red
    Write-Host "    Download: https://git-scm.com/download/win" -ForegroundColor Yellow
    exit 1
}

# Check if in correct directory
if (-not (Test-Path "package.json")) {
    Write-Host "[!] Error: package.json not found!" -ForegroundColor Red
    Write-Host "    Make sure you're in the YatraPay project root directory" -ForegroundColor Yellow
    exit 1
}

Write-Host "[1/5] Checking Git status..." -ForegroundColor Blue
$git_status = git status 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "[+] Initializing Git repository..." -ForegroundColor Yellow
    git init
    git config user.name "YatraPay Developer"
    git config user.email "developer@yatrapay.com"
}

Write-Host "[+] Git is ready" -ForegroundColor Green
Write-Host ""

Write-Host "[2/5] Staging all files..." -ForegroundColor Blue
git add .
Write-Host "[+] Files staged" -ForegroundColor Green
Write-Host ""

Write-Host "[3/5] Creating commit..." -ForegroundColor Blue
$commit_msg = Read-Host "Enter commit message (default: 'Production deployment')"
if ([string]::IsNullOrWhiteSpace($commit_msg)) {
    $date = Get-Date -Format "yyyy-MM-dd"
    $commit_msg = "Production deployment - $date"
}
git commit -m "$commit_msg"
Write-Host "[+] Commit created" -ForegroundColor Green
Write-Host ""

Write-Host "[4/5] Checking branch..." -ForegroundColor Blue
$current_branch = git rev-parse --abbrev-ref HEAD
if ($current_branch -ne "main") {
    Write-Host "[+] Renaming branch to 'main'..." -ForegroundColor Yellow
    git branch -M main
}
Write-Host "[+] On main branch" -ForegroundColor Green
Write-Host ""

Write-Host "[5/5] Ready to push..." -ForegroundColor Blue
Write-Host ""
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  [?] GitHub Repository Setup" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Follow these steps:" -ForegroundColor Yellow
Write-Host "  1. Go to: https://github.com/new" -ForegroundColor White
Write-Host "  2. Create repository named: 'yatrapay'" -ForegroundColor White
Write-Host "  3. Choose PUBLIC (important!)" -ForegroundColor White
Write-Host "  4. Copy the HTTPS URL" -ForegroundColor White
Write-Host "  5. Paste it below" -ForegroundColor White
Write-Host ""

$github_url = Read-Host "Paste your GitHub repository URL (https://github.com/...)"

if ([string]::IsNullOrWhiteSpace($github_url)) {
    Write-Host "[!] No URL provided. Exiting." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "[+] Adding remote: $github_url" -ForegroundColor Yellow
git remote remove origin 2>&1 | Out-Null
git remote add origin "$github_url"

Write-Host "[+] Pushing to GitHub..." -ForegroundColor Yellow
Write-Host ""

git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host "  [✓] SUCCESS! Code pushed to GitHub!" -ForegroundColor Green
    Write-Host "==================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "  Repository: $github_url" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  Next Steps:" -ForegroundColor Yellow
    Write-Host "    1. Frontend to Vercel:  https://vercel.com/new" -ForegroundColor White
    Write-Host "    2. Backend to Render:   https://render.com/deploy" -ForegroundColor White
    Write-Host "    3. Database Supabase:   https://supabase.com" -ForegroundColor White
    Write-Host "    4. Cache Upstash:       https://upstash.com" -ForegroundColor White
    Write-Host ""
    Write-Host "  Read: PRODUCTION-DEPLOYMENT-QUICK-START.md" -ForegroundColor Cyan
    Write-Host ""
} else {
    Write-Host "[!] Failed to push. Check your GitHub URL and credentials." -ForegroundColor Red
    exit 1
}
