"""
Core logic for UV enforcement hook.
Shared between Claude Code, Cline, and Cursor runtimes.
"""

import re


BLOCKED_COMMANDS = {
    "python": "uv run python",
    "python3": "uv run python3",
    "pip": "uv pip",
    "pip3": "uv pip",
}

RAW_COMMAND_PATTERNS = [
    r"^\s*(python3?|pip3?)\s",
    r"^\s*(python3?|pip3?)\s*$",
    r"[;&|]\s*(python3?|pip3?)\s",
    r"\$\(\s*(python3?|pip3?)\s",
    r"`\s*(python3?|pip3?)\s",
]

ALLOWED_PATTERNS = [
    r"^\s*uv\s+(run|pip|sync|lock|venv|init|add|remove)",
    r"[;&|]\s*uv\s+(run|pip|sync|lock|venv|init|add|remove)",
]


def is_allowed_command(command: str) -> bool:
    """Check if command uses UV properly."""
    return any(
        re.search(pattern, command, re.IGNORECASE) for pattern in ALLOWED_PATTERNS
    )


def is_blocked_command(command: str) -> tuple:
    """Check if command uses raw python/pip without UV.

    Returns:
        (is_blocked, matched_command) tuple
    """
    if is_allowed_command(command):
        return False, None

    for pattern in RAW_COMMAND_PATTERNS:
        match = re.search(pattern, command, re.IGNORECASE)
        if match:
            matched_text = match.group(0)
            for cmd in BLOCKED_COMMANDS:
                if cmd in matched_text.lower():
                    return True, cmd

    return False, None
