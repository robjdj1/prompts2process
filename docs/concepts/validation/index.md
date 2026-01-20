# Validation Tools

Agents validate after every file edit. A 40-second lint run blocks the agent's reasoning loop for 40 seconds. Multiply that by dozens of edits per task, and slow tooling becomes the dominant cost.

## Speed Comparison

| Category        | Traditional   | Fast        | Speedup |
|-----------------|---------------|-------------|---------|
| Lint JS/TS      | ESLint        | Biome       | ~40x    |
| Lint Python     | Flake8/Pylint | Ruff        | 10-100x |
| Types Python    | mypy          | ty          | 10-60x  |
| Types TS        | tsc           | Native port | ~10x    |
| Packages Python | pip           | uv          | 10-100x |
| Dead code JS/TS | manual        | Knip        | N/A     |
| Web automation  | Selenium      | Playwright MCP | N/A   |

The speedup compounds. An agent that runs lint, type-check, and tests after each edit might hit validation 50 times in a session. A tool that saves 30 seconds per run saves 25 minutes total.

## Hooks for Automatic Validation

[PostToolUse hooks](../hooks/index.md) can trigger validation after file changes. The pattern works when tools finish in under a second. With slow tools, every edit stalls the agent while it waits for feedback.

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": { "tool_name": "edit" },
        "command": "ruff check --fix $FILE_PATH"
      }
    ]
  }
}
```

This hook runs Ruff after every file edit. Ruff checks a typical Python file in 10-50ms, so the agent barely notices. The same pattern with Pylint would add 2-5 seconds of delay per edit.

## Skills with Validation Steps

[Skills](../skills/index.md) often include validation as part of their workflow: "After generating the component, run lint and type-check." These steps work when tools are fast. When they're slow, the skill becomes a series of waiting periods with occasional progress.

The `/implement` in this repository's .agents/commands follows the pattern of edit-then-verify relies on sub-second feedback. Each verification step confirms the previous edit succeeded before moving on. Slow tools break this rhythm.

## Agent-Friendly Configuration

Agents parse tool output to decide what to do next. Machine-readable formats eliminate ambiguity.

```bash
# JSON output for programmatic parsing
biome lint --reporter=json src/

# GitHub Actions format (one issue per line)
ruff check --output-format=github .

# CI mode skips interactive prompts
uv pip install --no-interaction -r requirements.txt
```

Key flags for agent workflows:

- `--reporter=json` or `--output-format=json` for structured output
- `--no-interaction` or `--non-interactive` to skip prompts
- `--fix` to auto-correct where possible
- Exit codes: 0 for success, non-zero for failures

## Tool Ecosystems

### Python

The [Astral toolchain](python/astral.md) (uv, Ruff, ty) replaces pip, Flake8/Pylint, and mypy with Rust implementations. All three tools share configuration in `pyproject.toml` and use consistent command patterns. See [Python validation](python/index.md) for an overview.

### JavaScript/TypeScript

[Biome](javascript/biome.md) handles linting and formatting at roughly 40x ESLint speed, replacing both ESLint and Prettier with a single tool. [Knip](javascript/knip.md) finds unused files, dependencies, and exports. [tsc](javascript/tsc.md) handles type checking. See [JavaScript validation](javascript/index.md) for an overview.

### Web

[Playwright](web/playwright.md) provides browser automation through accessibility snapshots. [Chrome DevTools](web/devtools.md) gives access to performance profiling, network inspection, and debugging. See [Web validation](web/index.md) for an overview.

## Why Agents Care More Than Humans

A human developer runs the linter once before committing. They skim errors visually and fix them from memory. The 40-second wait is annoying but tolerable.

A proper agent environment should run validation after every edit to confirm the change worked. It reads the full output to understand what to fix. That 40-second wait happens dozens of times per task. The agent cannot skim or work from memory.

Without fast feedback loops, agents produce code that doesn't work. Strong verification guides agents toward correct results, but only when it's fast enough to run constantly.

## Related Topics

- [Hooks](../hooks/index.md) - PostToolUse triggers validation after edits
- [Skills](../skills/index.md) - Validation steps in workflow definitions
- [Agent Rules](../rules/index.md) - Where to document command invocations
