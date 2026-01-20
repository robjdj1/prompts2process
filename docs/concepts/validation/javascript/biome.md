# Biome

Biome handles linting and formatting at roughly 40x ESLint speed. One tool replaces both ESLint and Prettier with unified configuration and sub-second execution.

## Usage

```bash
# Lint only
biome lint .

# Format only
biome format .

# Both lint and format
biome check .

# With auto-fix
biome check --write .

# JSON output for agents
biome lint --reporter=json .
```

## Configuration

```json
// biome.json
{
  "linter": {
    "enabled": true,
    "rules": {
      "recommended": true,
      "suspicious": {
        "noExplicitAny": "error"
      }
    }
  },
  "formatter": {
    "enabled": true,
    "indentStyle": "space",
    "indentWidth": 2
  }
}
```

Biome aims for drop-in compatibility with ESLint and Prettier configs, though some edge cases differ. Check the migration guide when moving existing projects.

## Why Biome for Agents

Biome's design fits agent workflows:

- **Single tool**: No coordination between ESLint and Prettier
- **Single config**: One `biome.json` instead of `.eslintrc` plus `.prettierrc`
- **Fast execution**: Sub-50ms for typical files
- **Machine-readable output**: `--reporter=json` for programmatic parsing
- **Auto-fix**: `--write` corrects issues in place

## Agent Workflow Example

A TypeScript validation hook using Biome:

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": { "tool_name": "edit", "file_path": "**/*.{ts,tsx}" },
        "command": "biome check --write $FILE_PATH"
      }
    ]
  }
}
```

This auto-fixes lint issues and formats TypeScript files after every edit.

## External Resources

- [Biome Getting Started](https://biomejs.dev/guides/getting-started/)
- [Biome Migration Guide](https://biomejs.dev/guides/migrate-eslint-prettier/)
- [Microsoft: TypeScript Native Port](https://devblogs.microsoft.com/typescript/typescript-native-port/)
