@echo off
cd /d "%~dp0\.."

echo [1/4] Rebuilding READMEs and web directory data...
python scripts\build.py || (
  echo [ERROR] Build failed! Make sure Python 3 is installed.
  pause
  exit /b 1
)

echo [2/4] Staging changes...
git add .

echo [3/4] Committing...
git diff --cached --quiet && (
  echo No new changes to commit.
) || (
  set "MSG=%~1"
  if "%MSG%"=="" set "MSG=chore: update curated resources"
  git commit -m "%MSG%"
)

echo [4/4] Pushing...
git push && (
  echo Push successful!
) || (
  echo [ERROR] Push failed! Please check your network connection.
)

echo Done!
pause