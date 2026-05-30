# YatraPay Status Check Script

Write-Host "`n=== YatraPay Status Check ===" -ForegroundColor Cyan

# Check Docker containers
Write-Host "`n[1] Docker Containers:" -ForegroundColor Yellow
docker ps --filter "name=yatrapay" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"

# Check Backend
Write-Host "`n[2] Backend Status:" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000" -TimeoutSec 5 -UseBasicParsing 2>$null
    Write-Host "✓ Backend is responding on port 3000" -ForegroundColor Green
} catch {
    Write-Host "✗ Backend not yet accessible on port 3000" -ForegroundColor Red
    Write-Host "   Checking logs..." -ForegroundColor Gray
    docker logs yatrapay-backend --tail 10 2>&1 | ForEach-Object { Write-Host "   $_" -ForegroundColor Gray }
}

# Check Frontend
Write-Host "`n[3] Frontend Status:" -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3001" -TimeoutSec 5 -UseBasicParsing 2>$null
    Write-Host "✓ Frontend is responding on port 3001" -ForegroundColor Green
} catch {
    Write-Host "✗ Frontend not yet accessible on port 3001" -ForegroundColor Red
    Write-Host "   Checking logs..." -ForegroundColor Gray
    docker logs yatrapay-frontend --tail 10 2>&1 | ForEach-Object { Write-Host "   $_" -ForegroundColor Gray }
}

# Check Database
Write-Host "`n[4] Database Status:" -ForegroundColor Yellow
$pgStatus = docker exec yatrapay-postgres pg_isready -U yatrapay 2>&1
if ($pgStatus -like "*accepting connections*") {
    Write-Host "✓ PostgreSQL is ready" -ForegroundColor Green
} else {
    Write-Host "✗ PostgreSQL not ready" -ForegroundColor Red
}

# Check Redis
Write-Host "`n[5] Redis Status:" -ForegroundColor Yellow
$redisStatus = docker exec yatrapay-redis redis-cli ping 2>&1
if ($redisStatus -eq "PONG") {
    Write-Host "✓ Redis is responding" -ForegroundColor Green
} else {
    Write-Host "✗ Redis not responding" -ForegroundColor Red
}

Write-Host "`n=== Next Steps ===" -ForegroundColor Cyan
Write-Host "If backend and frontend are running:" -ForegroundColor White
Write-Host "  Open browser to: http://localhost:3001" -ForegroundColor Green
Write-Host "`nIf services are still starting:" -ForegroundColor White
Write-Host "  Run: docker logs yatrapay-backend -f" -ForegroundColor Yellow
Write-Host "  Run: docker logs yatrapay-frontend -f" -ForegroundColor Yellow
Write-Host ""
