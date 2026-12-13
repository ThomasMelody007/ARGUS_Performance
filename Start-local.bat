@echo off
cd /d "%~dp0"
title ARGUS Performance - Preview 15
findstr /C:"DESIGN PREVIEW 15" index.html >nul || (echo ERROR: This folder contains an older preview. & pause & exit /b 1)
echo Serving Preview 15 from %CD%
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:8778/?preview=15"
python -m http.server 8778 --bind 127.0.0.1
pause
