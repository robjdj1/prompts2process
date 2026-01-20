# Model Context Protocol

MCP provides a standardized way for AI agents to connect to external services. Every MCP server costs context tokens, expands the security surface, and adds operational complexity. The question isn't "can MCP do this?" but "is MCP the right tool for this?"

> "Bash is all you need" - Many tasks that seem to require MCP servers are better solved with existing CLI tools.

## What MCP Actually Is

MCP is a JSON-RPC protocol connecting AI applications to external systems:

```
┌─────────────────────────────────────────────────────────────┐
│                        Host (AI App)                        │
│  Claude Code, Cursor, Opencode, etc.                        │
│                                                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │   Client    │  │   Client    │  │   Client    │         │
│  │  (handler)  │  │  (handler)  │  │  (handler)  │         │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘         │
└─────────┼────────────────┼────────────────┼─────────────────┘
          │                │                │
          ▼                ▼                ▼
    ┌──────────┐     ┌──────────┐     ┌──────────┐
    │  Server  │     │  Server  │     │  Server  │
    │ (Postgres)│    │  (Slack) │     │  (JIRA)  │
    └──────────┘     └──────────┘     └──────────┘
```

Each server exposes three capability types:

| Capability    | Purpose               | Example                               |
|---------------|-----------------------|---------------------------------------|
| **Tools**     | Executable functions  | `query_database`, `send_message`      |
| **Resources** | Data endpoints        | Database schemas, configuration files |
| **Prompts**   | Template instructions | Query patterns, message formats       |

## Context Economics

Every enabled MCP server costs tokens:

**Be selective**: If a MCP server has 15 tools and you only need one or two, you're wasting tokens.

**Project-level over global**: A web project needs different servers than a data pipeline. Global configuration bleeds irrelevant tools into every context.

**Progressive discovery**: Load tool definitions on-demand rather than upfront.

## Decision Framework

### Use MCP When

- **Persistent authentication required**: OAuth flows, API keys that shouldn't be in shell history
- **Complex pagination/state**: Multi-step API interactions where the server tracks state
- **No CLI equivalent exists**: Some services lack good command-line tools
- **Frequent repeated use**: The token cost amortizes over many invocations

### Avoid MCP When

- **CLI tool exists**: `gh` for GitHub, `aws` for AWS, `gcloud` for GCP
- **One-off API calls**: `curl` with a bearer token works fine
- **File operations**: Built-in Read/Write/Edit tools are more efficient
- **"Just in case"**: Don't enable servers speculatively

### MCP vs CLI Comparison

| Service    | MCP Server                              | CLI Alternative  | Recommendation       |
|------------|-----------------------------------------|------------------|----------------------|
| GitHub     | `@modelcontextprotocol/server-github`   | `gh` CLI         | **Use CLI**          |
| AWS        | Community servers                       | `aws` CLI        | **Use CLI**          |
| Slack      | `@modelcontextprotocol/server-slack`    | `curl` + webhook | **MCP if heavy use** |
| PostgreSQL | `@modelcontextprotocol/server-postgres` | `psql`           | **Either**           |
| JIRA       | Community servers                       | `curl`           | **MCP**              |
| Linear     | Community servers                       | `curl`           | **MCP**              |

See also: [MCP Decision Tree](../tools/index.md#mcp-decision-tree)

## Effective Patterns

> "If you want the agent to execute a step many times, give it a tool that does it many times."

Don't chain 100 MCP tool calls. Write a script that loops.

> "If the tool simply dumps 10k rows of data into context, it's going to hurt."

Filter at the source. Return 5 relevant rows, not 10,000.

Keep frequently-used tool combinations as [skills](../skills/index.md).

## Topics

- [Security](security.md) - Threat model, attack vectors, mitigations

## External Resources

- [MCP Specification](https://modelcontextprotocol.io/docs/concepts/architecture)
- [MCP Getting Started](https://modelcontextprotocol.io/docs/getting-started/intro)
- [Awesome MCP Servers](https://github.com/punkpeye/awesome-mcp-servers)

Runtime-specific:

- [Claude Code MCP](https://docs.anthropic.com/en/docs/claude-code/mcp)
- [Opencode MCP](https://opencode.ai/docs/mcp/)
- [Cursor MCP](https://docs.cursor.com/context/model-context-protocol)
