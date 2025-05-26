@echo off
REM CourseFunnels Test Suite Runner
REM This batch file runs the test suite for the CourseFunnels project

title CourseFunnels Test Suite

REM Set console colors for better readability
color 0B

REM Set timestamp for log files
set "TIMESTAMP=%date:~-4,4%%date:~-7,2%%date:~-10,2%_%time:~0,2%%time:~3,2%%time:~6,2%"
set "TIMESTAMP=%TIMESTAMP: =0%"

echo.
echo =========================================================
echo           COURSEFUNNELS TEST SUITE RUNNER              
echo =========================================================
echo.
echo This script will run tests to check for errors in the CourseFunnels project.
echo No project files will be modified during testing.
echo.
echo Available tests:
echo 1. Dependency Check - Checks for missing or incompatible dependencies
echo 2. Frontend Tests - Checks frontend components and pages for errors
echo 3. Backend Tests - Checks backend API endpoints and configuration
echo 4. Security Check - Checks security configurations and best practices
echo 5. Route Validation - Checks if all routes are properly implemented
echo 6. Run All Tests - Runs all of the above tests
echo.
echo Enter your choice (1-6) or press ENTER to run all tests:

set /p choice=

if "%choice%"=="" set choice=6

cd /d "%~dp0"

REM Create logs directory if it doesn't exist
if not exist logs (
    mkdir logs
    echo Created logs directory for test results
)

REM Create a test run log with timestamp
set "TEST_RUN_LOG=logs\test_run_%TIMESTAMP%.log"
echo CourseFunnels Test Suite - Run at %date% %time% > "%TEST_RUN_LOG%"
echo ========================================================= >> "%TEST_RUN_LOG%"

REM Install test dependencies if needed
if not exist node_modules (
    echo.
    echo Installing test dependencies...
    call npm install
    echo.
)

if "%choice%"=="1" (
    echo.
    echo =========================================================
    echo Running Dependency Check...
    echo =========================================================
    echo.
    node dependency-checker.js
    echo.
    echo Test results saved to logs\dependency-check.log
) else if "%choice%"=="2" (
    echo.
    echo =========================================================
    echo Running Frontend Tests...
    echo =========================================================
    echo.
    node frontend-test.js
    echo.
    echo Test results saved to logs\frontend-test.log
) else if "%choice%"=="3" (
    echo.
    echo =========================================================
    echo Running Backend Tests...
    echo =========================================================
    echo.
    node backend-test.js
    echo.
    echo Test results saved to logs\backend-test.log
) else if "%choice%"=="4" (
    echo.
    echo =========================================================
    echo Running Security Check...
    echo =========================================================
    echo.
    node security-check.js
    echo.
    echo Test results saved to logs\security-check.log
) else if "%choice%"=="5" (
    echo.
    echo =========================================================
    echo Running Route Validation...
    echo =========================================================
    echo.
    node check-routes.js
    echo.
    echo Test results saved to logs\route-validation.log
) else if "%choice%"=="6" (
    echo.
    echo =========================================================
    echo Running All Tests...
    echo =========================================================
    echo.
    
    echo.
    echo =========================================================
    echo 1. Running Dependency Check...
    echo =========================================================
    echo.
    node dependency-checker.js
    echo.
    echo Test results saved to logs\dependency-check.log
    
    echo.
    echo =========================================================
    echo 2. Running Frontend Tests...
    echo =========================================================
    echo.
    node frontend-test.js
    echo.
    echo Test results saved to logs\frontend-test.log
    
    echo.
    echo =========================================================
    echo 3. Running Backend Tests...
    echo =========================================================
    echo.
    node backend-test.js
    echo.
    echo Test results saved to logs\backend-test.log
    
    echo.
    echo =========================================================
    echo 4. Running Security Check...
    echo =========================================================
    echo.
    node security-check.js
    echo.
    echo Test results saved to logs\security-check.log
    
    echo.
    echo =========================================================
    echo 5. Running Route Validation...
    echo =========================================================
    echo.
    node check-routes.js
    echo.
    echo Test results saved to logs\route-validation.log
) else (
    echo.
    echo Invalid choice. Please run the script again and enter a number between 1 and 6.
)

echo.
echo =========================================================
echo Test suite completed!
echo =========================================================
echo.
echo All test results are saved in the logs directory.
echo You can review the detailed logs to fix any issues found.
echo.
echo When you're finished with testing, you can delete the test folder
echo as it doesn't modify any project files.
echo.
pause
