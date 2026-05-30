@echo off
setlocal enabledelayedexpansion

cd /d "d:\Documents\BTECH\YatraPay\YATRAPAY PROJECT"

echo.
echo ========================================
echo YatraPay - Development Setup
echo ========================================
echo.

REM Check Node.js installation
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [✓] Node.js found
node --version

REM Install root dependencies if needed
echo.
echo [1/4] Installing root dependencies...
call npm install --legacy-peer-deps --no-optional 2>nul

REM Install backend dependencies
echo.
echo [2/4] Installing backend dependencies...
cd backend
call npm install --legacy-peer-deps --no-optional 2>nul
cd ..

REM Install frontend dependencies
echo.
echo [3/4] Installing frontend dependencies...
cd frontend
call npm install --legacy-peer-deps --no-optional 2>nul
cd ..

REM Check if Docker is running
echo.
echo [4/4] Checking Docker services...
docker info >nul 2>&1
if errorlevel 1 (
    echo [WARNING] Docker is not running. Database services may not be available.
    echo To use Docker, start Docker Desktop and run: docker compose up -d
) else (
    echo [✓] Docker is running
    echo Starting database services...
    docker compose up -d 2>nul
    timeout /t 5 /nobreak >nul
)

echo.
echo ========================================
echo Setup complete! Ready to start servers.
echo ========================================
echo.
echo To start the application, run:
echo   Start-Backend: cd backend ^&^& npm run start:dev
echo   Start-Frontend: cd frontend ^&^& npm run dev
echo.
echo Then open browser to: http://localhost:3001
echo.
pause
