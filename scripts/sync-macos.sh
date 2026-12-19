#!/bin/bash
set -e

cd "$(dirname "$0")/.."

echo "[1/4] Rebuilding READMEs and web directory data..."
python3 scripts/build.py

echo "[2/4] Staging changes..."
git add .

echo "[3/4] Committing..."
if git diff --cached --quiet; then
  echo "No changes to commit."
else
  MSG="${1:-chore: update curated resources ($(date +%Y-%m-%d))}"
  git commit -m "$MSG"
  echo "[4/4] Pushing..."
  git push
fi

echo "Done!"