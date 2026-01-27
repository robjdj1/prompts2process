#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.8"
# ///

"""
OpenCode plugin for UV enforcement.
Event: tool.execute.before (equivalent to PreToolUse)

This plugin enforces the use of UV for all Python operations by blocking
raw 'python' and 'pip' commands, requiring users to use 'uv run python'
and 'uv pip' instead.

Input format:
{
    "tool": "bash",
    "args": {
        "command": "..."
    }
}

Output:
{
    "cancel": true/false,
    "errorMessage": "..." (optional)
}
"""

import json
import sys
from pathlib import Path


def is_blocked_command(command: str) -> tuple:
    """
    Check if command uses raw python/pip without UV.
    Uses the existing core.py logic via relative import.

    Returns:
        (is_blocked, matched_command) tuple
    """
    # Import core logic (relative import)
    sys.path.insert(0, str(Path(__file__).parent))
    from core import is_blocked_command as core_is_blocked

    return core_is_blocked(command)


def main():
    """
    OpenCode plugin entrypoint.
    Reads JSON input from stdin, processes it, and outputs JSON response.
    """
    try:
        # Read JSON input from stdin
        input_data = json.load(sys.stdin)

        # Extract tool information
        tool_name = input_data.get("tool", "")
        tool_args = input_data.get("args", {})

        # Only process bash commands
        if tool_name != "bash":
            print(json.dumps({"cancel": False}))
            sys.exit(0)

        command = tool_args.get("command", "")
        if not command:
            print(json.dumps({"cancel": False}))
            sys.exit(0)

        # Check if command is blocked
        is_blocked, matched_cmd = is_blocked_command(command)

        if is_blocked:
            # Define UV equivalents
            BLOCKED_COMMANDS = {
                "python": "uv run python",
                "python3": "uv run python3",
                "pip": "uv pip",
                "pip3": "uv pip",
            }

            uv_equivalent = BLOCKED_COMMANDS.get(matched_cmd, "uv run")
            error_msg = (
                f"BLOCKED: Raw '{matched_cmd}' command detected. "
                f"Always use UV for Python. Use '{uv_equivalent}' instead."
            )

            print(json.dumps({"cancel": True, "errorMessage": error_msg}))
            sys.exit(0)

        # Allow the command
        print(json.dumps({"cancel": False}))
        sys.exit(0)

    except json.JSONDecodeError:
        # Gracefully handle JSON decode errors
        print(json.dumps({"cancel": False}))
        sys.exit(0)
    except Exception as e:
        # Handle any other errors gracefully
        print(json.dumps({"cancel": False, "error": f"Plugin error: {str(e)}"}), file=sys.stderr)
        sys.exit(0)


if __name__ == "__main__":
    main()
