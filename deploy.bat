@echo off
REM YatraPay Quick Deployment Script for Windows
REM This script helps you deploy YatraPay to free-tier cloud services

setlocal enabledelayedexpansion

cls
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║         YatraPay Deployment Assistant v1.0                ║
echo ║  Quick Setup for Vercel, Render, Supabase, and Upstash   ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Check Node.js
node --version >nul 2>&1
if errorlevel 1 (
    echo [X] Node.js not found. Please install Node.js first.
    echo     Download from: https://nodejs.org
    exit /b 1
) else (
    echo [OK] Node.js found
)

REM Check Git
git --version >nul 2>&1
if errorlevel 1 (
    echo [X] Git not found. Please install Git first.
    echo     Download from: https://git-scm.com
    exit /b 1
) else (
    echo [OK] Git found
)

:menu
echo.
echo What would you like to do?
echo.
echo 1. Setup local environment
echo 2. Deploy backend to Render
echo 3. Deploy frontend to Vercel
echo 4. Setup database (Supabase)
echo 5. Setup Redis cache (Upstash)
echo 6. Show environment variables template
echo 0. Exit
echo.

set /p choice="Enter your choice (0-6): "

if "%choice%"=="1" goto local_setup
if "%choice%"=="2" goto render_deploy
if "%choice%"=="3" goto vercel_deploy
if "%choice%"=="4" goto supabase_setup
if "%choice%"=="5" goto upstash_setup
if "%choice%"=="6" goto env_template
if "%choice%"=="0" goto end
echo Invalid choice. Please try again.
goto menu

:local_setup
cls
echo Installing backend dependencies...
cd backend
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install backend dependencies
    cd ..
    goto menu
)
cd ..

echo.
echo Installing frontend dependencies...
cd frontend
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install frontend dependencies
    cd ..
    goto menu
)
cd ..

echo.
echo [OK] Local environment setup complete!
echo.
echo Next steps:
echo 1. Copy backend\.env.example to backend\.env
echo 2. Copy frontend\.env.example to frontend\.env
echo 3. Run: docker-compose up
echo 4. In another terminal: cd backend && npm run start:dev
echo 5. In another terminal: cd frontend && npm run dev
echo.
pause
goto menu

:render_deploy
cls
echo Backend deployment to Render...
echo.
echo Steps to deploy backend to Render:
echo.
echo 1. Go to https://render.com and sign up
echo 2. Click 'New' ^> 'Web Service'
echo 3. Connect your GitHub repository
echo 4. Configure:
echo    - Name: yatrapay-backend
echo    - Environment: Node
echo    - Build Command: cd backend ^&^& npm install ^&^& npm run build
echo    - Start Command: cd backend ^&^& npm run start:prod
echo 5. Add all environment variables from backend\.env.example
echo 6. Click 'Deploy'
echo.
echo Save your Render URL for later use!
echo.
start https://render.com/dashboard
pause
goto menu

:vercel_deploy
cls
echo Frontend deployment to Vercel...
echo.
echo Steps to deploy frontend to Vercel:
echo.
echo 1. Go to https://vercel.com and sign up
echo 2. Click 'Add New' ^> 'Project'
echo 3. Import your GitHub repository
echo 4. Vercel will auto-detect Next.js
echo 5. Configure:
echo    - Framework: Next.js
echo    - Build Command: cd frontend ^&^& npm run build
echo    - Output Directory: frontend\.next
echo 6. Add environment variables from frontend\.env.example
echo 7. Click 'Deploy'
echo.
echo Your frontend will be live!
echo.
start https://vercel.com/new
pause
goto menu

:supabase_setup
cls
echo Database setup (Supabase)...
echo.
echo Steps to setup Supabase:
echo.
echo 1. Go to https://supabase.com and sign up
echo 2. Click 'New Project'
echo 3. Configure:
echo    - Organization: Create new
echo    - Project name: yatrapay
echo    - Password: Generate strong password
echo    - Region: Choose closest to users
echo 4. Wait for project creation (1-2 minutes)
echo 5. Go to Settings ^> Database
echo 6. Copy connection string
echo 7. Update DATABASE_HOST, DATABASE_USERNAME, DATABASE_PASSWORD
echo 8. Run: npm run migration:run
echo.
echo Database setup complete!
echo.
start https://supabase.com/dashboard/projects
pause
goto menu

:upstash_setup
cls
echo Redis cache setup (Upstash)...
echo.
echo Steps to setup Upstash:
echo.
echo 1. Go to https://upstash.com and sign up
echo 2. Click 'Create Database'
echo 3. Select Redis
echo 4. Configure:
echo    - Name: yatrapay-redis
echo    - Region: Pick closest region
echo 5. Copy connection details
echo 6. Update REDIS_HOST, REDIS_PORT, REDIS_PASSWORD
echo.
echo Redis setup complete!
echo.
start https://console.upstash.com/
pause
goto menu

:env_template
cls
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║         Environment Variables Template                      ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo Backend Environment Variables (backend\.env):
echo.
type backend\.env.example
echo.
echo.
echo Frontend Environment Variables (frontend\.env):
echo.
type frontend\.env.example
echo.
echo.
echo Save these to your cloud provider's environment variables section
echo.
pause
goto menu

:end
echo.
echo Goodbye!
echo.
exit /b 0
