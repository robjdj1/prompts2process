# Agent Runtimes

## What is an Agent Runtime?

An **agent runtime** is the execution environment that powers AI coding agents. It provides the infrastructure for:

- Reading, writing, and navigating project files
- Running commands, build tools, and scripts
- Integrating with external services via tool use
- Tracking conversation history and project state
- Sandboxing and permission management

This workshop covers four agent runtimes: **[Claude Code](claude-code.md)**, **[Cursor](cursor.md)**, **[Cline](cline.md)**, and **[Opencode](opencode.md)**.

## Feature Support

| Feature | Claude Code | Opencode | Cursor | Cline | Copilot |
|---------|-------------|----------|--------|-------|---------|
| **Rules** | [✓](https://code.claude.com/docs/en/memory) | [✓](https://opencode.ai/docs/rules/) | [✓](https://cursor.com/docs/context/rules) | [✓](https://docs.cline.bot/features/cline-rules) | [✓](https://docs.github.com/copilot/customizing-copilot/adding-custom-instructions-for-github-copilot) |
| **Subagents** | [✓](https://code.claude.com/docs/en/sub-agents) | [✓](https://opencode.ai/docs/agents/) | [✓](https://cursor.com/docs/context/subagents) | ✗ | ✗ |
| **Skills** | [✓](https://code.claude.com/docs/en/skills) | [✓](https://opencode.ai/docs/skills/) | [✓](https://cursor.com/docs/context/skills) | [✓](https://docs.cline.bot/features/skills) | [✓](https://code.visualstudio.com/docs/copilot/customization/agent-skills) |
| **Slash Commands** | [✓](https://code.claude.com/docs/en/slash-commands) | [✓](https://opencode.ai/docs/commands/) | [✓](https://cursor.com/docs/context/commands) | [✓](https://docs.cline.bot/features/slash-commands) | [✓](https://docs.github.com/en/copilot/reference/cheat-sheet) |
| **MCP** | [✓](https://code.claude.com/docs/en/mcp) | [✓](https://opencode.ai/docs/mcp-servers/) | [✓](https://cursor.com/docs/context/mcp) | [✓](https://docs.cline.bot/mcp/mcp-overview) | [✓](https://code.visualstudio.com/docs/copilot/customization/mcp-servers) |
| **Hooks/Plugins** | [✓](https://code.claude.com/docs/en/hooks) | [✓](https://opencode.ai/docs/plugins/) | [✓](https://cursor.com/docs/agent/hooks) | [✓](https://docs.cline.bot/features/hooks) | [✓](https://docs.github.com/en/copilot/building-copilot-extensions/about-building-copilot-extensions) |

---

## Claude Code

<div class="grid cards" markdown>

-   :material-code-braces:{ .lg .middle } **Anthropic's Official CLI**

    ---

    Anthropic-built CLI with skills, hooks, MCP support, and IDE extensions.

    [:octicons-arrow-right-24: Claude Code Deep Dive](claude-code.md)

</div>

### Quick Start

```bash
npm install -g @anthropic-ai/claude-code
claude
```

### Key Features

- **Claude Pro/Max support**: Use your existing subscription
- **Skills, hooks, MCP**: Extensible via custom workflows

### Links

| Resource | Link |
|----------|------|
| Documentation | [docs.anthropic.com/en/docs/claude-code](https://docs.anthropic.com/en/docs/claude-code) |
| Community Templates | [aitmpl.com](https://aitmpl.com) |

---

## Cursor

<div class="grid cards" markdown>

-   :material-application:{ .lg .middle } **VS Code Fork with AI Agent**

    ---

    VS Code fork with built-in agent, Tab autocomplete, inline edit, and Bugbot PR reviews.

    [:octicons-arrow-right-24: Cursor Deep Dive](cursor.md)

</div>

### Quick Start

Download from [cursor.com](https://cursor.com/downloads) and sign in.

### Key Features

- **Tab autocomplete**: Multi-line, cross-file context-aware completions
- **Inline Edit (Cmd/Ctrl+K)**: Quick changes without full agent sessions
- **Bugbot**: Automated PR review with autofix
- **Cloud Agents**: Remote execution in background VMs

### Links

| Resource | Link |
|----------|------|
| Website | [cursor.com](https://cursor.com) |
| Documentation | [cursor.com/docs](https://cursor.com/docs) |

---

## Cline

<div class="grid cards" markdown>

-   :material-puzzle:{ .lg .middle } **Open Source VS Code Extension**

    ---

    Open source VS Code extension supporting multiple AI providers. Apache 2.0 licensed.

    [:octicons-arrow-right-24: Cline Deep Dive](cline.md)

</div>

### Quick Start

Install from [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=saoudrizwan.claude-dev) and configure your API key.

### Key Features

- **Plan & Act mode**: Explore and plan before implementing
- **Multi-provider**: Claude, GPT, Gemini, DeepSeek, Qwen, local models
- **Checkpoints**: Git-based save/restore of project states

### Links

| Resource | Link |
|----------|------|
| Website | [cline.bot](https://cline.bot) |
| Documentation | [docs.cline.bot](https://docs.cline.bot) |
| GitHub | [github.com/cline/cline](https://github.com/cline/cline) |

---

## Opencode

<div class="grid cards" markdown>

-   :material-open-source-initiative:{ .lg .middle } **Open Source**

    ---

    Open source coding agent with terminal, desktop app, and IDE extension. Built-in LSP.

    [:octicons-arrow-right-24: Opencode Deep Dive](opencode.md)

</div>

### Quick Start

```bash
curl -fsSL https://opencode.ai/install | bash
opencode
```

### Key Features

- **75+ LLM providers**: Claude, GPT, Gemini, Grok, Ollama, local models
- **Built-in LSP**: Language intelligence without additional setup
- Terminal, desktop app (beta), and IDE extension
- Client/server architecture for remote execution
- 100% open source (MIT) — inspect, modify, self-host

### Links

| Resource | Link |
|----------|------|
| Website | [opencode.ai](https://opencode.ai) |
| Documentation | [opencode.ai/docs](https://opencode.ai/docs) |
| GitHub | [github.com/sst/opencode](https://github.com/sst/opencode) |

---

## Next Steps

<div class="grid cards" markdown>

-   [:octicons-arrow-right-24: Claude Code In-Depth](claude-code.md)

    Configuration, skills, hooks, MCP integration, and best practices

-   [:octicons-arrow-right-24: Cursor In-Depth](cursor.md)

    Tab autocomplete, Bugbot, Cloud Agents, and IDE integration

-   [:octicons-arrow-right-24: Cline In-Depth](cline.md)

    Plan & Act mode, checkpoints, and provider setup

-   [:octicons-arrow-right-24: Opencode In-Depth](opencode.md)

    Provider setup, agents, LSP integration, and TUI workflows

</div>
