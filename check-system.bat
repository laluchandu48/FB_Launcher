@echo off
echo ========================================
echo System Requirements Check
echo ========================================
echo.

echo Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo [X] Node.js is NOT installed
    echo     Download from: https://nodejs.org/
    set NODEJS_OK=0
) else (
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo [OK] Node.js %NODE_VERSION% is installed
    set NODEJS_OK=1
)
echo.

echo Checking npm...
npm --version >nul 2>&1
if errorlevel 1 (
    echo [X] npm is NOT installed
    set NPM_OK=0
) else (
    for /f "tokens=*" %%i in ('npm --version') do set NPM_VERSION=%%i
    echo [OK] npm %NPM_VERSION% is installed
    set NPM_OK=1
)
echo.

echo Checking MongoDB...
mongosh --version >nul 2>&1
if errorlevel 1 (
    echo [X] MongoDB is NOT installed
    echo     Download from: https://www.mongodb.com/try/download/community
    set MONGO_OK=0
) else (
    for /f "tokens=*" %%i in ('mongosh --version') do set MONGO_VERSION=%%i
    echo [OK] MongoDB Shell %MONGO_VERSION% is installed
    set MONGO_OK=1
)
echo.

echo Checking if MongoDB is running...
mongosh --eval "db.version()" >nul 2>&1
if errorlevel 1 (
    echo [!] MongoDB is installed but NOT running
    echo     Start MongoDB before running the application
    set MONGO_RUNNING=0
) else (
    echo [OK] MongoDB is running
    set MONGO_RUNNING=1
)
echo.

echo ========================================
echo Summary
echo ========================================
if %NODEJS_OK%==1 if %NPM_OK%==1 if %MONGO_OK%==1 if %MONGO_RUNNING%==1 (
    echo [OK] All requirements are met!
    echo.
    echo You can now run:
    echo   1. setup.bat    - To install dependencies and seed data
    echo   2. start.bat    - To start the application
    echo.
) else (
    echo [!] Some requirements are missing:
    echo.
    if %NODEJS_OK%==0 echo     - Install Node.js from https://nodejs.org/
    if %NPM_OK%==0 echo     - npm should come with Node.js
    if %MONGO_OK%==0 echo     - Install MongoDB from https://www.mongodb.com/try/download/community
    if %MONGO_RUNNING%==0 echo     - Start MongoDB service
    echo.
    echo Please install missing components and run this check again.
)
echo.
pause
