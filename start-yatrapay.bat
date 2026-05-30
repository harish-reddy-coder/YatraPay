@echo off
echo ========================================
echo YatraPay Local Deployment Script
echo ========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Docker Desktop is not running!
    echo.
    echo Please start Docker Desktop first:
    echo 1. Open Docker Desktop from Start Menu
    echo 2. Wait for "Docker Desktop is running" notification
    echo 3. Run this script again
    echo.
    pause
    exit /b 1
)

echo [1/4] Stopping any existing services...
docker compose -f docker-compose.full.yml down 2>nul

echo.
echo [2/4] Starting infrastructure services (PostgreSQL, Redis, Kafka)...
docker compose -f docker-compose.yml up -d

echo.
echo [3/4] Starting backend and frontend containers...
docker compose -f docker-compose.full.yml up -d backend frontend

echo.
echo [4/4] Waiting for services to be ready...
timeout /t 10 /nobreak >nul

echo.
echo ========================================
echo YatraPay is now running!
echo ========================================
echo.
echo Frontend: http://localhost:3001
echo Backend API: http://localhost:3000
echo PostgreSQL: localhost:5433
echo Redis: localhost:6379
echo Kafka: localhost:9092
echo.
echo Press Ctrl+C to stop watching logs
echo.

REM Show logs
docker compose -f docker-compose.full.yml logs -f backend frontend
