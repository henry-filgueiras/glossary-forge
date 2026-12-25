#!/bin/sh
# Builds site/ and commits it to the gh-pages branch without touching your checkout.
set -e
cd "$(dirname "$0")"
[ -z "$(git status --porcelain)" ] || { echo "commit your changes first, so the site matches a commit"; exit 1; }
node test.mjs && node site.mjs
git fetch -q origin '+refs/heads/gh-pages:refs/remotes/origin/gh-pages' 2>/dev/null || true
export GIT_INDEX_FILE="$(git rev-parse --absolute-git-dir)/site-index"
rm -f "$GIT_INDEX_FILE"; git --work-tree=site add -A .; tree=$(git write-tree); rm -f "$GIT_INDEX_FILE"
parent=$(git rev-parse -q --verify refs/remotes/origin/gh-pages || true)
if [ -n "$parent" ] && [ "$(git rev-parse "$parent^{tree}")" = "$tree" ]; then echo "site unchanged"; exit 0; fi
commit=$(git commit-tree "$tree" ${parent:+-p "$parent"} -m "Site from $(git rev-parse --short HEAD)")
git push origin "$commit:refs/heads/gh-pages"
