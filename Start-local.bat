@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 17
findstr /C:"DESIGN PREVIEW 17" index.html >nul || (echo ERROR: This folder contains an older preview. & pause & exit /b 1)
echo Serving Preview 17 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8779/?preview=17"
python -m http.server 8779 --bind 127.0.0.1
pause
