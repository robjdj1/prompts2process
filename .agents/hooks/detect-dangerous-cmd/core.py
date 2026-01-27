"""
Core validation logic for dangerous command detection.
Shared across all runtime entrypoints (Claude Code, Cursor, Cline).
"""

import json
import re
from pathlib import Path


def is_dangerous_rm_command(command: str) -> bool:
    """
    Comprehensive detection of dangerous rm commands.
    Matches various forms of rm -rf and similar destructive patterns.

    Flags must be standalone arguments (preceded by whitespace) to avoid
    false positives on filenames like 'detect-dangerous-cmd.py'.
    """
    # Normalize command by removing extra spaces and converting to lowercase
    normalized = " ".join(command.lower().split())

    # Pattern 1: Standard rm -rf variations
    # Flags must be standalone args: preceded by space, flag chars, then space or end
    patterns = [
        r"\brm\s+-[a-z]*rf[a-z]*(\s|$)",  # rm -rf, rm -irf, etc.
        r"\brm\s+-[a-z]*fr[a-z]*(\s|$)",  # rm -fr, rm -ifr, etc.
        r"\brm\s+--recursive\s+.*--force",  # rm --recursive ... --force
        r"\brm\s+--force\s+.*--recursive",  # rm --force ... --recursive
        r"\brm\s+-[a-z]*r[a-z]*\s+.*\s-[a-z]*f",  # rm -r ... -f (separate flags)
        r"\brm\s+-[a-z]*f[a-z]*\s+.*\s-[a-z]*r",  # rm -f ... -r (separate flags)
    ]

    # Check for dangerous patterns
    for pattern in patterns:
        if re.search(pattern, normalized):
            return True

    # Pattern 2: Check for rm with recursive flag targeting dangerous paths
    # The -r flag must be a standalone argument (space before dash)
    dangerous_paths = [
        r"(^|\s)/(\s|$)",  # Root directory as standalone arg
        r"(^|\s)/\*",  # Root with wildcard
        r"(^|\s)~(\s|$|/)",  # Home directory
        r"\$home",  # Home environment variable (already lowercase)
        r"(^|\s)\.\.(/|\s|$)",  # Parent directory references
        r"(^|\s)\*(\s|$)",  # Standalone wildcard
        r"(^|\s)\.(\s|$)",  # Current directory as standalone arg
    ]

    # Check if rm has a standalone recursive flag: rm -r or rm -[opts]r[opts]
    # Must be preceded by space (after rm) and be a flag (start with -)
    has_recursive = re.search(r"\brm\s+-[a-z]*r[a-z]*(\s|$)", normalized)

    if has_recursive:
        for path in dangerous_paths:
            if re.search(path, normalized):
                return True

    return False


def is_env_file_access(tool_name: str, tool_input: dict) -> bool:
    """
    Check if any tool is trying to access .env files containing sensitive data.
    """
    if tool_name in ["Read", "Edit", "MultiEdit", "Write", "Bash"]:
        # Check file paths for file-based tools
        if tool_name in ["Read", "Edit", "MultiEdit", "Write"]:
            file_path = tool_input.get("file_path", "")
            if ".env" in file_path and not file_path.endswith(".env.sample"):
                return True

        # Check bash commands for .env file access
        elif tool_name == "Bash":
            command = tool_input.get("command", "")
            # Pattern to detect .env file access (but allow .env.sample)
            env_patterns = [
                r"\b\.env\b(?!\.sample)",  # .env but not .env.sample
                r"cat\s+.*\.env\b(?!\.sample)",  # cat .env
                r"echo\s+.*>\s*\.env\b(?!\.sample)",  # echo > .env
                r"touch\s+.*\.env\b(?!\.sample)",  # touch .env
                r"cp\s+.*\.env\b(?!\.sample)",  # cp .env
                r"mv\s+.*\.env\b(?!\.sample)",  # mv .env
            ]

            for pattern in env_patterns:
                if re.search(pattern, command):
                    return True

    return False


def log_tool_usage(data: dict, log_dir: Path) -> None:
    """
    Log tool usage to a JSON file for audit purposes.
    """
    log_dir.mkdir(parents=True, exist_ok=True)
    log_path = log_dir / "pre_tool_use.json"

    # Read existing log data or initialize empty list
    if log_path.exists():
        with open(log_path, "r") as f:
            try:
                log_data = json.load(f)
            except (json.JSONDecodeError, ValueError):
                log_data = []
    else:
        log_data = []

    # Append new data
    log_data.append(data)

    # Write back to file with formatting
    with open(log_path, "w") as f:
        json.dump(log_data, f, indent=2)
