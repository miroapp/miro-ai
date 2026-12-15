
Miro AI Developer Tools - A plugin/integration repository connecting AI coding assistants (Claude Code, Gemini CLI, Kiro, and other MCP clients) to Miro boards. This is primarily a **documentation and configuration repository** - not a traditional compiled codebase.

# CRITICAL

- NO code without vendor documentation check first.
- Make sure you understand how Claude Code plugins work by reading the relevant MCP documentation.
- Reduce the level of verbosity in your response to be concise and to the point.
- You must provide clear, direct answers and avoid unnecessary explanations or elaborations.
- Use diagrams, tables, or bullet points to explain.
- Provide working code and references to it instead of code snippets.
- Keep architecture implementation simple, concise, performant, and modular.
- Use conventional commits

# Repository Structure

```
miro-ai/
├── .agents/
│   └── skills/             # Repo-local helper skills for agent workflows
├── claude-plugins/           # Claude Code plugins
│   └── miro/                # Core MCP integration with bundled skills (code-explain-on-board, code-review, code-spec)
├── codex-plugins/            # Codex plugins (auto-generated)
├── copilot-cowork-plugins/   # GitHub Copilot Cowork packages (auto-generated)
├── cursor-plugins/           # Cursor plugins (auto-generated)
├── grok-plugins/             # Grok Build plugins (auto-generated)
├── gemini-extension.json     # Gemini CLI extension manifest at repo root (auto-generated)
├── skills/                   # Agent Skills mirror (auto-generated, also serves as Gemini extension's bundled skills)
├── powers/                   # Kiro powers
│   └── code-gen/            # Design-to-code (POWER.md + mcp.json)
├── validation/               # Validators, converters, installers
│   ├── schemas/             # JSON schemas for frontmatter
│   └── src/                 # TypeScript drivers
│       ├── converters/      # bun run convert
│       └── installer/       # bun run plugins:install:*
├── docs/                     # Documentation
├── .claude-plugin/           # Marketplace manifest
├── gemini-extension.json     # Gemini CLI extension
├── package.json              # Bun project config
└── CONTRIBUTING.md
```

Repo-local helper skills live in `.agents/skills/`. `.claude/skills` is a compatibility symlink for Claude-oriented tooling.

# Generated targets

After changing anything under `claude-plugins/`, bump the plugin `version` (in `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`), run `bun run convert`, and commit the regenerated `cursor-plugins/`, `grok-plugins/`, `codex-plugins/`, `copilot-cowork-plugins/`, `skills/`, `gemini-extension.json` and `.agents/plugins/marketplace.json` with the change. Never edit generated files by hand.

# Validation

Run before committing (also runs automatically via pre-commit hook):

```bash
bun run validate
```

Validates: plugin.json, frontmatter (SKILL.md, commands, agents, POWER.md), bash scripts, JSON syntax, MCP consistency.
