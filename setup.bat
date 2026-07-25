@echo off
echo ========================================
echo Facebook Arbitrage Platform - Setup
echo ========================================
echo.

echo [1/4] Installing root dependencies...
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install root dependencies
    pause
    exit /b 1
)
echo [OK] Root dependencies installed
echo.

echo [2/4] Installing client dependencies...
cd client
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install client dependencies
    pause
    exit /b 1
)
cd ..
echo [OK] Client dependencies installed
echo.

echo [3/4] Installing server dependencies...
cd server
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install server dependencies
    pause
    exit /b 1
)
echo [OK] Server dependencies installed
echo.

echo [4/4] Seeding database with demo data...
echo Make sure MongoDB is running!
timeout /t 3 >nul
call node seed.js
if errorlevel 1 (
    echo [WARNING] Database seeding failed. You can run it later with: cd server ^&^& node seed.js
) else (
    echo [OK] Database seeded successfully
)
cd ..
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Demo Credentials:
echo   Admin:    admin@example.com / admin123
echo   Employee: employee@example.com / employee123
echo.
echo To start the application:
echo   1. Make sure MongoDB is running
echo   2. Run: npm run dev
echo   3. Open: http://localhost:3000
echo.
echo Or simply run: start.bat
echo.
pause
