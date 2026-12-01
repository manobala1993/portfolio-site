#!/usr/bin/env bash
#
# Run the API checker, then publish the result as status.json on the "api-status" branch.
# The Free API Explorer page reads that file from raw.githubusercontent.com.
#
# Why a separate branch: a commit that a workflow pushes with GITHUB_TOKEN does not trigger a
# GitHub Pages build, so committing status.json to main would never reach the live site. Reading
# the file straight from a branch needs no build, and it keeps a daily data file out of main's
# history. Every run replaces the branch with one fresh commit; the rolling history of each
# API lives inside status.json itself, so the repository does not grow.
#
# Environment (all optional inside GitHub Actions):
#   STATUS_REMOTE  git URL to publish to. Default: this repo, built from GITHUB_REPOSITORY and GITHUB_TOKEN.
#   STATUS_BRANCH  branch to publish to. Default: api-status
#   CATALOG        catalog file. Default: data/apis.json next to this script's repo root
#   NO_PUBLISH=1   check only; write the result to STATUS_OUT (default ./status.json), push nothing
#   CHECK_ARGS     extra arguments for check-apis.mjs, e.g. "--only nager-date"
#
# Try it on your own machine without publishing:   NO_PUBLISH=1 bash scripts/run-check.sh

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BRANCH="${STATUS_BRANCH:-api-status}"
CATALOG="${CATALOG:-$ROOT/data/apis.json}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# Never let a token reach the log, even inside an error message.
mask() { sed -E 's#://[^@/[:space:]]*@#://***@#g'; }

REMOTE="${STATUS_REMOTE:-}"
if [ -z "$REMOTE" ] && [ -n "${GITHUB_TOKEN:-}" ] && [ -n "${GITHUB_REPOSITORY:-}" ]; then
  REMOTE="https://x-access-token:${GITHUB_TOKEN}@github.com/${GITHUB_REPOSITORY}.git"
fi
if [ -z "$REMOTE" ] && [ "${NO_PUBLISH:-}" != "1" ]; then
  echo "run-check: nowhere to publish. Run it inside GitHub Actions, set STATUS_REMOTE, or use NO_PUBLISH=1." >&2
  exit 2
fi

# 1. Fetch the previous status.json, so each API keeps its history from run to run.
PREVIOUS="$WORK/previous.json"
if [ -n "$REMOTE" ]; then
  rc=0
  git ls-remote --exit-code --heads "$REMOTE" "refs/heads/$BRANCH" >/dev/null 2>"$WORK/git.err" || rc=$?
  if [ "$rc" -eq 0 ]; then
    git init -q "$WORK/prev"
    if git -C "$WORK/prev" fetch -q --depth=1 "$REMOTE" "refs/heads/$BRANCH" 2>"$WORK/git.err"; then
      git -C "$WORK/prev" show FETCH_HEAD:status.json >"$PREVIOUS" 2>/dev/null || rm -f "$PREVIOUS"
    else
      echo "run-check: could not fetch $BRANCH:" >&2
      mask <"$WORK/git.err" >&2
      exit 1
    fi
  elif [ "$rc" -eq 2 ]; then
    echo "run-check: no $BRANCH branch yet, starting a fresh history."
  else
    # Could not even ask. Stop rather than publish a file that has lost its history.
    echo "run-check: could not reach the remote (git exit $rc):" >&2
    mask <"$WORK/git.err" >&2
    exit 1
  fi
fi

# 2. Check every API. A down API is recorded, not treated as a failure.
OUT="$WORK/status.json"
args=(--catalog "$CATALOG" --out "$OUT")
if [ -s "$PREVIOUS" ]; then args+=(--previous "$PREVIOUS"); fi
if [ -n "${CHECK_ARGS:-}" ]; then
  # shellcheck disable=SC2206  # deliberate word splitting of a flat argument string
  args+=(${CHECK_ARGS})
fi
node "$ROOT/scripts/check-apis.mjs" "${args[@]}"

# 3. Publish, or just keep the file.
if [ "${NO_PUBLISH:-}" = "1" ]; then
  cp "$OUT" "${STATUS_OUT:-status.json}"
  echo "run-check: NO_PUBLISH=1, wrote ${STATUS_OUT:-status.json} and pushed nothing."
  exit 0
fi

PUB="$WORK/pub"
git init -q "$PUB"
git -C "$PUB" symbolic-ref HEAD "refs/heads/$BRANCH"
cp "$OUT" "$PUB/status.json"
cat >"$PUB/README.md" <<'EOF'
# api-status

Written by `.github/workflows/api-check.yml` (`scripts/check-apis.mjs`). This branch holds one
file, `status.json`, which the API Explorer page reads. Every run replaces the branch with a
single commit; each API's rolling history is kept inside `status.json`. Do not edit by hand.
EOF
git -C "$PUB" add status.json README.md
git -C "$PUB" \
  -c user.name="${GIT_COMMITTER_NAME:-github-actions[bot]}" \
  -c user.email="${GIT_COMMITTER_EMAIL:-41898282+github-actions[bot]@users.noreply.github.com}" \
  -c commit.gpgsign=false \
  commit -q -m "API status $(date -u +%Y-%m-%dT%H:%MZ)"

if ! git -C "$PUB" push -q --force "$REMOTE" "HEAD:refs/heads/$BRANCH" 2>"$WORK/git.err"; then
  echo "run-check: could not push to $BRANCH:" >&2
  mask <"$WORK/git.err" >&2
  echo "run-check: if this is a permissions error, check Settings > Actions > General > Workflow permissions." >&2
  exit 1
fi

node -e '
  const s = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).summary;
  console.log(`run-check: published status.json to ${process.argv[2]} (${s.up} up, ${s.down} down of ${s.total}).`);
' "$OUT" "$BRANCH"
