# Prompts to Process - Workshop Repository 
This is a repository utilized in the "Prompts to Process" workshop. It contains useful configurations, documentation, and examples for agentic software engineering. 

## Project Structure
- .agents/: Common agent configurations and skills.
- docs /: Documentation for the workshop. Hosted as a gitlab pages site at https://cfi-pub.gitlab.io/prompts2process/   
- docker/: Container configurations for running agents in isolated environments and setting up useful tooling.
- .worktrees/: Git worktrees for managing multiple branches/environments in parallel.
- sites/: Source files for the documentation site.
- Makefile: Build and deployment commands 
- .gitlab-ci.yml: CI/CD pipeline configuration for automated builds and deployments.

## Guidelines
- Do not utilize emojis in code, code comments or documentation.
- Utilize ./.worktrees for worktrees in the current repository. This directory should already exist and is in the .gitignore. 
- Utilize your explore subagent when you are asked to implement or plan work. This is required to gain sufficient context. 

## Current State 
- We are currently actively developing the content and tools in this repository. Some parts may be incomplete or in flux.  