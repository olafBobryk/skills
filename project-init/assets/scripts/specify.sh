#!/bin/sh
set -eu

# Official github/spec-kit v1.4.5, pinned to its release source commit.
repo_dir=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
cd "$repo_dir"
exec uvx --from git+https://github.com/github/spec-kit.git@6ba8beefff8d6408cadd62038e92d459093e33a8 specify "$@"
