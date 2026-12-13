@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 11
findstr /C:"DESIGN PREVIEW 11" index.html >nul || (echo ERROR: This folder contains an older preview. & pause & exit /b 1)
echo Serving Preview 11 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8774/?preview=11"
python -m http.server 8774 --bind 127.0.0.1
pause
