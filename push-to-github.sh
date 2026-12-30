#!/usr/bin/env bash
set -euo pipefail

REPO_URL="https://github.com/kongsokla75-stack/MCS-DocFlow.git"
COMMIT_MSG="${1:-Update document tracking schema and deploy config}"

echo "=== MCS DocFlow: Safe GitHub Push (Pull + Rebase) ==="

if ! command -v git >/dev/null 2>&1; then
  echo "Error: git is not installed. Please install Git first."
  exit 1
fi

if [ ! -d ".git" ]; then
  git init
fi

git branch -M main

if git remote get-url origin >/dev/null 2>&1; then
  CURRENT_URL="$(git remote get-url origin)"
  if [ "$CURRENT_URL" != "$REPO_URL" ]; then
    echo "Updating origin from $CURRENT_URL to $REPO_URL"
    git remote set-url origin "$REPO_URL"
  fi
else
  git remote add origin "$REPO_URL"
fi

# Ensure unused AI Studio config is never committed
if git ls-files --error-unmatch firebase-applet-config.json >/dev/null 2>&1; then
  git rm --cached firebase-applet-config.json
fi

git add .

if ! git diff --cached --quiet; then
  git commit -m "$COMMIT_MSG"
else
  echo "No new uncommitted changes; using existing local commit(s)."
fi

echo "Fetching latest commits from origin..."
git fetch origin || true

if git ls-remote --exit-code --heads origin main >/dev/null 2>&1; then
  echo "Rebasing local main onto origin/main..."
  if ! git pull --rebase --allow-unrelated-histories origin main; then
    echo ""
    echo "Rebase paused due to merge conflict(s)."
    echo "Resolve conflicts in the listed files, then run:"
    echo "  git add ."
    echo "  git rebase --continue"
    echo "  git push -u origin main"
    exit 1
  fi
fi

echo "Pushing main to $REPO_URL..."
git push -u origin main

echo ""
echo "=== Done! Next steps ==="
echo "1. Deploy Firestore Rules: firebase deploy --only firestore:rules --project mcs-docflow"
echo "2. Build & Deploy Netlify: npm run build && netlify deploy --prod --dir=dist"
