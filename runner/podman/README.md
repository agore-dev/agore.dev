# Rootless Podman self-hosted runner

Local GitHub Actions runner for the `agore-dev` organization, running in a
rootless Podman container under a user systemd service (Quadlet).

## Why this shape

- No GitHub-hosted Actions minutes are consumed for jobs routed to the runner.
- Rootless Podman runs inside user namespaces; the container cannot see the
  host home directory, SSH keys, Tailscale socket, or the Podman/Docker socket.
- The container root filesystem is read-only; only `/home/runner` is a named
  volume and `/tmp` is tmpfs.
- CPU, memory, PID and shared-memory limits are enforced.
- Workflow jobs must request the labels `self-hosted`, `linux`, `agore-local`.

This is still a container sharing the host kernel. For stronger isolation use a
KVM VM (`systemd-vmspawn`) instead. Do not attach this runner to public repos.

## Files

- `Containerfile` — Ubuntu 24.04 + pinned GitHub Actions runner + git-lfs.
- `entrypoint.sh` — copies runner into the persistent volume, registers once
  using `RUNNER_TOKEN`, then runs the listener in the foreground.
- `agore-actions-runner.container` — rootless Podman Quadlet unit.
- `install.sh` — builds the image and installs the Quadlet + env template.

## First-time registration

1. Build and install:

   ```bash
   cd runner/podman
   ./install.sh
   ```

2. Create a short-lived **organization** runner registration token:

   GitHub → Organization `agore-dev` → Settings → Actions → Runners →
   **New runner** → Linux x64. Copy the token (or use the API with an
   org-admin/fine-grained token: `POST /orgs/agore-dev/actions/runners/registration-token`).

3. Put it in `~/.config/agore-runner/runner.env` (mode 0600):

   ```dotenv
   RUNNER_URL=https://github.com/agore-dev
   RUNNER_NAME=agore-podman-1
   RUNNER_LABELS=agore-local,linux
   RUNNER_TOKEN=<REGISTRATION_TOKEN>
   ```

4. Start the user service (the Quadlet `[Install]` section auto-starts it at
   boot; do not use `systemctl --user enable`, generated units reject it):

   ```bash
   systemctl --user daemon-reload
   systemctl --user start agore-actions-runner.service
   ```

5. Once the runner appears online in GitHub, remove `RUNNER_TOKEN` from the env
   file and restart so the token is not kept on disk:

   ```bash
   systemctl --user restart agore-actions-runner.service
   ```

Linger is enabled for the user, and Quadlet's `[Install] WantedBy=default.target`
generates a `default.target.wants` link, so the rootless service and container
start after boot even before a desktop login. Check:

```bash
loginctl show-user "$USER" -p Linger
systemctl --user status agore-actions-runner.service
podman ps --filter name=agore-actions-runner
```

## Routing workflows to the runner

In each workflow, change Ubuntu jobs from:

```yaml
runs-on: ubuntu-latest
```

to:

```yaml
runs-on: [self-hosted, linux, agore-local]
```

Keep `windows-latest` / `macos-latest` on GitHub-hosted runners. Only private
organization repositories with trusted contributors should target self-hosted
runners.

## Operations

Logs:

```bash
podman logs -f agore-actions-runner
journalctl --user -u agore-actions-runner.service -f
```

Restart:

```bash
systemctl --user restart agore-actions-runner.service
```

Upgrade runner version: update `RUNNER_VERSION` / `RUNNER_SHA256` in
`Containerfile` and `VERSION` in `install.sh`, rebuild, and restart. Also reset
the runner volume if the runner binary copy in the volume must be refreshed:

```bash
systemctl --user stop agore-actions-runner.service
podman volume rm agore-runner-home
./install.sh
```

## Security notes

- Never put a runner registration token or PAT in the repo.
- Keep `RUNNER_TOKEN` only for the first registration, then remove it.
- Do not mount `/var/run/docker.sock` or `~/.ssh` into the runner.
- Use branch protection on `main`/`release` and avoid self-hosted runners on
  public repositories or fork pull requests.
