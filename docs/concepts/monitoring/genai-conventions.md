# GenAI Semantic Conventions

Semantic conventions define standard attribute names for telemetry data. Without conventions, one team might log `model_name` while another logs `llm.model` - making cross-system analysis impossible.

OpenTelemetry's GenAI semantic conventions establish a shared vocabulary for AI operations.

## Why Conventions Matter

Conventions enable:

- **Tooling**: Observability platforms can build features around known attributes
- **Interoperability**: Traces from different systems can be analyzed together
- **Documentation**: Standard names are self-documenting
- **Evolution**: New attributes can be added without breaking existing tools

When Phoenix shows token usage breakdowns or Datadog calculates LLM costs, they're relying on these standard attribute names.

## Attribute Categories

### Operation Identity

Every GenAI span should identify what it's doing:

| Attribute | Purpose |
|-----------|---------|
| `gen_ai.operation.name` | The operation type: `chat`, `text_completion`, `embeddings` |
| `gen_ai.provider.name` | The provider: `openai`, `anthropic`, `aws.bedrock` |

These enable filtering and grouping - show all Anthropic calls, compare chat vs embedding latency.

### Model Information

| Attribute | Purpose |
|-----------|---------|
| `gen_ai.request.model` | What model was requested |
| `gen_ai.response.model` | What model actually responded (may differ) |

The distinction matters because providers sometimes route requests to different model versions than requested.

### Token Usage

| Attribute | Purpose |
|-----------|---------|
| `gen_ai.usage.input_tokens` | Tokens in the prompt |
| `gen_ai.usage.output_tokens` | Tokens in the response |

Token counts are the foundation of cost analysis. Without them, you can't answer "why is this expensive?"

### Request Parameters

Model configuration affects output quality and cost:

| Attribute | Purpose |
|-----------|---------|
| `gen_ai.request.temperature` | Randomness setting |
| `gen_ai.request.max_tokens` | Output limit |
| `gen_ai.request.top_p` | Nucleus sampling parameter |

Capturing these enables correlating parameters with output quality or debugging reproducibility issues.

## OpenInference Extensions

OpenInference adds AI-specific span kinds and attributes beyond the core GenAI conventions:

### Span Kind Attribute

```
openinference.span.kind: "AGENT" | "LLM" | "TOOL" | "RETRIEVER" | ...
```

This single attribute lets tooling categorize spans by AI operation type rather than generic client/server distinctions.

### Input/Output Capture

| Attribute | Purpose |
|-----------|---------|
| `input.value` | What went into the operation |
| `output.value` | What came out |
| `llm.input_messages` | Structured chat messages |
| `llm.output_messages` | Model responses |

These enable inspection of actual content, though they raise PII considerations in production.

### Tool Attributes

| Attribute | Purpose |
|-----------|---------|
| `gen_ai.tool.name` | Which tool was called |
| `gen_ai.tool.call.arguments` | Input to the tool |
| `gen_ai.tool.call.result` | Output from the tool |

Tool tracing is essential for debugging agent behavior - you need to see what tools returned to understand why the agent made subsequent decisions.

### Agent Attributes

| Attribute | Purpose |
|-----------|---------|
| `gen_ai.agent.name` | Agent identifier |
| `gen_ai.agent.id` | Unique instance ID |
| `gen_ai.conversation.id` | Multi-turn session identifier |

These support analysis across agent types and conversation tracking.

## Content Handling Trade-offs

Capturing prompts and responses enables powerful debugging but creates challenges:

**Benefits of capture:**

- Reproduce issues exactly
- Build evaluation datasets from production
- Analyze prompt patterns

**Concerns:**

- PII exposure in traces
- Storage costs for large contexts
- Compliance requirements

Common approaches:

- Capture in development, omit in production
- Hash or redact sensitive content
- Sample content capture rather than capturing everything

The conventions define where content goes; policy determines whether to populate those attributes.

## Cardinality Considerations

Some attributes have bounded values (provider names, operation types). Others are unbounded (response IDs, conversation IDs).

High-cardinality attributes work fine in trace storage but cause problems in metrics aggregation. The convention is to include high-cardinality attributes on spans but exclude them from metrics dimensions.

## External Resources

- [OpenTelemetry GenAI Semantic Conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- [OpenTelemetry GenAI Spans](https://opentelemetry.io/docs/specs/semconv/gen-ai/gen-ai-spans/)
- [OpenInference Semantic Conventions](https://github.com/Arize-ai/openinference/blob/main/spec/semantic_conventions.md)
