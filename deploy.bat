@echo off
cd /d "%~dp0"
echo Pushing Vinalink updates to GitHub (dtaloan19-stack/vinalink)...
python deploy_github.py -m "Update Vinalink web app"
pause
