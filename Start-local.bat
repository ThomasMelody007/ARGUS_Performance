@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 06
findstr /C:"DESIGN PREVIEW 06" index.html >nul || (echo ERROR: This folder contains an older preview. & pause & exit /b 1)
echo Serving Preview 06 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8769/?preview=6"
python -m http.server 8769 --bind 127.0.0.1
pause
