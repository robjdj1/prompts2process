# Devcontainer Setup

Set up your development environment using Docker devcontainers for a consistent, pre-configured experience.

**Prerequisites:** Complete the [common setup steps](index.md#common-setup-everyone) first (authentication and repository cloning).

## Overview

The devcontainer approach provides:
- All tools pre-installed and configured
- Consistent environment across all systems
- Isolation from your host machine
- Isolated credential storage (prevents conflicts with host Claude Code)

## Available Profiles

Choose the profile that matches your workshop needs:

| Profile | Description | Use Case |
|---------|-------------|----------|
| `both-agents` | Claude Code + OpenCode | Recommended for workshop |
| `claude-code` | Claude Code with firewall | Secure single-agent setup |
| `claude-code-standard` | Claude Code without firewall | Standard single-agent setup |
| `opencode` | OpenCode only | Alternative agent testing |

## Setup Steps

### 1. Prepare Credentials Directory

The devcontainer uses an isolated credentials directory (`~/.claude-devcontainer`) to prevent conflicts when running Claude Code on both your host machine and inside the container. This avoids an issue where running Claude Code on the host can delete credentials inside the container.

**To avoid re-authenticating inside the container**, copy your existing credentials:

```bash
mkdir -p ~/.claude-devcontainer && cp -r ~/.claude/* ~/.claude-devcontainer/
```

If you skip this step, you'll need to run `claude` inside the container and authenticate via OAuth when first using it.

### 2. Install Docker and VS Code Dev Containers Extension

**Docker Desktop**
```bash
# Download and install from docker.com
# Verify installation
docker --version
```

**VS Code Dev Containers Extension**

Install the [Dev Containers extension](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers) (`ms-vscode-remote.remote-containers`) in VS Code:

1. Open VS Code
2. Go to Extensions (Cmd/Ctrl+Shift+X)
3. Search for "Dev Containers"
4. Install the extension by Microsoft

### 3. Launch Devcontainer

1. Open VS Code in the repository root
2. Open Command Palette (Cmd/Ctrl+Shift+P)
3. Select "Dev Containers: Reopen in Container"
4. Choose your profile when prompted:

| Profile | Description |
|---------|-------------|
| `both-agents` | Claude Code + OpenCode (recommended for workshop) |
| `claude-code` | Claude Code with firewall |
| `claude-code-standard` | Claude Code without firewall |
| `opencode` | OpenCode only |

The container will:
- Pull the base image
- Build the container with all tools
- Mount your credentials from the host
- Configure the development environment
- Open VS Code connected to the container

### 5. Verify Installation

Once inside the container:

```bash
# Check Claude Code version
claude --version

# Start the sandbox application
make web
```


### 6. Access the Application

Open your browser to `http://localhost:35806` to see the Raccoon Rocket Lab interface.

## Working in the Devcontainer

### Starting/Stopping Services

```bash
# Start the sandbox application
make web

# Stop the sandbox application
make web-down
```

### Rebuilding the Container

If you need to rebuild from scratch:

1. Open Command Palette (Cmd/Ctrl+Shift+P)
2. Select "Dev Containers: Rebuild Container"

Or to rebuild without cache:

1. Open Command Palette (Cmd/Ctrl+Shift+P)
2. Select "Dev Containers: Rebuild Container Without Cache"

### Updating Credentials

Container credentials are stored in `~/.claude-devcontainer` on your host, isolated from your main `~/.claude` directory.

**To update credentials:**

Option 1: Re-authenticate inside the container
```bash
# Inside the container
claude
# Follow OAuth prompts
```

Option 2: Copy updated credentials from host
```bash
# On your host machine
cp -r ~/.claude/* ~/.claude-devcontainer/
```

Then restart the container if needed.

## Troubleshooting

### Docker Issues

| Issue | Fix |
|-------|-----|
| `docker: command not found` | Install Docker Desktop from docker.com |
| `Permission denied` connecting to Docker | Add user to docker group: `sudo usermod -aG docker $USER` then logout/login |
| `Cannot connect to Docker daemon` | Start Docker Desktop application |
| Docker Desktop not starting | Check system requirements, restart computer |

### Credential Issues

| Issue | Fix |
|-------|-----|
| `Credentials not mounted` in container | Run `mkdir -p ~/.claude-devcontainer && cp -r ~/.claude/* ~/.claude-devcontainer/` on host, or authenticate inside container |
| `~/.claude/.credentials.json` not found in container | Copy credentials: `cp -r ~/.claude/* ~/.claude-devcontainer/` or run `claude` inside container to authenticate |
| Test fails with `SKIP: No credentials` | Verify credentials file exists in `~/.claude-devcontainer/.credentials.json` on host |
| Credentials disappear after running Claude on host | This is expected with the old setup; the new isolated directory (`~/.claude-devcontainer`) prevents this |

### Container Issues

| Issue | Fix |
|-------|-----|
| `command not found: claude` in container | Rebuild container with `--remove-existing-container` flag |
| Container won't start | Check Docker Desktop is running, view logs with `docker logs <container-id>` |
| Port already in use (3000 or 5173) | Run `make web-down` or stop conflicting services |
| Out of disk space | Run `docker system prune` to clean up unused images |

### Debugging Commands

**Check Docker is running:**
```bash
docker ps
```

**View container logs:**
```bash
docker logs <container-id>
```

**Inspect container:**
```bash
docker inspect <container-id>
```

**Verify credentials inside container:**
```bash
docker exec <container-id> ls -la /home/vscode/.claude/.credentials.json
```

**Verify credentials on host (isolated directory):**
```bash
ls -la ~/.claude-devcontainer/.credentials.json
```

**Check mounted volumes:**
```bash
docker inspect <container-id> | grep -A 10 Mounts
```

## Verification Checklist

After completing setup, verify everything works:

- [ ] Docker Desktop is running
- [ ] Container is running (`docker ps` shows it)
- [ ] `claude --version` returns version information inside container
- [ ] Credentials file exists: `ls -la ~/.claude/.credentials.json`
- [ ] `make web` starts the sandbox application
- [ ] `curl http://localhost:5173` returns HTML content
- [ ] Browser shows Raccoon Rocket Lab at `http://localhost:5173`
- [ ] `make web-down` successfully stops services

## Next Steps

Once your devcontainer is set up:

1. [Return to setup overview](index.md)
2. Review the [workshop overview](../index.md)
3. Explore the concepts and tools documentation

## Additional Resources

- [VS Code Dev Containers Documentation](https://code.visualstudio.com/docs/devcontainers/containers)
- [Dev Containers Extension](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers)
- [Docker Documentation](https://docs.docker.com)
