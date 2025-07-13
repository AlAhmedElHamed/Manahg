@echo off
REM CourseFunnels Project Runner (Fixed Version)
REM This batch file starts both the backend and frontend servers for the CourseFunnels project

title CourseFunnels Project Launcher

REM Set console colors for better readability
color 0B

REM Create logs directory if it doesn't exist
if not exist "%~dp0..\logs" mkdir "%~dp0..\logs"
if not exist "%~dp0..\logs\backend" mkdir "%~dp0..\logs\backend"
if not exist "%~dp0..\logs\frontend" mkdir "%~dp0..\logs\frontend"

REM Set log file paths with timestamps
set "TIMESTAMP=%date:~-4,4%%date:~-7,2%%date:~-10,2%_%time:~0,2%%time:~3,2%%time:~6,2%"
set "TIMESTAMP=%TIMESTAMP: =0%"
set "BACKEND_LOG=%~dp0..\logs\backend\backend_%TIMESTAMP%.log"
set "FRONTEND_LOG=%~dp0..\logs\frontend\frontend_%TIMESTAMP%.log"

echo.
echo =========================================================
echo           COURSEFUNNELS PROJECT LAUNCHER              
echo =========================================================
echo.
echo Log files will be created at:
echo Backend: %BACKEND_LOG%
echo Frontend: %FRONTEND_LOG%

REM Check if Node.js is installed
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    color 0C
    echo.
    echo ERROR: Node.js is not installed or not in PATH.
    echo Please install Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

REM Display Node.js version
echo.
echo Node.js Version:
node -v

REM Define project paths
set "PROJECT_ROOT=C:\Users\alahm\Desktop\coursefunnels"
set "BACKEND_PATH=%PROJECT_ROOT%\backend"
set "FRONTEND_PATH=%PROJECT_ROOT%\frontend"

REM Check if directories exist
if not exist "%BACKEND_PATH%" (
    color 0C
    echo.
    echo ERROR: Backend directory not found at %BACKEND_PATH%
    echo.
    pause
    exit /b 1
)

if not exist "%FRONTEND_PATH%" (
    color 0C
    echo.
    echo ERROR: Frontend directory not found at %FRONTEND_PATH%
    echo.
    pause
    exit /b 1
)

REM Check for backend dependencies
echo.
echo Checking backend dependencies...
if not exist "%BACKEND_PATH%\node_modules" (
    echo Installing backend dependencies...
    cd /d "%BACKEND_PATH%"
    call npm install
    
    REM Install additional backend dependencies
    echo Installing additional backend dependencies...
    call npm install archiver axios bcryptjs cors csv-parser csv-writer dotenv ethers exceljs express express-rate-limit express-session express-validator extract-zip fluent-ffmpeg google-auth-library handlebars helmet jsonwebtoken jwk-to-pem moment-timezone mongoose morgan multer node-cache nodemailer passport passport-facebook passport-google-oauth20 pdfkit pg qrcode rate-limit-redis saml2-js sharp slugify speakeasy uuid winston --save
    
    echo Backend dependencies installed successfully.
) else (
    echo Backend dependencies already installed.
)

REM Check for frontend dependencies
echo.
echo Checking frontend dependencies...
if not exist "%FRONTEND_PATH%\node_modules" (
    echo Installing frontend dependencies...
    cd /d "%FRONTEND_PATH%"
    call npm install --legacy-peer-deps
    echo Frontend dependencies installed successfully.
) else (
    echo Frontend dependencies already installed.
)

REM No need to create a simplified server.js as we now use the consolidated server
echo.
echo Using consolidated server for development...

REM Check if port 5000 is in use and terminate the process if needed
echo.
echo Checking if port 5000 is already in use...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5000 ^| findstr LISTENING') do (
    echo Port 5000 is in use by process with PID: %%a
    echo Terminating process...
    taskkill /F /PID %%a
    echo Process terminated.
)

REM Start the backend server
echo.
echo =========================================================
echo Starting Backend Server (Consolidated Mode)...
echo =========================================================

REM Log the start time
echo Backend server started at %date% %time% > "%BACKEND_LOG%"
echo ========================================================= >> "%BACKEND_LOG%"

REM Set environment variables for development mode
set "NODE_ENV=development"
set "PORT=5000"

start "CourseFunnels Backend" cmd /c "cd /d "%BACKEND_PATH%" && node server.js > "%BACKEND_LOG%" 2>&1"

REM Give the backend a moment to start
timeout /t 3 /nobreak > nul

REM Check if port 3000 is in use and terminate the process if needed
echo.
echo Checking if port 3000 is already in use...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000 ^| findstr LISTENING') do (
    echo Port 3000 is in use by process with PID: %%a
    echo Terminating process...
    taskkill /F /PID %%a
    echo Process terminated.
)

REM Start the frontend server
echo.
echo =========================================================
echo Starting Frontend Server...
echo =========================================================

REM Log the start time
echo Frontend server started at %date% %time% > "%FRONTEND_LOG%"
echo ========================================================= >> "%FRONTEND_LOG%"

REM Set PORT=3000 for frontend to avoid conflict with backend
start "CourseFunnels Frontend" cmd /c "cd /d "%FRONTEND_PATH%" && set "PORT=3000" && npm start > "%FRONTEND_LOG%" 2>&1"

REM Display success message and instructions
color 0A
echo.
echo =========================================================
echo CourseFunnels servers are starting!
echo =========================================================
echo.
echo Backend server (Consolidated) should be running at: http://localhost:5000
echo Frontend server should be running at: http://localhost:3000
echo.
echo Note: Your browser should automatically open to the frontend URL.
echo If not, you can manually navigate to http://localhost:3000
echo.
echo The consolidated server includes:
echo - Enhanced logging (check logs/combined.log and logs/error.log)
echo - Improved error handling
echo - Performance monitoring
echo - Health endpoint at /api/health
echo.
echo To stop the servers, close this window or press Ctrl+C
echo.
echo Log files are being written to:
echo Backend: %BACKEND_LOG%
echo Frontend: %FRONTEND_LOG%
echo.
