#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.8"
# ///

"""
Cline entrypoint for dangerous command detection.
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
from core import is_dangerous_rm_command
from cline_shared import persist_abort_context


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

        # Check for dangerous rm -rf commands
        if is_dangerous_rm_command(command):
            error_msg = "BLOCKED: Dangerous rm command detected and prevented"
            context = (
                f"SECURITY_RULE: Your command '{command}' was blocked because it contains a dangerous rm pattern. "
                "Dangerous patterns include: rm -rf with wildcards, rm on critical paths (/, /home, etc.), "
                "and recursive deletion of important directories. "
                "REQUIRED: Use safer alternatives - delete specific files, use trash instead of rm, "
                "or confirm the exact paths before deletion. Please retry with a safer command."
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
