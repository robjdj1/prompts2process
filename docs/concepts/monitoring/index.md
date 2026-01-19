# Monitoring

Observability for AI agents extends traditional application monitoring to capture AI-specific telemetry: prompts, responses, token counts, tool executions, and multi-step reasoning workflows.

## Why Monitoring Matters for Agents

Traditional application monitoring answers "is it working?" and "is it fast?" AI agent monitoring must also answer "is it thinking correctly?" and "why did it do that?"

### The Debugging Challenge

When an agent produces incorrect output, the cause could be:

- A poorly constructed prompt
- Retrieved context that confused the model
- A tool that returned unexpected data
- Accumulated errors across a multi-step reasoning chain

Without observability, debugging becomes guesswork. With traces, you can inspect exactly what the agent saw, what it decided, and why.

### Cost Visibility

LLM APIs charge per token. A single agent session might make dozens of model calls, each with different context sizes. Observability surfaces:

- Which operations consume the most tokens
- Where context windows are being filled unnecessarily
- Cost attribution per task or user

### Latency Analysis

Agent latency isn't just network round-trips. It includes:

- **Time-to-first-token**: Model inference startup time
- **Generation time**: Proportional to output length
- **Tool execution**: External API calls, file operations
- **Orchestration overhead**: Framework processing between steps

Traces decompose end-to-end latency into actionable components.

## The Observability Stack

LLM observability builds on distributed tracing concepts but extends them for AI workloads:

```
┌─────────────────────────────────────┐
│         Agent Application           │
└───────────────┬─────────────────────┘
                │
        ┌───────┴───────┐
        │ OpenTelemetry │  ← Instrumentation standard
        └───────┬───────┘
                │
        ┌───────┴───────┐
        │  OpenInference │  ← AI/ML semantic layer
        └───────┬───────┘
                │
        ┌───────┴───────┐
        │ Arize Phoenix │  ← Visualization platform
        └───────────────┘
```

| Layer | Role |
|-------|------|
| **OpenTelemetry** | Vendor-neutral standard for creating and exporting traces |
| **OpenInference** | Semantic conventions that define what AI-specific attributes to capture |
| **Arize Phoenix** | Platform that understands these conventions and provides AI-focused analysis |

This layering means you're not locked into any single vendor - the same instrumentation works with multiple backends.

## Span Types

OpenInference defines span kinds that map to AI operations:

| Span Kind | Represents |
|-----------|------------|
| `AGENT` | A reasoning loop that orchestrates other operations |
| `LLM` | A single model inference call |
| `TOOL` | Execution of an external function |
| `RETRIEVER` | Document or data lookup |
| `EMBEDDING` | Vector generation |
| `CHAIN` | A pipeline or workflow container |

These aren't arbitrary categories - they reflect the fundamental operations in agentic systems and enable tooling to provide meaningful analysis.

### Trace Structure

A trace through an agent session forms a hierarchy:

```
AGENT (session)
├── LLM (planning)
├── TOOL (file read)
├── LLM (analysis)
├── TOOL (code edit)
└── LLM (summary)
```

Each span captures its inputs, outputs, timing, and relevant metadata. The hierarchy shows causal relationships - which LLM call triggered which tool execution.

## Topics

- [OpenTelemetry](opentelemetry.md) - The instrumentation standard underlying LLM observability
- [GenAI Conventions](genai-conventions.md) - Semantic conventions for AI operations
- [Arize Phoenix](arize-phoenix.md) - Open-source observability platform for LLM traces

## External Resources

- [OpenTelemetry Documentation](https://opentelemetry.io/docs/)
- [OpenInference Specification](https://github.com/Arize-ai/openinference)
- [Arize Phoenix Documentation](https://docs.arize.com/phoenix)
