@echo off
cd /d "%~dp0"
start "" http://localhost:8765/?preview=2
python -m http.server 8765
pause
