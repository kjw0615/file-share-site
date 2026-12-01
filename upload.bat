@echo off
chcp 65001 >nul
cd /d "%~dp0"

git add -A
git diff --cached --quiet
if %errorlevel%==0 (
  echo No changes to upload.
  pause
  exit /b
)

for /f "tokens=*" %%t in ('powershell -NoProfile -Command "Get-Date -Format \"yyyy-MM-dd HH:mm\""') do set NOW=%%t
git commit -m "upload files %NOW%"
git push
if errorlevel 1 (
  echo.
  echo Push failed. Check the messages above.
) else (
  echo.
  echo Done. The site updates in about 1 minute.
)
pause
