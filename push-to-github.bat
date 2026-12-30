@echo off
setlocal EnableDelayedExpansion

set "REPO_URL=https://github.com/kongsokla75-stack/MCS-DocFlow.git"
set "COMMIT_MSG=Update document tracking schema and deploy config"
if not "%~1"=="" set "COMMIT_MSG=%~1"

echo === MCS DocFlow: Safe GitHub Push (Pull + Rebase) ===

where git >nul 2>nul
if errorlevel 1 (
  echo Error: git is not installed. Please install Git for Windows first.
  pause
  exit /b 1
)

if not exist ".git" (
  git init
)

git branch -M main

git remote get-url origin >nul 2>nul
if errorlevel 1 (
  git remote add origin "%REPO_URL%"
) else (
  for /f "delims=" %%u in ('git remote get-url origin') do set "CURRENT_URL=%%u"
  if not "!CURRENT_URL!"=="%REPO_URL%" (
    echo Updating origin from !CURRENT_URL! to %REPO_URL%
    git remote set-url origin "%REPO_URL%"
  )
)

git ls-files --error-unmatch firebase-applet-config.json >nul 2>nul
if not errorlevel 1 (
  git rm --cached firebase-applet-config.json
)

git add .
git diff --cached --quiet
if errorlevel 1 (
  git commit -m "%COMMIT_MSG%"
) else (
  echo No new uncommitted changes; using existing local commit(s).
)

echo Fetching latest commits from origin...
git fetch origin

git ls-remote --exit-code --heads origin main >nul 2>nul
if not errorlevel 1 (
  echo Rebasing local main onto origin/main...
  git pull --rebase --allow-unrelated-histories origin main
  if errorlevel 1 (
    echo.
    echo Rebase paused due to merge conflict(s).
    echo Resolve conflicts in the listed files, then run:
    echo   git add .
    echo   git rebase --continue
    echo   git push -u origin main
    pause
    exit /b 1
  )
)

echo Pushing main to %REPO_URL%...
git push -u origin main
if errorlevel 1 (
  echo.
  echo Push failed. Verify your GitHub sign-in and try again.
  pause
  exit /b 1
)

echo.
echo === Done! Next steps ===
echo 1. Deploy Firestore Rules: firebase deploy --only firestore:rules --project mcs-docflow
echo 2. Build ^& Deploy Netlify: npm run build ^&^& netlify deploy --prod --dir=dist
pause
