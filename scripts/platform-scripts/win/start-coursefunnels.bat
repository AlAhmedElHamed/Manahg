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
    call npm install passport express-session passport-google-oauth20 passport-facebook nodemailer mongoose pg cors dotenv express bcryptjs jsonwebtoken multer uuid helmet express-rate-limit --save
    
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

REM Create a simplified server.js for development
echo.
echo Creating simplified server.js for development...

REM Always delete the existing server-dev.js file to avoid corruption issues
if exist "%BACKEND_PATH%\server-dev.js" (
    del "%BACKEND_PATH%\server-dev.js"
    echo Removed existing server-dev.js file.
)

REM Create the server-dev.js file directly with proper syntax
echo // Development server for CourseFunnels > "%BACKEND_PATH%\server-dev.js"
echo const express = require('express'); >> "%BACKEND_PATH%\server-dev.js"
echo const app = express(); >> "%BACKEND_PATH%\server-dev.js"
echo const PORT = process.env.PORT ^|^| 5000; >> "%BACKEND_PATH%\server-dev.js"
echo app.use(express.json()); >> "%BACKEND_PATH%\server-dev.js"
echo app.get('/', (req, res) ^=^> { >> "%BACKEND_PATH%\server-dev.js"
echo   res.send('CourseFunnels API is running Fine, FUCK OFF NOW'); >> "%BACKEND_PATH%\server-dev.js"
echo }); >> "%BACKEND_PATH%\server-dev.js"
echo app.listen(PORT, () ^=^> console.log(`Server running on port ${PORT}`)); >> "%BACKEND_PATH%\server-dev.js"
echo echo Server-dev.js created successfully
echo Simplified server.js created or verified successfully.

REM Start the backend server
echo.
echo =========================================================
echo Starting Backend Server (Development Mode)...
echo =========================================================

REM Log the start time
echo Backend server started at %date% %time% > "%BACKEND_LOG%"
echo ========================================================= >> "%BACKEND_LOG%"

start "CourseFunnels Backend (Dev)" cmd /c "cd /d "%BACKEND_PATH%" && node server-dev.js > "%BACKEND_LOG%" 2>&1"

REM Give the backend a moment to start
timeout /t 3 /nobreak > nul

REM Start the frontend server
echo.
echo =========================================================
echo Starting Frontend Server...
echo =========================================================

REM Log the start time
echo Frontend server started at %date% %time% > "%FRONTEND_LOG%"
echo ========================================================= >> "%FRONTEND_LOG%"

start "CourseFunnels Frontend" cmd /c "cd /d "%FRONTEND_PATH%" && npm start > "%FRONTEND_LOG%" 2>&1"

REM Display success message and instructions
color 0A
echo.
echo =========================================================
echo CourseFunnels servers are starting!
echo =========================================================
echo.
echo Backend server (Development Mode) should be running at: http://localhost:5000
echo Frontend server should be running at: http://localhost:3000
echo.
echo Note: Your browser should automatically open to the frontend URL.
echo If not, you can manually navigate to http://localhost:3000
echo.
echo To stop the servers, close the command prompt windows or press Ctrl+C in each window.
echo.
echo Log files are being written to:
echo Backend: %BACKEND_LOG%
echo Frontend: %FRONTEND_LOG%
echo.
