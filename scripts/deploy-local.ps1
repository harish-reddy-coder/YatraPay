# YatraPay Local Deployment Script (PowerShell)

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  YatraPay - Local Deployment Script" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is running
Write-Host "[1/7] Checking Docker..." -ForegroundColor Blue
try {
    docker info | Out-Null
    Write-Host "[+] Docker is running" -ForegroundColor Green
} catch {
    Write-Host "Error: Docker is not running. Please start Docker Desktop and try again." -ForegroundColor Red
    exit 1
}
Write-Host ""

# Start Docker services
Write-Host "[2/7] Starting Docker services (PostgreSQL, Redis, Kafka)..." -ForegroundColor Blue
docker-compose up -d
Start-Sleep -Seconds 5
Write-Host "[+] Docker services started" -ForegroundColor Green
Write-Host ""

# Create logs directory
if (-not (Test-Path "logs")) {
    New-Item -ItemType Directory -Path "logs" | Out-Null
}

# Install and start backend
Write-Host "[3/7] Installing backend dependencies..." -ForegroundColor Blue
Set-Location backend
if (-not (Test-Path "node_modules")) {
    npm install
}
Write-Host "[+] Backend dependencies installed" -ForegroundColor Green
Write-Host ""

Write-Host "[4/7] Starting backend server..." -ForegroundColor Blue
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run start:dev" -WindowStyle Normal
Write-Host "[+] Backend starting..." -ForegroundColor Green
Write-Host ""

# Install and start frontend
Write-Host "[5/7] Installing frontend dependencies..." -ForegroundColor Blue
Set-Location ..\frontend
if (-not (Test-Path "node_modules")) {
    npm install
}
Write-Host "[+] Frontend dependencies installed" -ForegroundColor Green
Write-Host ""

Write-Host "[6/7] Starting frontend server..." -ForegroundColor Blue
Start-Process powershell -ArgumentList "-NoExit", "-Command", "npm run dev" -WindowStyle Normal
Write-Host "[+] Frontend starting..." -ForegroundColor Green
Write-Host ""

# Wait for services
Write-Host "[7/7] Waiting for services to initialize..." -ForegroundColor Blue
Start-Sleep -Seconds 10
Write-Host ""

Write-Host "================================================" -ForegroundColor Green
Write-Host "  YatraPay is now running!" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Frontend:  http://localhost:3001"
Write-Host "  Backend:   http://localhost:3000"
Write-Host "  Database:  localhost:5432"
Write-Host "  Redis:     localhost:6379"
Write-Host ""
Write-Host "  To stop services:" -ForegroundColor Yellow
Write-Host "    - Close the PowerShell windows"
Write-Host "    - Run: docker-compose down"
Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

Set-Location ..
