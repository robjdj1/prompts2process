# Host Machine Setup

Set up your development environment directly on your host machine without Docker.

**Prerequisites:** Complete the [common setup steps](index.md#common-setup-everyone) first (authentication and repository cloning).

## Overview

The host setup approach provides:
- Direct access to all tools
- Faster startup after initial setup
- No Docker dependency
- Full control over your environment

## System Requirements

Before starting, ensure your system meets these requirements:

- macOS, Linux, or Windows (WSL2 recommended for Windows)
- At least 4GB free disk space
- Internet connection for downloading tools

## Installation Steps

### 1. Install Node.js 22+

**Using nvm (Recommended):**
```bash
# Install nvm if not already installed
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Reload shell configuration
source ~/.bashrc  # or ~/.zshrc

# Install Node.js 22
nvm install 22
nvm use 22

# Verify installation
node --version
npm --version
```

**Using package manager:**
```bash
# macOS with Homebrew
brew install node@22

# Ubuntu/Debian
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
```

### 2. Install Bun Runtime

```bash
curl -fsSL https://bun.sh/install | bash

# Reload shell to update PATH
source ~/.bashrc  # or ~/.zshrc

# Verify installation
bun --version
```

### 3. Install Python 3.12+

**macOS:**
```bash
brew install python@3.12
```

**Ubuntu/Debian:**
```bash
sudo apt-get update
sudo apt-get install python3.12 python3.12-venv python3-pip
```

**Verify installation:**
```bash
python3 --version
```

### 4. Install uv

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh

# Reload shell to update PATH
source ~/.bashrc  # or ~/.zshrc

# Verify installation
uv --version
```

### 5. Install Dependencies

**Python dependencies:**
```bash
uv sync
```

**Sandbox application dependencies:**
```bash
cd sandbox/raccoon-rocket-lab
bun install
cd ../..
```

### 6. Start the Application

```bash
make web
```

The application will start:
- Client: `http://localhost:5173`
- Server: `http://localhost:3000`

### 7. Verify Installation

In another terminal:
```bash
# Test the application
curl http://localhost:5173

# Check server
curl http://localhost:3000/api/rockets
```

Open your browser to `http://localhost:5173` to see the Raccoon Rocket Lab interface.

## Working on Your Host

### Starting/Stopping Services

```bash
# Start the sandbox application
make web

# Stop the sandbox application (Ctrl+C or in another terminal)
make web-down
```

### Running Tests

```bash
# Run all tests
cd sandbox/raccoon-rocket-lab
bun test

# Run specific test suites
bun test:unit
bun test:e2e
```

### Updating Dependencies

```bash
# Update Python dependencies
uv sync

# Update Node dependencies
cd sandbox/raccoon-rocket-lab
bun update
```

## Troubleshooting

### Installation Issues

| Issue | Fix |
|-------|-----|
| `nvm: command not found` | Reload shell: `source ~/.bashrc` or restart terminal |
| `node: command not found` after nvm install | Run `nvm use 22` to activate Node.js 22 |
| `bun: command not found` | Reload shell: `source ~/.bashrc` or add `~/.bun/bin` to PATH |
| `python3: command not found` | Install Python via package manager for your OS |
| `uv: command not found` | Reload shell or add `~/.cargo/bin` to PATH |

### Permission Issues

| Issue | Fix |
|-------|-----|
| `EACCES` npm global install error | Use nvm or fix npm permissions: `mkdir ~/.npm-global && npm config set prefix '~/.npm-global'` |
| Permission denied running scripts | Make scripts executable: `chmod +x script-name.sh` |
| Cannot write to directory | Check directory ownership: `ls -la` and use `sudo chown` if needed |

### Runtime Issues

| Issue | Fix |
|-------|-----|
| Port already in use (3000 or 5173) | Run `make web-down` or kill process: `lsof -ti:5173 \| xargs kill` |
| `bun install` fails | Clear cache: `rm -rf node_modules && bun install` |
| `uv sync` fails | Remove lock file: `rm uv.lock && uv sync` |
| Application won't start | Check all tools installed: `node --version && bun --version && python3 --version` |

### Version Conflicts

| Issue | Fix |
|-------|-----|
| Wrong Node.js version | Use nvm: `nvm use 22` |
| Multiple Python versions | Use specific version: `python3.12` instead of `python3` |
| Conflicting global packages | Use nvm to isolate Node.js environments |

### Debugging Commands

**Check installed versions:**
```bash
node --version
npm --version
bun --version
python3 --version
uv --version
claude --version
```

**Check running processes:**
```bash
# Check what's using ports
lsof -i :5173
lsof -i :3000

# Kill process by port
lsof -ti:5173 | xargs kill
```

**Check PATH:**
```bash
echo $PATH
which node
which bun
which python3
```

## Platform-Specific Notes

### macOS

- Use Homebrew for package management
- Some tools may require Xcode Command Line Tools: `xcode-select --install`
- M1/M2 users: All tools are ARM64 compatible

### Linux

- Ubuntu/Debian users should use apt-get
- Fedora/RHEL users should use dnf/yum
- May need build tools: `sudo apt-get install build-essential`

### Windows (WSL2)

- Use Ubuntu WSL2 for best compatibility
- Follow Linux installation steps
- Access application at `http://localhost:5173` from Windows browser
- Docker Desktop with WSL2 backend recommended if switching to devcontainer

## Verification Checklist

After completing setup, verify everything works:

- [ ] `node --version` shows v22.x or higher
- [ ] `bun --version` shows installed version
- [ ] `python3 --version` shows 3.12 or higher
- [ ] `uv --version` shows installed version
- [ ] `make web` starts the sandbox application
- [ ] `curl http://localhost:5173` returns HTML content
- [ ] Browser shows Raccoon Rocket Lab at `http://localhost:5173`
- [ ] `make web-down` successfully stops services

## Next Steps

Once your host environment is set up:

1. [Return to setup overview](index.md)
2. Review the [workshop overview](../index.md)
3. Explore the [sandbox application](../sandbox.md)
4. Read about [agent workflows](../workflows.md)

## Additional Resources

- [Node.js Documentation](https://nodejs.org/docs)
- [Bun Documentation](https://bun.sh/docs)
- [uv Documentation](https://docs.astral.sh/uv)
- [nvm Repository](https://github.com/nvm-sh/nvm)
