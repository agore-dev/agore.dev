#!/usr/bin/env bash
set -euo pipefail

RUNNER_DIR="${RUNNER_DIR:-/home/runner/actions-runner}"
RUNNER_DIST="${RUNNER_DIST:-/opt/actions-runner}"
RUNNER_WORK="${RUNNER_WORK:-/home/runner/_work}"
RUNNER_URL="${RUNNER_URL:-https://github.com/agore-dev}"
RUNNER_NAME="${RUNNER_NAME:-agore-podman-1}"
RUNNER_LABELS="${RUNNER_LABELS:-agore-local,linux}"

mkdir -p "$RUNNER_DIR" "$RUNNER_WORK"
if [ ! -x "$RUNNER_DIR/run.sh" ]; then
  echo "agore-runner: installing runner into persistent volume" >&2
  cp -a "$RUNNER_DIST/." "$RUNNER_DIR/"
fi

cd "$RUNNER_DIR"

if [ ! -f .runner ]; then
  if [ -z "${RUNNER_TOKEN:-}" ]; then
    echo "agore-runner: RUNNER_TOKEN is required for first registration; see runner/podman/README.md" >&2
    exit 78
  fi
  ./config.sh \
    --unattended \
    --replace \
    --disableupdate \
    --url "$RUNNER_URL" \
    --token "$RUNNER_TOKEN" \
    --name "$RUNNER_NAME" \
    --work "$RUNNER_WORK" \
    --labels "$RUNNER_LABELS"
fi

exec ./run.sh
