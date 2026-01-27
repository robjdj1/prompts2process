#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.8"
# ///

"""
Claude Code entrypoint for UV enforcement.
Event: PreToolUse (Bash)

Input format:
{
    "tool_name": "Bash",
    "tool_input": {"command": "..."},
    "cwd": "/path/to/project"
}

Output: stderr message + exit code 2 to block
"""

import json
import sys
from pathlib import Path

# Import core logic (relative import workaround for uv run)
sys.path.insert(0, str(Path(__file__).parent))
from core import is_blocked_command, BLOCKED_COMMANDS


def main():
    try:
        input_data = json.load(sys.stdin)

        tool_name = input_data.get("tool_name", "")
        tool_input = input_data.get("tool_input", {})

        if tool_name != "Bash":
            sys.exit(0)

        command = tool_input.get("command", "")
        if not command:
            sys.exit(0)

        is_blocked, matched_cmd = is_blocked_command(command)

        if is_blocked:
            uv_equivalent = BLOCKED_COMMANDS.get(matched_cmd, "uv run")
            print(
                f"BLOCKED: Raw '{matched_cmd}' command detected. Always use UV for Python.",
                file=sys.stderr,
            )
            print(f"Use '{uv_equivalent}' instead.", file=sys.stderr)
            sys.exit(2)

        sys.exit(0)

    except json.JSONDecodeError:
        sys.exit(0)
    except Exception:
        sys.exit(0)


if __name__ == "__main__":
    main()
