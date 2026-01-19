# OpenTelemetry

OpenTelemetry (OTel) is the vendor-neutral observability standard that provides the foundation for LLM tracing. It defines how to create, propagate, and export telemetry data.

## Why OpenTelemetry

Before OpenTelemetry, every observability vendor had proprietary instrumentation. Switching backends meant rewriting instrumentation code. OTel solves this by standardizing:

- **APIs** for creating traces and spans
- **SDKs** for processing and exporting data
- **OTLP** (OpenTelemetry Protocol) for wire format
- **Semantic conventions** for consistent attribute naming

For LLM observability, this means your tracing code works with Phoenix, Datadog, Honeycomb, or any OTLP-compatible backend without changes.

## Core Concepts

### Traces and Spans

A **trace** represents a complete request journey. A **span** represents a single operation within that trace.

Spans have:

- **Name**: What operation this represents
- **Timing**: Start time and duration
- **Attributes**: Key-value metadata
- **Parent**: Link to the containing span (forming a tree)
- **Status**: Success, error, or unset

In agent contexts, a trace might represent an entire user session, with spans for each LLM call, tool execution, and decision point.

### Context Propagation

Traces work across async boundaries and service calls because OTel propagates context. When you start a span, it automatically becomes the parent of any spans created within its scope.

This is why agent frameworks that use OTel produce coherent traces without manual span linking - the context flows through the call stack.

### The TracerProvider

The TracerProvider is the central configuration point. It determines:

- How spans are processed (batching, sampling)
- Where spans are exported (which backends)
- What resource attributes identify this service

Applications typically configure one TracerProvider at startup, then obtain Tracers from it throughout the codebase.

### Exporters and Processors

**Exporters** send spans to backends. The OTLP exporter speaks the standard protocol understood by most observability platforms.

**Processors** sit between span creation and export. The BatchSpanProcessor accumulates spans and sends them in batches for efficiency. The SimpleSpanProcessor exports immediately (useful for debugging but not production).

## OpenTelemetry for AI

Standard OTel provides generic span kinds like `CLIENT`, `SERVER`, and `INTERNAL`. These don't capture AI-specific semantics - there's no built-in way to distinguish an LLM call from a database query.

This is where **OpenInference** enters. It extends OTel's semantic conventions with AI-specific span kinds (`LLM`, `AGENT`, `TOOL`) and attributes (`gen_ai.usage.input_tokens`, `llm.input_messages`).

The relationship:

- OTel provides the tracing infrastructure
- OpenInference provides the AI vocabulary
- Together they enable tooling that understands LLM workloads

## Protocol Options

OTel supports two transport protocols:

**HTTP/protobuf**: Works through standard proxies and firewalls. Slightly higher per-request overhead. The pragmatic default.

**gRPC**: Lower latency through persistent connections and streaming. Better for high-volume scenarios. May require gRPC-aware infrastructure.

Most development and moderate-scale production deployments use HTTP. gRPC becomes relevant at thousands of spans per second.

## Vendor Neutrality in Practice

The value of OTel's vendor neutrality is concrete:

- Start with self-hosted Phoenix for development
- Move to a managed platform for production without code changes
- Run multiple backends simultaneously for comparison
- Avoid lock-in as the observability market evolves

Your instrumentation investment transfers across backends because everyone speaks OTLP.

## External Resources

- [OpenTelemetry Documentation](https://opentelemetry.io/docs/)
- [OpenTelemetry Concepts](https://opentelemetry.io/docs/concepts/)
- [OpenTelemetry Python](https://opentelemetry-python.readthedocs.io/)
- [OpenTelemetry JavaScript](https://opentelemetry.io/docs/languages/js/)
