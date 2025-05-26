@echo off
echo Fixing common syntax errors in frontend JavaScript files...

cd %~dp0..

REM Fix missing closing braces in React import statements
powershell -Command "Get-ChildItem -Path .\frontend\src -Recurse -Filter *.js | ForEach-Object { (Get-Content $_.FullName) -replace 'import React, { useCallback from', 'import React, { useCallback } from' | Set-Content $_.FullName }"

REM Fix merged useEffect statements
powershell -Command "Get-ChildItem -Path .\frontend\src -Recurse -Filter *.js | ForEach-Object { (Get-Content $_.FullName) -replace '}, \[\]\);useEffect\(\(\) =\>', '}, []);\n\n  useEffect(() =>' | Set-Content $_.FullName }"

REM Fix malformed useCallback functions
powershell -Command "Get-ChildItem -Path .\frontend\src -Recurse -Filter *.js | ForEach-Object { (Get-Content $_.FullName) -replace 'useCallback\(\$1\}', 'useCallback(() => {' | Set-Content $_.FullName }"

REM Fix missing initializer in destructuring declarations
powershell -Command "Get-ChildItem -Path .\frontend\src -Recurse -Filter *.js | ForEach-Object { (Get-Content $_.FullName) -replace '}, \[\]\);const', '}, []);\n\nconst' | Set-Content $_.FullName }"

echo Syntax errors fixed. Now try running the application again.
