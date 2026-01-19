# Event Model

The event model defines when hooks execute and what information they receive. Understanding this model is essential for designing effective enforcement strategies.

## Event Timing

Events fire in a predictable sequence. This diagram shows the order guarantees:

```
┌─────────────────────────────────────────────────────────────────┐
│ SessionStart                                                    │
│   • Fires once when agent session begins                        │
│   • Environment setup, logging initialization                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ UserPromptSubmit                                                │
│   • Fires when user input is submitted                          │
│   • Before model sees the input                                 │
│   • Can modify or block the input                               │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
              ┌───────────────────────────────┐
              │      Model Processing         │
              │  (outside hook visibility)    │
              └───────────────────────────────┘
                              │
         ┌────────────────────┴────────────────────┐
         ▼                                         ▼
┌─────────────────────┐                  ┌─────────────────────┐
│ PreToolUse          │                  │ PermissionRequest   │
│   • Before tool runs│                  │   • User approval   │
│   • Can block/allow │                  │     requested       │
└─────────────────────┘                  └─────────────────────┘
         │
         ▼
┌─────────────────────┐
│ (Tool Execution)    │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│ PostToolUse         │
│   • After tool runs │
│   • Observe results │
└─────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ SessionEnd                                                      │
│   • Fires when agent session terminates                         │
│   • Cleanup, summary logging                                    │
└─────────────────────────────────────────────────────────────────┘
```

The UserPromptSubmit → [Tool Events]* → Response cycle repeats for each user interaction. A single cycle might contain zero to many tool uses.

## Session Events

Session events bracket the entire agent interaction.

### SessionStart

Fires once when the agent session begins, before any user input is processed.

**Use cases:**

- Initialize logging or telemetry
- Validate environment requirements
- Set up session-scoped resources
- Record session start time for metrics

**Available information:**

- Session ID
- Working directory
- Configuration settings

### SessionEnd

Fires when the session terminates, whether normally or due to an error.

**Use cases:**

- Flush logs and telemetry
- Cleanup temporary resources
- Compute session-level metrics (duration, token count)
- Archive session transcripts

**Available information:**

- Session ID
- Exit reason (normal, error, user abort)
- Session duration

## Input Events

Input events intercept communication between the user and the agent.

### UserPromptSubmit

Fires when the user submits input, before the model processes it.

**Use cases:**

- Inject context into every request
- Log all user inputs
- Block sensitive topics
- Modify prompts (add instructions, warnings)

**Available information:**

- Raw user input
- Session context
- Previous conversation summary (if available)

**Modification capabilities:**

- Modify the input text
- Add system context
- Block the submission entirely

### PermissionRequest

Fires when the agent requests user approval for an action (typically for tools requiring confirmation).

**Use cases:**

- Auto-approve certain safe actions
- Auto-deny certain dangerous actions
- Log permission decisions

**Available information:**

- Requested action
- Tool name
- Proposed arguments

## Tool Events

Tool events provide granular control over individual agent actions. They fire for every tool invocation.

### PreToolUse

Fires before a tool executes, providing an opportunity to inspect and control the action.

**Use cases:**

- Enforce path-based restrictions
- Block dangerous commands
- Validate arguments
- Log intended actions for audit

**Available information:**

- Tool name (bash, read, write, edit, etc.)
- Tool arguments (command, file path, content)
- Session context

**Control capabilities:**

- Allow the tool to proceed
- Block the tool with a message
- Modify arguments (in some implementations)

### PostToolUse

Fires after a tool completes, allowing observation of results.

**Use cases:**

- Log tool outputs
- Detect error patterns
- Collect metrics (file sizes, command durations)
- Alert on specific output patterns

**Available information:**

- Tool name and arguments
- Exit status
- Output (stdout, stderr, or file content)
- Execution duration

## Matchers

Hooks can filter which events they respond to using matchers. Instead of receiving every tool event, a hook can specify criteria:

```
Match: tool_name = "bash"
Match: tool_name = "write" AND path LIKE "*.py"
Match: tool_name = "bash" AND command CONTAINS "rm"
```

Matchers reduce overhead by avoiding hook invocation for irrelevant events. They also simplify hook logic by guaranteeing the event matches expected criteria.

### Common Matcher Patterns

| Pattern | Purpose |
|---------|---------|
| Tool name exact match | Handle specific tools differently |
| Path glob patterns | Restrict to certain directories or file types |
| Command substring | Catch dangerous command patterns |
| Tool category | Treat all file tools similarly |

## Event Information Summary

| Event | Timing | Can Block | Can Modify |
|-------|--------|-----------|------------|
| SessionStart | Session begins | No | Configuration only |
| SessionEnd | Session terminates | No | No |
| UserPromptSubmit | Before model sees input | Yes | Yes |
| PermissionRequest | User approval requested | Yes | Yes (auto-approve/deny) |
| PreToolUse | Before tool executes | Yes | Yes (arguments) |
| PostToolUse | After tool completes | No | No |

Pre-events (UserPromptSubmit, PreToolUse) are gates - they can stop actions. Post-events are observers - they can only watch and record.

## Cross-Platform Event Support

Different runtimes support different events:

| Event | Claude Code | Cline | Opencode |
|-------|-------------|-------|----------|
| SessionStart | ✓ | ✓ | ✓ |
| SessionEnd | ✓ | ✓ | ✓ |
| UserPromptSubmit | ✓ | ✓ | - |
| PreToolUse | ✓ | ✓ | ✓ |
| PostToolUse | ✓ | ✓ | ✓ |
| PermissionRequest | ✓ | - | - |

The core tool events (Pre/PostToolUse) are universal. Input interception varies by runtime.
