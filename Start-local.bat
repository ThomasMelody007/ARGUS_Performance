@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 09
findstr /C:"DESIGN PREVIEW 09" index.html >nul || (echo ERROR: This folder contains an older preview. & pause & exit /b 1)
echo Serving Preview 09 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8772/?preview=9"
python -m http.server 8772 --bind 127.0.0.1
pause
