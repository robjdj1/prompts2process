# Prompts to Process - Workshop Repository 
This is a repository utilized in the "Prompts to Process" workshop. It contains useful configurations, documentation, and examples for agentic software engineering. 

## Project Structure
- .agents/: Common agent configurations and skills.
- docs /: Documentation for the workshop. Hosted as a gitlab pages site at https://cfi-pub.gitlab.io/prompts2process/   
- docker/: Container configurations for running agents in isolated environments and setting up useful tooling.
- .worktrees/: Git worktrees for managing multiple branches/environments in parallel.
- sites/: Source files for the documentation site.
- sandbox/ : A sandbox app for demonstrating agentic software engineering concepts. 
- Makefile: Build and deployment commands 
- .gitlab-ci.yml: CI/CD pipeline configuration for automated builds and deployments.

## Workflow 
1. Utilize your explore subagent when you are asked to implement or plan work. This is required to gain sufficient context. 
2. Utilize your spec-writer subagent to create detailed specifications for the work you are about to perform. This is required to ensure clarity of purpose and scope before beginning work.

From here you will need to assess incrementally when to utilize your other subagents:
- !!! IMPORTANT : Utilize your isolated-test-writer as your default means of writing tests. It is CRITICAL that we utilize its ability to isolate itself from implementation details to ensure high quality tests.
- Utilize your code-simplifier-reviewer subagent incrementally when you are preparing to begin work on complex areas of the code. 
- Utilize your slop-test-reviewer subagent incrementally when you are preparing to write or modify tests.


## Guidelines
- Do not utilize emojis in code, code comments or documentation.
- Utilize ./.worktrees for worktrees in the current repository. This directory should already exist and is in the .gitignore. 

## Sandbox App 
- The sandbox application contains a react 19 client and bun/hono backend built with turborepo. It is intended to demonstrate agentic software engineering concepts in a contained environment.
- The sandbox app contains relevant static analysis tooling such as Biome, Vitest, Playwright, Knip, and Stryker to demonstrate how agents can interact with and utilize such tools.
- Use `make web` to start the sandbox app in development mode and `make web-down` to stop it.

## Commands
From repo root:
- `make test` - run all sandbox tests
- `make web` / `make web-down` - start/stop sandbox app
- `make doc-serve` / `make doc-stop` - start/stop documentation server (port 35101)
- `make doc-serve-background` / `make doc-status` - run docs server in background
- `make build` - build documentation

From `sandbox/raccoon-rocket-lab/`:
- `make mutation` - run Stryker mutation testing
- `make deadcode` - run Knip dead code analysis
- `bun run test` - run Vitest unit tests
- `bun run lint` - run Biome linting

## Current State 
- We are currently actively developing the content and tools in this repository. Some parts may be incomplete or in flux.  
- We are actively developing the sandbox application. It contains basic functionality but is being ironed out. 