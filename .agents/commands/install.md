---
title: "Install Environment"
description: "Detect host state and adapt devcontainer setup workflows for local installation"
type: "command"
tags: ["setup", "install", "environment", "host"]
category: "development"
subcategory: "setup"
version: "1.0"
last_updated: "2025-01-27"
status: "stable"
allowed-tools: Read, Bash, Glob, Grep
requires_args: false
argument_hint: "[optional: agent-name]"
usage_examples:
  - "/install"
  - "/install claude-code"
---

# Install Environment

Detect host state and adapt devcontainer setup steps for local installation.

## Instructions

1. **Detect Host State**
   - Run: `uname -a` (OS/kernel)
   - Run: `echo $SHELL` (shell)
   - Check installed: node, bun, python3, uv, docker

2. **Reference Devcontainer Examples**
   - Read `.devcontainer/lib/setup.sh` for tool installation patterns
   - Read `.devcontainer/Dockerfile` for package requirements
   - If agent specified via $ARGUMENTS, read that profile's devcontainer.json

3. **Output Adapted Steps**
   - List missing prerequisites
   - Provide platform-appropriate install commands (brew/apt/dnf)
   - Reference verification checklist from docs/setup/host.md

RULES: 
- Do not include more information than is needed. This is a sensitive task with potentially high cognitive load. Your job is to streamline and reduce the cognitive load of this configuration. Do not speculate or say what you don't need to unless asked to do so by the user. 

## Target Agent
$ARGUMENTS
