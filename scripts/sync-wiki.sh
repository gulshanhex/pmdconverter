#!/usr/bin/env bash
# Sync versioned docs to existing GitHub Wiki; keep unversioned pages and full history.
# Use only the workflow's repository-scoped token. No force-push, settings edits or credentials export.
set -euo pipefail
: "${GITHUB_WORKSPACE:?}" "${GITHUB_REPOSITORY:?}" "${GITHUB_SHA:?}" "${GH_TOKEN:?}" "${RUNNER_TEMP:?}"
[[ "$GITHUB_REPOSITORY" == "gulshanhex/pmdconverter" || "$GITHUB_REPOSITORY" == "gulshanhex/pmdconverter-site" ]]
wiki="$RUNNER_TEMP/pmd-existing-wiki"
[[ ! -e "$wiki" ]]
export GIT_TERMINAL_PROMPT=0
auth=(-c credential.helper= -c 'credential.helper=!gh auth git-credential')
# A repository-scoped GITHUB_TOKEN may not authorize wiki pushes for some repositories.
# Surface that failure in this independent job rather than changing settings.
git "${auth[@]}" clone "https://github.com/${GITHUB_REPOSITORY}.wiki.git" "$wiki"
branch="$(git -C "$wiki" symbolic-ref --short HEAD)"
shopt -s nullglob
pages=("$GITHUB_WORKSPACE"/docs/wiki/*.md)
[[ ${#pages[@]} -gt 0 && -f "$GITHUB_WORKSPACE/docs/wiki/Home.md" && -f "$GITHUB_WORKSPACE/docs/wiki/_Sidebar.md" ]]
for page in "${pages[@]}"; do
  name="$(basename "$page")"
  cp "$page" "$wiki/$name"
  git -C "$wiki" add -- "$name"
done
if git -C "$wiki" diff --cached --quiet; then
  echo "Wiki already matches versioned documentation; no change made."
  exit 0
fi
git -C "$wiki" -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' commit -m "Sync release documentation from ${GITHUB_SHA:0:12}"
git -C "$wiki" "${auth[@]}" push origin "HEAD:refs/heads/$branch"
echo "Wiki updated without rewriting history: $(git -C "$wiki" rev-parse HEAD)"
