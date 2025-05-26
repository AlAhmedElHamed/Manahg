@echo off
REM Fix Dependencies Script for CourseFunnels
REM This script will fix dependency issues by downgrading to React 18 and installing all required packages

title CourseFunnels Dependency Fixer

color 0B
echo.
echo =========================================================
echo        COURSEFUNNELS DEPENDENCY FIXER UTILITY
echo =========================================================
echo.
echo This script will:
echo 1. Clear NPM cache
echo 2. Remove node_modules directory
echo 3. Update package.json to use React 18
echo 4. Install all required dependencies
echo.
echo Press any key to continue or CTRL+C to cancel...
pause > nul

cd /d "%~dp0coursefunnels\frontend"

echo.
echo Step 1: Clearing NPM cache...
call npm cache clean --force

echo.
echo Step 2: Removing node_modules directory...
if exist node_modules (
    rmdir /s /q node_modules
)

echo.
echo Step 3: Updating package.json to use React 18...
powershell -Command "(Get-Content package.json) -replace '\"react\": \"\^19.1.0\"', '\"react\": \"^18.2.0\"' -replace '\"react-dom\": \"\^19.1.0\"', '\"react-dom\": \"^18.2.0\"' | Set-Content package.json"

echo.
echo Step 4: Creating a fresh package.json.lock file...
if exist package-lock.json (
    del /f /q package-lock.json
)

echo.
echo Step 5: Installing core dependencies first...
call npm install react@18.2.0 react-dom@18.2.0 --save --legacy-peer-deps

echo.
echo Step 6: Installing i18n dependencies...
call npm install i18next@21.9.2 react-i18next@11.18.6 i18next-browser-languagedetector@6.1.8 i18next-http-backend@1.4.4 --save --legacy-peer-deps

echo.
echo Step 7: Installing chart and visualization dependencies...
call npm install chart.js@3.9.1 react-chartjs-2@4.3.1 recharts@2.5.0 --save --legacy-peer-deps

echo.
echo Step 8: Installing UI component dependencies...
call npm install react-datepicker@4.10.0 react-beautiful-dnd@13.1.1 --save --legacy-peer-deps

echo.
echo Step 9: Installing remaining dependencies...
call npm install --legacy-peer-deps

echo.
echo =========================================================
echo                DEPENDENCY FIX COMPLETE
echo =========================================================
echo.
echo All dependencies have been installed. You can now run the project using:
echo   run-coursefunnels.bat
echo.
echo Press any key to exit...
pause > nul
