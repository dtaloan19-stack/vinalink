@echo off
cd /d "%~dp0"
echo Starting VINALINK WEB APP at http://127.0.0.1:8792 ...
start "" http://127.0.0.1:8792
python server.py
pause
