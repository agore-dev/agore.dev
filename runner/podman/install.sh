#!/usr/bin/env bash
# Install/build the rootless Podman runner on a Linux user account.
# Requires a runner registration token for first start (do not commit it).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
VERSION="${RUNNER_VERSION:-2.339.0}"
IMAGE="localhost/agore-actions-runner:${VERSION}"
QUADLET_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/containers/systemd"
ENV_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/agore-runner"
ENV_FILE="${ENV_DIR}/runner.env"

if ! command -v podman >/dev/null 2>&1; then
  echo "podman is required" >&2
  exit 1
fi
if ! podman info >/dev/null 2>&1; then
  echo "rootless podman is not working for user $(id -un)" >&2
  exit 1
fi

echo "==> building ${IMAGE}"
podman build \
  --build-arg "RUNNER_VERSION=${VERSION}" \
  -t "${IMAGE}" \
  -f "${ROOT}/Containerfile" \
  "${ROOT}"

mkdir -p "${QUADLET_DIR}" "${ENV_DIR}"
chmod 0700 "${ENV_DIR}"
install -m 0644 "${ROOT}/agore-actions-runner.container" "${QUADLET_DIR}/agore-actions-runner.container"

if [ ! -f "${ENV_FILE}" ]; then
  cat >"${ENV_FILE}" <<'EOF'
# Agore rootless Podman runner configuration. Keep mode 0600.
# Set RUNNER_TOKEN once for first registration, then remove the line.
RUNNER_URL=https://github.com/agore-dev
RUNNER_NAME=agore-podman-1
RUNNER_LABELS=agore-local,linux
RUNNER_TOKEN=
EOF
  chmod 0600 "${ENV_FILE}"
fi

if grep -q '^RUNNER_TOKEN=$' "${ENV_FILE}" || ! grep -q '^RUNNER_TOKEN=.' "${ENV_FILE}"; then
  cat >&2 <<EOF
Installed image and Quadlet unit. Next:
  1. Put a short-lived organization runner registration token in ${ENV_FILE}:
       RUNNER_TOKEN=<token>
  2. Start the service (the Quadlet [Install] section auto-starts it at boot):
       systemctl --user daemon-reload
       systemctl --user start agore-actions-runner.service
  3. After the runner registers, remove RUNNER_TOKEN from ${ENV_FILE} and restart:
       systemctl --user restart agore-actions-runner.service
  4. Check:
       systemctl --user status agore-actions-runner.service
       podman ps --filter name=agore-actions-runner
EOF
  exit 0
fi

systemctl --user daemon-reload
systemctl --user start agore-actions-runner.service
systemctl --user --no-pager --full status agore-actions-runner.service
