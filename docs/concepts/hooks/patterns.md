# Patterns

This page covers common patterns for implementing hooks effectively. These patterns apply across runtimes, though syntax varies.

## Gates vs Observers

The fundamental distinction in hook design is whether a hook can block actions (gate) or only watch them (observer).

### Gates

Gates intercept before an action occurs and can prevent it. They answer: "Should this action proceed?"

```
User Request → Gate Hook → Allowed? → [Tool Execution]
                              ↓ No
                          [Blocked]
```

**Characteristics:**

- Execute on pre-events (PreToolUse, UserPromptSubmit)
- Must respond quickly (blocking the agent)
- Return allow/block decision
- Can provide feedback to the model explaining the block

**Example uses:**

- Block writes to protected paths
- Prevent destructive commands
- Enforce code style requirements before file writes
- Reject inputs containing sensitive patterns

### Observers

Observers execute after actions complete. They answer: "What happened?"

```
User Request → [Tool Execution] → Observer Hook → [Logging/Metrics]
```

**Characteristics:**

- Execute on post-events (PostToolUse, SessionEnd)
- Cannot change what happened
- Can be async (fire and forget)
- Used for logging, metrics, alerting

**Example uses:**

- Log all file modifications
- Record command execution times
- Alert on error patterns
- Build audit trails

## Exit Code Semantics

Hooks communicate decisions through exit codes. The standard convention:

| Exit Code | Meaning | Effect |
|-----------|---------|--------|
| 0 | Allow | Action proceeds normally |
| 1 | Warn | Action proceeds, warning logged |
| 2+ | Block | Action prevented, message shown to model |

This convention allows graduated responses. A hook might warn about a suspicious pattern while still allowing it, or block definitively when rules are violated.

### Providing Feedback

When blocking, hooks should provide actionable feedback via stdout. This message is typically shown to the model, allowing it to adjust:

```
Exit code: 2
Stdout: "Cannot write to /etc: path is protected. Consider writing to project directory instead."
```

Good feedback helps the model self-correct rather than repeatedly hitting the same block.

## Enforcement Strategies

### Allowlist

Only permit explicitly approved actions. Everything else is blocked.

```
ALLOWED_COMMANDS = ["npm test", "npm run build", "git status"]

if command not in ALLOWED_COMMANDS:
    block("Command not in allowlist")
```

**Pros:** Maximum security, explicit approval required
**Cons:** High maintenance, may block legitimate actions

**Best for:** High-security environments, production systems

### Blocklist

Permit everything except explicitly denied actions.

```
BLOCKED_PATTERNS = ["rm -rf", "sudo", "> /dev/"]

if any(pattern in command for pattern in BLOCKED_PATTERNS):
    block("Command matches blocked pattern")
```

**Pros:** Permissive by default, lower maintenance
**Cons:** Must anticipate all dangerous patterns

**Best for:** Development environments, exploratory work

### Context-Aware

Decisions based on context, not just the action itself.

```
if tool == "write" and path.endswith(".py"):
    if not has_tests(path):
        warn("Writing Python file without corresponding tests")
```

**Pros:** Nuanced enforcement, fewer false positives
**Cons:** More complex logic, potential for gaps

**Best for:** Enforcing workflows, code quality gates

## Composition

Multiple hooks can handle the same event. Understanding composition semantics is essential.

### Sequential Execution

Hooks execute in order. Each hook sees the (potentially modified) result of previous hooks.

```
Hook A → Hook B → Hook C → Tool Execution
```

If Hook A modifies input, Hook B sees the modified version.

### First-Block-Wins

For gate hooks, the first hook to block stops execution. Subsequent hooks don't run.

```
Hook A: Allow
Hook B: Block ← Execution stops here
Hook C: (never runs)
```

This means hook ordering matters. Security-critical hooks should run first.

### All-Must-Pass

Some systems require all hooks to allow for action to proceed:

```
Hook A: Allow
Hook B: Allow
Hook C: Allow
─────────────
Result: Allow (all passed)
```

### Combining Gates and Observers

A common pattern combines gate hooks (for enforcement) with observer hooks (for logging):

```
Security Gate → Audit Observer → Tool Execution → Result Observer
```

The gate blocks violations. The observers log everything for audit, regardless of gate decisions.

## Stateless Design

Hooks should be stateless - each invocation is independent with no memory of previous calls.

**Why stateless:**

- Hooks may run in separate processes
- Session state belongs in the agent, not hooks
- Stateless hooks are easier to test and reason about
- Parallel execution is safe

**If you need state:**

- Use external storage (files, databases)
- Design for concurrent access
- Accept eventual consistency

**Anti-pattern:**

```python
# DON'T DO THIS
file_count = 0  # Global state

def on_file_write():
    global file_count
    file_count += 1
    if file_count > 10:
        block("Too many files")
```

**Better approach:**

```python
def on_file_write():
    count = count_files_in_session_log()  # Read from stable storage
    if count > 10:
        block("Too many files")
```

## Performance Considerations

Hooks add latency to every intercepted action. Design accordingly:

### Keep Hooks Fast

- Avoid network calls in gate hooks when possible
- Cache expensive computations
- Use matchers to avoid unnecessary invocations
- Profile hooks that run frequently

### Async When Possible

Observer hooks that don't affect execution can run asynchronously:

```
Tool Execution → Fire Observer Async → Continue
                        ↓
                   [Background logging]
```

This keeps the agent responsive while still capturing telemetry.

### Batch Operations

For high-frequency events, consider batching:

```
Events: 1, 2, 3, 4, 5
        └────┬────┘
     Batch every 100ms
              ↓
       Process batch
```

Batching trades latency for throughput in observer scenarios.

## Anti-Patterns

### Over-Blocking

Blocking too aggressively makes the agent unusable.

**Symptom:** Agent cannot complete legitimate tasks
**Fix:** Start permissive, add blocks for specific violations

### Silent Failures

Hooks that fail silently cause confusion.

**Symptom:** Actions unexpectedly blocked with no explanation
**Fix:** Always provide feedback on blocks, log errors verbosely

### Expensive Gates

Slow hooks on critical paths degrade experience.

**Symptom:** Agent feels sluggish, users disable hooks
**Fix:** Profile hooks, move expensive logic to observers, use caching

### State Assumptions

Assuming hooks remember previous invocations.

**Symptom:** Intermittent failures, race conditions
**Fix:** Design stateless, use external storage when needed

### Security by Obscurity

Relying on hooks that the model "doesn't know about" for security.

**Symptom:** Determined prompts find ways around restrictions
**Fix:** Hooks are enforcement, not secrets. Design for adversarial inputs.
