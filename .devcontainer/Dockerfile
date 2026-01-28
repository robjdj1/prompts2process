# Standard devcontainer for AI coding agents
# Provides Node.js, Python/uv, and common development tools

FROM mcr.microsoft.com/devcontainers/base:bookworm

ARG INSTALL_CLAUDE_CODE=false
ARG INSTALL_OPENCODE=false
ARG INSTALL_CODEX=false
ARG INSTALL_CLINE=false

# Install Node.js 24
RUN curl -fsSL https://deb.nodesource.com/setup_24.x | bash - \
    && apt-get install -y nodejs \
    && npm install -g npm@latest

# Install Bun runtime
RUN curl -fsSL https://bun.sh/install | bash \
    && mv /root/.bun/bin/bun /usr/local/bin/bun \
    && ln -s /usr/local/bin/bun /usr/local/bin/bunx

# Install uv for Python management
RUN curl -LsSf https://astral.sh/uv/install.sh | sh \
    && mv /root/.local/bin/uv /usr/local/bin/uv \
    && mv /root/.local/bin/uvx /usr/local/bin/uvx

# Install common development tools
RUN apt-get update && apt-get install -y \
    fzf \
    jq \
    ripgrep \
    fd-find \
    tree \
    && rm -rf /var/lib/apt/lists/*

# Set up Python 3.12 as default via uv (for root)
RUN uv python install 3.12

# Install Playwright Chromium to shared system location with dependencies
ENV PLAYWRIGHT_BROWSERS_PATH=/opt/playwright-browsers
RUN npx playwright install --with-deps chromium \
    && chmod -R 755 /opt/playwright-browsers

# Install Codex if requested (as root, before switching to vscode user)
RUN if [ "$INSTALL_CODEX" = "true" ]; then \
    npm install -g @openai/codex; \
    fi

# Install Cline CLI if requested (as root for global npm install)
RUN if [ "$INSTALL_CLINE" = "true" ]; then \
    npm install -g cline; \
    fi

USER vscode

# Ensure uv, claude, and opencode are available for vscode user
ENV PATH="/home/vscode/.opencode/bin:/home/vscode/.local/bin:$PATH"

# Set up Python 3.12 for vscode user and create necessary directories
RUN uv python install 3.12 \
    && mkdir -p /home/vscode/.local/share/uv

# Install Claude Code CLI if requested (as vscode user)
RUN if [ "$INSTALL_CLAUDE_CODE" = "true" ]; then \
    curl -fsSL https://claude.ai/install.sh | bash; \
    fi

# Install OpenCode if requested (as vscode user)
RUN if [ "$INSTALL_OPENCODE" = "true" ]; then \
    curl --retry 5 --retry-delay 2 --retry-connrefused -fsSL https://opencode.ai/install | bash; \
    fi
