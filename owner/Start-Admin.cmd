@echo off
cd /d "%~dp0"
where gh >nul 2>&1 || (echo Install GitHub CLI from https://cli.github.com/ first. & pause & exit /b 1)
gh auth status --hostname github.com >nul 2>&1 || gh auth login --hostname github.com --web --git-protocol https
where py >nul 2>&1
if errorlevel 1 (python publish.py) else (py -3 publish.py)
pause
