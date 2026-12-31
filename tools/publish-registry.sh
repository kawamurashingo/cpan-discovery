#!/usr/bin/env bash
set -euo pipefail
export_dir=$(realpath "$1")
revision=$2
remote=$(git remote get-url origin)
node -e 'const r=require(process.argv[1]); if (!r.sourceRevision || r.sourceRevision !== process.argv[2] || !r.catalogue.modules.length) process.exit(1)' "$export_dir/api/v1/registry.json" "$revision"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
git init -q -b registry "$work"
cd "$work"
git remote add origin "$remote"
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
if [[ -n $(git ls-remote origin refs/heads/registry) ]]; then
  git fetch -q --depth=1 origin refs/heads/registry
  git reset -q --hard FETCH_HEAD
  git rm -qr --ignore-unmatch api downloads
fi
cp -R "$export_dir/api" "$export_dir/downloads" .
git add -- api downloads
if git diff --cached --quiet; then exit 0; fi
git commit -qm "Publish registry from $revision"
head=$(git ls-remote --exit-code origin refs/heads/main | cut -f1)
if [[ "$head" != "$revision" ]]; then echo "Skipping superseded source $revision"; exit 0; fi
git push origin HEAD:refs/heads/registry
