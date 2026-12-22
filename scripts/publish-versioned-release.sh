#!/usr/bin/env bash
# Publish only the package and verified checksum generated from this workflow's tested commit.
# Existing releases and tags are never edited, deleted, moved or clobbered.
set -euo pipefail
: "${GITHUB_SHA:?}" "${GITHUB_REPOSITORY:?}" "${GH_TOKEN:?}"
[[ "$GITHUB_SHA" =~ ^[a-f0-9]{40}$ ]]
release_sha="${PMD_RELEASE_SHA:-$GITHUB_SHA}"
[[ "$release_sha" =~ ^[a-f0-9]{40}$ ]]
tag="$1"; title="$2"; notes="$3"; artifacts="$4"; shift 4
[[ "$tag" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ && -f "$notes" && -d "$artifacts" ]]
[[ "$(git rev-parse HEAD)" == "$release_sha" ]]
git merge-base --is-ancestor "$GITHUB_SHA" "$release_sha"
declare -a files=()
for asset in "$@"; do
  [[ "$asset" != */* && -s "$artifacts/$asset" ]]
  files+=("$artifacts/$asset")
done
[[ ${#files[@]} -ge 2 ]]
(cd "$artifacts" && sha256sum --check SHA256SUMS.txt)
remote_tag() {
  local refs direct peeled
  refs="$(git ls-remote origin "refs/tags/$tag" "refs/tags/$tag^{}")"
  direct="$(awk -v ref="refs/tags/$tag" '$2==ref {print $1}' <<< "$refs")"
  peeled="$(awk -v ref="refs/tags/$tag^{}" '$2==ref {print $1}' <<< "$refs")"
  printf '%s' "${peeled:-$direct}"
}
existing="$(remote_tag)"
if [[ -n "$existing" && "$existing" != "$release_sha" ]]; then
  echo "::error::Existing $tag points to another commit. Refusing to publish or move it."
  exit 1
fi
release_json="$(mktemp)"
release_error="$(mktemp)"
trap 'rm -f "$release_json" "$release_error"' EXIT
if gh api "repos/$GITHUB_REPOSITORY/releases/tags/$tag" > "$release_json" 2> "$release_error"; then
  [[ "$existing" == "$release_sha" ]] || { echo "::error::Existing release has no matching committed tag"; exit 1; }
  # An interrupted upload can leave a draft. Never modify its assets automatically.
  jq -e '.draft == false and .prerelease == false' "$release_json" >/dev/null || { echo "::error::Existing release is draft/prerelease; review manually"; exit 1; }
  for asset in "$@"; do jq -e --arg name "$asset" '.assets | any(.name == $name and .state == "uploaded" and .size > 0)' "$release_json" >/dev/null || { echo "::error::Release already exists without expected asset $asset; no overwrite attempted"; exit 1; }; done
  echo "Release $tag already published at tested SHA with required assets; no changes made."
else
  grep -q 'HTTP 404' "$release_error" || { cat "$release_error" >&2; exit 1; }
  # gh release create uploads assets to a draft and only publishes after successful upload.
  options=()
  [[ -z "$existing" ]] || options+=(--verify-tag)
  gh release create "$tag" "${files[@]}" --repo "$GITHUB_REPOSITORY" --target "$release_sha" --title "$title" --notes-file "$notes" --latest "${options[@]}"
fi
[[ "$(remote_tag)" == "$release_sha" ]] || { echo "::error::Release tag doesn't match tested SHA"; exit 1; }
gh api "repos/$GITHUB_REPOSITORY/releases/tags/$tag" > "$release_json"
jq -e '.draft == false and .prerelease == false' "$release_json" >/dev/null
for asset in "$@"; do jq -e --arg name "$asset" '.assets | any(.name == $name and .state == "uploaded" and .size > 0)' "$release_json" >/dev/null; done
jq -r '.html_url' "$release_json"
