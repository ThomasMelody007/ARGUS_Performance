@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 07
findstr /C:"DESIGN PREVIEW 07" index.html >nul || (echo ERROR: This folder contains an older preview. & pause & exit /b 1)
echo Serving Preview 07 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8770/?preview=7"
python -m http.server 8770 --bind 127.0.0.1
pause
