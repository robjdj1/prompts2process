# Devcontainer Setup

Set up your development environment using Docker devcontainers for a consistent, pre-configured experience.

**Prerequisites:** Complete the [common setup steps](index.md#common-setup-everyone) first (authentication and repository cloning).

## Overview

The devcontainer approach provides:
- All tools pre-installed and configured
- Consistent environment across all systems
- Isolation from your host machine
- Automatic credential mounting from host

## Available Profiles

Choose the profile that matches your workshop needs:

| Profile | Description | Use Case |
|---------|-------------|----------|
| `both-agents` | Claude Code + OpenCode | Recommended for workshop |
| `claude-code` | Claude Code with firewall | Secure single-agent setup |
| `claude-code-standard` | Claude Code without firewall | Standard single-agent setup |
| `opencode` | OpenCode only | Alternative agent testing |

## Setup Steps

### 1. Install Docker and Devcontainer CLI

**Docker Desktop**
```bash
# Download and install from docker.com
# Verify installation
docker --version
```

**Devcontainer CLI**
```bash
npm install -g @devcontainers/cli

# Verify installation
devcontainer --version
```

### 2. Launch Devcontainer

**For workshop (recommended):**
```bash
devcontainer up --config .devcontainer/both-agents/devcontainer.json
```

**For other profiles:**
```bash
# Claude Code with firewall
devcontainer up --config .devcontainer/claude-code/devcontainer.json

# Claude Code without firewall
devcontainer up --config .devcontainer/claude-code-standard/devcontainer.json

# OpenCode only
devcontainer up --config .devcontainer/opencode/devcontainer.json
```

The container will:
- Pull the base image
- Build the container with all tools
- Mount your credentials from the host
- Configure the development environment
- Start in the background

### 3. Connect to the Container

**Using VS Code:**
1. Install the Dev Containers extension
2. Open Command Palette (Cmd/Ctrl+Shift+P)
3. Select "Dev Containers: Attach to Running Container"
4. Choose the prompts2process container

**Using CLI:**
```bash
# Get container ID
docker ps

# Execute shell in container
docker exec -it <container-id> bash
```

### 4. Verify Installation

Once inside the container:

```bash
# Check Claude Code version
claude --version

# Verify credentials are mounted
ls -la ~/.claude/.credentials.json

# Start the sandbox application
make web
```

In another terminal:
```bash
# Test the application
curl http://localhost:5173
```

You should see HTML content from the Raccoon Rocket Lab application.

### 5. Access the Application

Open your browser to `http://localhost:5173` to see the Raccoon Rocket Lab interface.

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

```bash
# Stop and remove existing container
devcontainer up --remove-existing-container --config .devcontainer/both-agents/devcontainer.json
```

### Updating Credentials

If you need to update your API keys, follow the [common setup authentication steps](index.md#common-setup-everyone) again, then restart the container.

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
| `Credentials not mounted` in container | Authenticate CLI tools on host before launching devcontainer |
| `~/.claude/.credentials.json` not found | Run `claude` on host to authenticate |
| Test fails with `SKIP: No credentials` | Verify credentials file exists on host and container is rebuilt |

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
3. Explore the [sandbox application](../sandbox.md)
4. Read about [agent workflows](../workflows.md)

## Additional Resources

- [VS Code Dev Containers Documentation](https://code.visualstudio.com/docs/devcontainers/containers)
- [Devcontainer CLI Reference](https://github.com/devcontainers/cli)
- [Docker Documentation](https://docs.docker.com)
