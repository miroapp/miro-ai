# Grok Build Plugins

Grok Build plugins for Miro provide skills and MCP integration. Plugins are auto-generated from Claude Code plugin sources.

## Scope

This repository follows a deliberate **skills + MCP only** convention — see [CONTRIBUTING → Scope and Conventions](../../CONTRIBUTING.md#scope-and-conventions). The generated Grok Build plugin contains:

- `.grok-plugin/plugin.json` — plugin manifest
- `.mcp.json` — MCP server configuration (wrapped in `{ mcpServers: {...} }`)
- `skills/*/SKILL.md` (+ optional `references/`) — knowledge skills with auto-activation
- `README.md` — copied from the source Claude plugin

No commands, agents, hooks, scripts, or templates are emitted.

## Installation

Grok Build installs plugins from the [xAI official marketplace](https://github.com/xai-org/plugin-marketplace). Once Miro is listed there:

1. Run `/marketplace` in Grok Build
2. Find **Miro** and install it

On first use, you'll be prompted to authenticate with Miro via OAuth.

## Available Plugins

### miro (core)

| Component | Files |
|-----------|-------|
| Skills | `miro-code-explain-on-board`, `miro-code-review`, `miro-code-spec` |
| MCP | Miro MCP server (`https://mcp.miro.com/`) |

## Differences from the Claude source

| Field | Claude source | Grok Build output |
|-------|--------------|-------------------|
| Manifest path | `.claude-plugin/plugin.json` | `.grok-plugin/plugin.json` (synthesized, adds `displayName`) |
| MCP config shape | `{ "mcpServers": { "miro": {...} } }` | Identical |
| MCP `X-AI-Source` header | `claude-code-plugin` | `grok-plugin` |
| Skills | `skills/*/SKILL.md` | Identical — copied verbatim |

## Development

Plugins are auto-generated from Claude plugins. To regenerate after source changes:

```bash
bun run convert
```

This bulk command regenerates all targets (Cursor, Grok Build, Gemini, Codex, Skills, Copilot Cowork) from the Claude plugin source of truth.

The xAI marketplace listing pins `grok-plugins/miro` at a commit of this repo, so don't rename or move that folder. Its daily bump workflow moves the pin to the latest commit on `main` only when the plugin `version` changes, so a change reaches Grok Build users with the next version bump. `bun run validate` fails if `grok-plugins/` no longer matches the source.

See [CONTRIBUTING.md](../../CONTRIBUTING.md#grok-build-plugins) for the full development workflow.

## Related

- [Documentation Hub](../README.md) - Platform docs index
- [Contributing](../../CONTRIBUTING.md#grok-build-plugins) - Regeneration and release workflow
- [Cursor Plugins](../cursor/overview.md) - Sibling generated target
