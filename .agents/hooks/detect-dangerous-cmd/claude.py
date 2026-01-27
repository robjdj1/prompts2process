#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.8"
# ///

"""
Claude Code entrypoint for dangerous command detection.
Event: PreToolUse (matcher: "Bash")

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
from core import is_dangerous_rm_command, log_tool_usage


def main():
    try:
        # Read JSON input from stdin
        input_data = json.load(sys.stdin)

        tool_name = input_data.get("tool_name", "")
        tool_input = input_data.get("tool_input", {})

        # Only process Bash commands
        if tool_name != "Bash":
            sys.exit(0)

        command = tool_input.get("command", "")

        # Check for dangerous rm -rf commands
        if is_dangerous_rm_command(command):
            print(
                "BLOCKED: Dangerous rm command detected and prevented",
                file=sys.stderr,
            )
            sys.exit(2)  # Exit code 2 blocks tool call

        # Log tool usage for audit
        log_dir = Path.cwd() / "logs"
        log_tool_usage(input_data, log_dir)

        sys.exit(0)

    except json.JSONDecodeError:
        # Gracefully handle JSON decode errors
        sys.exit(0)
    except Exception:
        # Handle any other errors gracefully
        sys.exit(0)


if __name__ == "__main__":
    main()
