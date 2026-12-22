#!/usr/bin/env bash
# Publish the tested, generated public/app snapshot only. Never force or merge a new remote HEAD.
set -euo pipefail
: "${GITHUB_SHA:?}" "${GITHUB_REPOSITORY:?}" "${GH_TOKEN:?}" "${GITHUB_OUTPUT:?}"
[[ "$GITHUB_REPOSITORY" == 'gulshanhex/pmdconverter' && "$GITHUB_SHA" =~ ^[a-f0-9]{40}$ ]]
[[ "$(git rev-parse HEAD)" == "$GITHUB_SHA" ]]
# Public/app is the only staged path; npm and Python build outputs elsewhere are not committed.
[[ -z "$(git diff --cached --name-only)" ]]
git add -A -- public/app
refs="$(git ls-remote origin 'refs/tags/v1.5.1' 'refs/tags/v1.5.1^{}')"
direct="$(awk '$2=="refs/tags/v1.5.1" {print $1}' <<< "$refs")"
peeled="$(awk '$2=="refs/tags/v1.5.1^{}" {print $1}' <<< "$refs")"
tagged="${peeled:-$direct}"
if [[ -n "$tagged" ]]; then
  [[ "$tagged" == "$GITHUB_SHA" ]] || { echo "::error::Existing v1.5.1 tag points to a different commit"; exit 1; }
  git diff --cached --quiet || { echo "::error::Existing v1.5.1 has a different generated snapshot; refusing to alter main"; exit 1; }
fi
if ! git diff --cached --quiet; then
  git -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' commit -m 'build: bundle tested PMD Converter site v1.5.1'
  [[ "$(git rev-parse HEAD^)" == "$GITHUB_SHA" ]]
  git diff --name-only "$GITHUB_SHA" HEAD | awk '!/^public\/app\// {print; bad=1} END {exit bad}'
  # Recheck remote branch immediately before push. A race after this check is
  # handled by normal non-force git push refusing the non-fast-forward update.
  current="$(git ls-remote origin refs/heads/main | awk '{print $1}')"
  [[ "$current" == "$GITHUB_SHA" ]] || { echo "::error::main changed while building; refusing to push generated snapshot"; exit 1; }
  export GIT_TERMINAL_PROMPT=0
  git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push origin HEAD:refs/heads/main
fi
sha="$(git rev-parse HEAD)"
[[ "$(git ls-remote origin refs/heads/main | awk '{print $1}')" == "$sha" ]] || { echo "::error::main changed; refusing release publication"; exit 1; }
echo "sha=$sha" >> "$GITHUB_OUTPUT"
