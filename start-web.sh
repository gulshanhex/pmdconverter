#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT="${1:-8000}"
printf 'PMD Converter standalone web tool: http://localhost:%s/web/\n' "$PORT"
exec python3 -m http.server "$PORT" --directory "$ROOT"
