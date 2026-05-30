@echo off
echo ================================================
echo   YatraPay - Local Deployment Script
echo ================================================
echo.

REM Check if Docker is running
echo [1/7] Checking Docker...
docker info >nul 2>&1
if errorlevel 1 (
    echo Error: Docker is not running. Please start Docker Desktop and try again.
    pause
    exit /b 1
)
echo ✓ Docker is running
echo.

REM Start Docker services
echo [2/7] Starting Docker services (PostgreSQL, Redis, Kafka)...
docker-compose up -d
timeout /t 5 /nobreak >nul
echo ✓ Docker services started
echo.

REM Create logs directory
if not exist logs mkdir logs

REM Install and start backend
echo [3/7] Installing backend dependencies...
cd backend
if not exist node_modules (
    call npm install
)
echo ✓ Backend dependencies installed
echo.

echo [4/7] Starting backend server...
start "YatraPay Backend" cmd /k "npm run start:dev"
echo ✓ Backend starting...
echo.

REM Install and start frontend
echo [5/7] Installing frontend dependencies...
cd ..\frontend
if not exist node_modules (
    call npm install
)
echo ✓ Frontend dependencies installed
echo.

echo [6/7] Starting frontend server...
start "YatraPay Frontend" cmd /k "npm run dev"
echo ✓ Frontend starting...
echo.

REM Wait for services
echo [7/7] Waiting for services to initialize...
timeout /t 10 /nobreak >nul
echo.

echo ================================================
echo   🚀 YatraPay is now running!
echo ================================================
echo.
echo   📱 Frontend:  http://localhost:3001
echo   🔧 Backend:   http://localhost:3000
echo   🗄️  Database:  localhost:5432
echo   ⚡ Redis:     localhost:6379
echo.
echo   To stop services:
echo     - Close the terminal windows
echo     - Run: docker-compose down
echo.
echo ================================================
echo.
pause
