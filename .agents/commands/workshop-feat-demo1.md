---
title: "Workshop Feature Demo - 1"
description: "Demonstrate basic feature specification flow"
type: "command"
tags: ["workflow", "alignment", "verification", "planning", "quality"]
category: "development"
subcategory: "workflow"
version: "1.0"
last_updated: "2026-01-27"
status: "draft"
allowed-tools: Read, Glob, Grep, AskUserQuestion
requires_args: false
argument_hint: ""
usage_examples:
  - "/workshop-feat-demo1.md
---

Load your /test-driving-with-ai skill and begin planning a new feature for the sandbox application 'raccoon rocket lab'. Utilize the spec-writer subagent to define a feature specification for the user requested feature. If the user does not provide a feature argument then demo the default argument of : 

<Example>
Add capability to change color of the rocket fins and body. The color should not alter or contribute to the score calculation. The inputs should match the existing style of the application.
<Example>

## Workflow
1. Ensure the web app is up and accessible by running the `make web-background` command in the makefile and confirm the webapp is up and accessible. Create a worktree with the /using-git-worktrees skill. 
2. Use 1-3 explore agents to familiarize yourself with the relevant parts of the code and codebase.
3. Use a spec-writer subagent and instruct it to create the requirements, spec, and user questions for the feature. Instruct it to use playwright to use the actual application and to not look at any implementation file. It should describe the spec from a pure non-technical / product perspective with no implementation details whatsoever. 
4. Review and ask the user any questions about the plan and update the feature file with clarifications. 
5. Utilize the @slop-test-reviewer to help plan out how to properly plan your tests to avoid testing implementation and properly test behavior utilizing spec-red-green-refactor flow. Utilize the @code-simplifier to identify any issues with your implementation plan. 
6. Present the plan to the user. Be detailed in your planning to ensure sufficient context is available for the next agent after the context window is reset. 
7. Once you begin implementing immediately reload /test-driving-with-ai and load the TDD subskill. Begin implementation utilizing the RED->GREEN workflow writing the behavioral test and then the feature to make it pass and iterate until the feature is complete.
8. Run a review with the @slop-test-reviewer and @code-simplifier. Order them to be brutal and impartial in the review looking for the slop patterns they are specialized in. 