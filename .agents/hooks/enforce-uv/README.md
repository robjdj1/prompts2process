# OpenCode UV Enforcement Plugin

This plugin enforces the use of UV for all Python operations in OpenCode, blocking raw `python` and `pip` commands and requiring users to use `uv run python` and `uv pip` instead.

## Location

`@agent-reference/hooks/workflow/enforce-uv/opencode.py`

## Usage

This plugin automatically integrates with OpenCode's event system. It listens for the `tool.execute.before` event and blocks bash commands that use raw Python commands.

## Behavior

### Blocked Commands

- `python script.py` → Use `uv run python script.py`
- `python3 script.py` → Use `uv run python3 script.py`
- `pip install package` → Use `uv pip install package`
- `pip3 install package` → Use `uv pip install package`

### Allowed Commands

- `uv run python script.py` ✓
- `uv pip install package` ✓
- `uv run pytest` ✓
- `uv sync` ✓
- `uv add package` ✓

## Integration

To use this plugin with OpenCode, add it to your configuration:

### Option 1: Project Configuration

Create or update `opencode.json` in your project root:

```jsonc
{
  "plugins": [
    {
      "name": "enforce-uv",
      "path": "@agent-reference/hooks/workflow/enforce-uv/opencode.py"
    }
  ]
}
```

### Option 2: Global Configuration

Add to `~/.config/opencode/opencode.json`:

```jsonc
{
  "plugins": [
    {
      "name": "enforce-uv",
      "path": "@agent-reference/hooks/workflow/enforce-uv/opencode.py"
    }
  ]
}
```

## Testing

The plugin has been tested with:

1. ✓ Blocks raw `python` commands
2. ✓ Blocks raw `pip` commands  
3. ✓ Allows `uv run python` commands
4. ✓ Allows `uv pip` commands
5. ✓ Passes through non-bash tools

## Implementation Details

- **Language**: Python 3.8+
- **Core Logic**: Reuses existing `core.py` for consistency
- **Input**: JSON via stdin
- **Output**: JSON response
- **Exit Codes**: Standard (0 for success, non-zero for errors)

## Compatibility

This plugin maintains exact compatibility with the existing Claude Code and Cline hooks by reusing the same `core.py` logic. This ensures consistent enforcement across all agent runtimes.

## See Also

- [Claude Code Hook](claude.py) - Equivalent hook for Claude Code
- [Cline Hook](cline.py) - Equivalent hook for Cline
- [Core Logic](core.py) - Shared validation logic
