# YatraPay - Launch Application

Write-Host "`n🚀 Launching YatraPay Application..." -ForegroundColor Cyan

# Wait for services to be ready
Write-Host "`nChecking if services are ready..." -ForegroundColor Yellow

$maxAttempts = 30
$attempt = 0
$backendReady = $false
$frontendReady = $false

while ($attempt -lt $maxAttempts -and (-not $backendReady -or -not $frontendReady)) {
    $attempt++
    Write-Host "Attempt $attempt/$maxAttempts..." -ForegroundColor Gray
    
    if (-not $backendReady) {
        try {
            $null = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 2 -UseBasicParsing -ErrorAction Stop
            $backendReady = $true
            Write-Host "✓ Backend is ready!" -ForegroundColor Green
        } catch {
            Write-Host "  Backend not ready yet..." -ForegroundColor Gray
        }
    }
    
    if (-not $frontendReady) {
        try {
            $null = Invoke-WebRequest -Uri "http://localhost:3001" -TimeoutSec 2 -UseBasicParsing -ErrorAction Stop
            $frontendReady = $true
            Write-Host "✓ Frontend is ready!" -ForegroundColor Green
        } catch {
            Write-Host "  Frontend not ready yet..." -ForegroundColor Gray
        }
    }
    
    if (-not $backendReady -or -not $frontendReady) {
        Start-Sleep -Seconds 10
    }
}

if ($frontendReady) {
    Write-Host "`n✨ YatraPay is ready!" -ForegroundColor Green
    Write-Host "`nOpening browser..." -ForegroundColor Cyan
    Start-Process "http://localhost:3001"
    
    Write-Host "`n=== Application URLs ===" -ForegroundColor Cyan
    Write-Host "Frontend: http://localhost:3001" -ForegroundColor White
    Write-Host "Backend API: http://localhost:3000" -ForegroundColor White
    
    Write-Host "`n=== Useful Commands ===" -ForegroundColor Cyan
    Write-Host "View backend logs:  docker logs yatrapay-backend -f" -ForegroundColor Yellow
    Write-Host "View frontend logs: docker logs yatrapay-frontend -f" -ForegroundColor Yellow
    Write-Host "Stop all services:  docker-compose -f docker-compose.full.yml down" -ForegroundColor Yellow
    Write-Host "Restart services:   docker-compose -f docker-compose.full.yml restart" -ForegroundColor Yellow
} else {
    Write-Host "`n❌ Services did not start in time" -ForegroundColor Red
    Write-Host "Check logs with: docker logs yatrapay-backend" -ForegroundColor Yellow
    Write-Host "                 docker logs yatrapay-frontend" -ForegroundColor Yellow
}

Write-Host ""
