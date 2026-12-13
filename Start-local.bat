@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 05
findstr /C:"DESIGN PREVIEW 05" index.html >nul || (echo ERROR: This folder contains an older preview. & pause & exit /b 1)
echo Serving Preview 05 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8768/?preview=5"
python -m http.server 8768 --bind 127.0.0.1
pause
