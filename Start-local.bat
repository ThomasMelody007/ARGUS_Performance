@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 16
findstr /C:"DESIGN PREVIEW 16" index.html >nul || (echo ERROR: This folder contains an older preview. & pause & exit /b 1)
echo Serving Preview 16 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8779/?preview=16"
python -m http.server 8779 --bind 127.0.0.1
pause
