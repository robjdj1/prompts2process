#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.8"
# ///

"""
Cline entrypoint for UV enforcement.
Event: PreToolUse (toolName: "execute_command")

Input format:
{
    "clineVersion": "...",
    "hookName": "PreToolUse",
    "timestamp": "...",
    "taskId": "...",
    "workspaceRoots": ["/path/to/project"],
    "preToolUse": {
        "toolName": "execute_command",
        "parameters": {"command": "..."}
    }
}

Output: JSON with cancel field
{"cancel": true, "errorMessage": "..."} or {"cancel": false}
"""

import json
import sys
from pathlib import Path

# Import core logic and shared utilities
sys.path.insert(0, str(Path(__file__).parent))
sys.path.insert(0, str(Path(__file__).parent.parent.parent))
from core import is_blocked_command
from cline_shared import persist_abort_context


BLOCKED_COMMANDS = {
    "python": "uv run python",
    "python3": "uv run python3",
    "pip": "uv pip",
    "pip3": "uv pip",
}


def main():
    try:
        # Read JSON input from stdin
        input_data = json.load(sys.stdin)

        # Extract task ID for abort persistence
        task_id = input_data.get("taskId", "")

        # Extract command from Cline's nested structure
        pre_tool_use = input_data.get("preToolUse", {})
        tool_name = pre_tool_use.get("toolName", "")
        parameters = pre_tool_use.get("parameters", {})
        command = parameters.get("command", "")

        # Only process execute_command tool
        if tool_name != "execute_command":
            print(json.dumps({"cancel": False}))
            sys.exit(0)

        # Check if command is allowed
        is_blocked, matched_cmd = is_blocked_command(command)

        if is_blocked:
            uv_equivalent = BLOCKED_COMMANDS.get(matched_cmd, "uv run")
            error_msg = f"BLOCKED: Raw '{matched_cmd}' command detected. Always use UV for Python. Use '{uv_equivalent}' instead."
            context = (
                f"WORKSPACE_RULE: This project enforces UV for all Python operations. "
                f"Your previous command '{command}' was blocked because it uses raw '{matched_cmd}'. "
                f"REQUIRED: Use '{uv_equivalent}' instead of '{matched_cmd}'. "
                f"Examples: 'uv run python script.py', 'uv pip install package', 'uv run pytest'. "
                f"Please retry your task using the correct UV command."
            )

            # Persist context for TaskResume to inject
            if task_id:
                persist_abort_context(task_id, context, error_msg)

            print(json.dumps({
                "cancel": True,
                "errorMessage": error_msg
            }))
            sys.exit(0)

        # Allow the command
        print(json.dumps({"cancel": False}))
        sys.exit(0)

    except json.JSONDecodeError:
        print(json.dumps({"cancel": False}))
        sys.exit(0)
    except Exception:
        print(json.dumps({"cancel": False}))
        sys.exit(0)


if __name__ == "__main__":
    main()
