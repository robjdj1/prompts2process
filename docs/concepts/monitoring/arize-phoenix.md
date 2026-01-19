# Arize Phoenix

Arize Phoenix is an open-source observability platform designed specifically for LLM applications. Unlike general-purpose tracing tools, Phoenix understands AI workloads and provides analysis features tailored to them.

## What Phoenix Provides

### Trace Visualization

Phoenix renders traces as waterfall diagrams showing the hierarchy of operations. For an agent session, you see the parent agent span containing child LLM calls and tool executions, with timing for each.

The visualization surfaces:

- Which operations took the longest
- How many LLM calls occurred
- What tools were invoked and in what order
- Where errors occurred in the chain

### AI-Aware Search

Because Phoenix understands OpenInference conventions, you can query traces by AI-specific criteria:

- Find all traces using a particular model
- Filter by token count thresholds
- Search for specific tool invocations
- Identify high-latency LLM calls

General tracing tools would require knowing the exact attribute names and building queries manually.

### Evaluation Integration

Phoenix connects tracing with evaluation. You can:

- Run LLM-as-judge evaluations on traced conversations
- Score traces for hallucination, relevance, or custom criteria
- Compare evaluation results across prompt variations

This closes the loop between observability and quality assessment.

## Architecture Position

Phoenix sits at the end of the observability pipeline:

```
Agent → OTel SDK → OTLP Export → Phoenix
```

It receives spans via standard OTLP protocol, stores them, and provides a web interface for exploration. This means:

- Any OTel-instrumented application can send to Phoenix
- Phoenix doesn't require proprietary instrumentation
- You can run Phoenix alongside other backends

## Local-First Design

Phoenix runs as a single container with embedded storage. This enables:

- **Development workflow**: Spin up Phoenix locally, see traces immediately
- **Privacy**: Traces never leave your infrastructure
- **Simplicity**: No external dependencies for getting started

For production, Phoenix supports PostgreSQL for durable storage and horizontal scaling, but the local SQLite mode removes friction from development.

## TypeScript SDK

Phoenix provides TypeScript packages that simplify instrumentation:

| Package | Role |
|---------|------|
| `@arizeai/phoenix-otel` | Configures OTel with Phoenix-appropriate defaults |
| `@arizeai/openinference-core` | Helpers for creating AI-specific spans |
| `@arizeai/phoenix-client` | REST API client for programmatic access |

These packages aren't required - any OTel SDK works - but they reduce boilerplate for common patterns.

## Relationship to OpenTelemetry

Phoenix is an OTel-native backend, not a replacement for OTel:

- **OTel** defines how to instrument and export
- **OpenInference** defines what AI attributes to capture
- **Phoenix** consumes these traces and provides AI-focused analysis

This separation means Phoenix improvements don't require instrumentation changes, and instrumentation improvements benefit all backends including Phoenix.

## When to Use Phoenix

Phoenix fits when you need:

- Self-hosted LLM observability
- Local development tracing with zero setup friction
- AI-specific analysis beyond generic APM tools
- A foundation for evaluation workflows

For teams already invested in Datadog or similar platforms, Phoenix can run alongside - send the same traces to both and use each for its strengths.

## External Resources

- [Arize Phoenix Documentation](https://docs.arize.com/phoenix)
- [Phoenix GitHub Repository](https://github.com/Arize-ai/phoenix)
- [Phoenix TypeScript SDK](https://www.npmjs.com/package/@arizeai/phoenix-otel)
