# Claude Code Power User Setup

This repository contains a proven Claude Code configuration for maximizing productivity with AI-assisted development. This setup has been tested extensively on complex tasks including real-time audio processing, WebSocket implementations, and multi-service integrations.

## What's Included

```
claude-code-setup/
├── README.md              # This file (manual setup instructions)
├── SETUP_PROMPT.md        # Prompt for Claude to auto-configure
├── config/
│   └── settings.json      # Global Claude Code settings
└── agents/
    ├── architect.md       # System design & planning (Opus)
    ├── code-reviewer.md   # Code review (Opus)
    ├── docs-writer.md     # Documentation (Haiku)
    ├── implementer.md     # Code writing (Sonnet)
    ├── security-auditor.md # Security review (Opus)
    └── test-engineer.md   # Test writing (Sonnet)
```

## Quick Start (Automated)

Once Claude Code CLI is installed, run this command in the repository directory:

```bash
claude -p "Read SETUP_PROMPT.md and follow the instructions to configure my Claude Code installation."
```

Claude will automatically copy all configuration files to the correct locations.

---

## Manual Setup

### Prerequisites

- Node.js 18+ (recommend using nvm)
- macOS, Linux, or Windows with WSL

### Step 1: Install Claude Code CLI

```bash
# Using npm (recommended)
npm install -g @anthropic-ai/claude-code

# Verify installation
claude --version
```

### Step 2: Configure Global Settings

Create or update `~/.claude/settings.json`:

```bash
mkdir -p ~/.claude
cp config/settings.json ~/.claude/settings.json
```

Or manually create with these contents:

```json
{
  "permissions": {
    "allow": ["WebFetch", "WebSearch"],
    "deny": []
  },
  "alwaysThinkingEnabled": true
}
```

**Key settings explained:**
- `alwaysThinkingEnabled: true` - Extended thinking on every response for deeper reasoning
- `WebFetch/WebSearch` allowed - No permission prompts for web lookups

### Step 3: Install Custom Agents

```bash
mkdir -p ~/.claude/agents
cp agents/*.md ~/.claude/agents/
```

### Step 4: Verify Installation

```bash
# Check Claude Code version
claude --version

# Start Claude and verify agents are loaded
claude
# Then type: /help
```

---

## Configuration Details

### Global Settings (`~/.claude/settings.json`)

| Setting | Value | Purpose |
|---------|-------|---------|
| `alwaysThinkingEnabled` | `true` | Extended thinking for complex reasoning |
| `permissions.allow` | `["WebFetch", "WebSearch"]` | Auto-approve web lookups |

### Custom Agents

| Agent | Model | Purpose | When to Use |
|-------|-------|---------|-------------|
| `architect` | Opus | System design, planning | Before starting complex features |
| `code-reviewer` | Opus | Code review, feedback | After implementation |
| `docs-writer` | Haiku | Documentation | Writing READMEs, API docs |
| `implementer` | Sonnet | Code writing | Focused implementation tasks |
| `security-auditor` | Opus | Security analysis | Before production deployment |
| `test-engineer` | Sonnet | Test writing | Improving test coverage |

---

## MCP Servers (Optional but Recommended)

MCP (Model Context Protocol) servers give Claude direct access to external systems. Highly recommended for:

- **Jira/Linear** - Ticket management without leaving Claude
- **GitLab/GitHub** - Create PRs, check pipelines, review code
- **AWS/GCP/Azure** - Query cloud resources
- **Slack** - Send messages, check channels

### Setting Up MCP Servers

1. Create `~/.mcp.json`:

```json
{
  "mcpServers": {
    "your-server": {
      "command": "node",
      "args": ["/path/to/mcp-server/index.js"],
      "env": {
        "API_KEY": "your-api-key"
      }
    }
  }
}
```

2. Find MCP servers at:
   - https://github.com/anthropics/mcp-servers
   - https://github.com/topics/mcp-server

---

## VS Code Integration

### Recommended Extensions

Install the official Claude Code extension:
- `anthropic.claude-code`

### CLI vs Extension

**Use CLI in terminal (recommended for complex tasks):**
- Full terminal control
- Run background processes
- Watch logs in real-time
- Better for debugging

**Use VS Code extension for:**
- Quick edits
- Visual diff viewing
- Integrated file selection

### Pro Tip

Run Claude Code CLI inside VS Code's integrated terminal to get the best of both worlds.

---

## Usage Tips

### 1. Let Thinking Complete
Don't interrupt extended thinking - it's working on your problem.

### 2. Use @ Mentions
Reference files directly: `@src/index.ts explain this file`

### 3. Use / Commands
- `/help` - See available commands
- `/model opus` - Switch to Opus for complex tasks
- `/compact` - Summarize conversation to save context

### 4. Run Dev Servers
Claude can run and monitor dev servers in the background while coding.

### 5. Use Specialized Agents
For complex tasks, let Claude spawn specialized sub-agents:
- Architect for planning
- Implementer for coding
- Reviewer for quality checks

---

## Troubleshooting

### Claude command not found
```bash
# Check npm global bin is in PATH
npm bin -g
# Add to your .bashrc/.zshrc if needed
export PATH="$PATH:$(npm bin -g)"
```

### Agents not loading
```bash
# Verify agent files exist
ls ~/.claude/agents/

# Check file permissions
chmod 644 ~/.claude/agents/*.md
```

### Settings not applying
```bash
# Verify settings file is valid JSON
cat ~/.claude/settings.json | python -m json.tool
```

---

## License

MIT - Use freely, modify as needed.
