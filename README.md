# Claude Code Power User Setup

A complete framework for AI-assisted development with Claude Code, including specialized agents, MCP server integration, and Cloudflare Workers deployment templates.

This setup has been tested extensively on complex tasks including real-time audio processing, WebSocket implementations, multi-service integrations, and custom MCP server development.

## What's Included

```
claude-code-setup/
├── README.md                    # This file
├── SETUP_PROMPT.md             # Auto-configuration prompt
├── DEVELOPMENT_FRAMEWORK.md    # Complete development workflow guide
├── install.sh                  # One-command installation
├── config/
│   └── settings.json           # Global Claude Code settings
├── agents/                     # Specialized AI agents
│   ├── architect.md           # System design & planning (Opus)
│   ├── code-reviewer.md       # Code review (Opus)
│   ├── docs-writer.md         # Documentation (Haiku)
│   ├── implementer.md         # Code writing (Sonnet)
│   ├── security-auditor.md    # Security review (Opus)
│   └── test-engineer.md       # Test writing (Sonnet)
└── mcp/                        # MCP Server Framework
    ├── README.md              # MCP setup overview
    ├── MCP_DEVELOPMENT_GUIDE.md  # Complete MCP dev guide
    ├── claude.json.template   # MCP configuration template
    └── cloudflare-workers/    # Cloudflare deployment templates
        ├── README.md          # Cloudflare Workers guide
        └── template-basic/    # Basic MCP server template
            ├── src/index.ts   # TypeScript implementation
            ├── package.json   # Dependencies
            ├── wrangler.toml  # Cloudflare config
            └── README.md      # Template documentation
```

## 🚀 New in This Version

- **MCP Server Framework** - Complete setup for Model Context Protocol servers
- **Cloudflare Workers Support** - Deploy MCP servers to the edge (no local processes)
- **Development Framework** - Structured workflow for agent-based development
- **Production-Ready Templates** - TypeScript templates with best practices
- **Comprehensive Guides** - Step-by-step documentation for all components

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

## MCP Server Integration

**NEW**: Complete framework for Model Context Protocol servers with Cloudflare Workers support.

### Why MCP Servers?

MCP servers give Claude direct access to external systems without local processes:

- **GitHub** - PRs, issues, CI/CD monitoring (remote, OAuth-based)
- **Custom APIs** - Stripe, Twilio, your own services
- **Databases** - Cloudflare D1, KV, Durable Objects
- **Development Tools** - Filesystem operations, testing frameworks

### Quick Setup - GitHub MCP (Remote)

```bash
# Copy template configuration
cp mcp/claude.json.template ~/.claude.json

# Verify connection
claude mcp get github

# That's it! OAuth handles authentication
```

### Build Your Own MCP Server (Cloudflare Workers)

**Prefer Cloudflare Workers deployment? We've got you covered.**

```bash
# 1. Navigate to template
cd mcp/cloudflare-workers/template-basic

# 2. Install dependencies
npm install

# 3. Test locally
npm run dev

# 4. Deploy to Cloudflare
wrangler login
npm run deploy

# 5. Configure in Claude
# Add to ~/.claude.json with your Worker URL
```

**Advantages of Cloudflare Workers:**
- ✅ No local processes to manage
- ✅ 99.99% uptime SLA
- ✅ Global edge deployment (low latency)
- ✅ Auto-scaling included
- ✅ Free tier: 100K requests/day

### Resources

- **[mcp/README.md](mcp/README.md)** - MCP setup overview
- **[mcp/MCP_DEVELOPMENT_GUIDE.md](mcp/MCP_DEVELOPMENT_GUIDE.md)** - Complete development guide
- **[mcp/cloudflare-workers/README.md](mcp/cloudflare-workers/README.md)** - Cloudflare deployment guide
- **[mcp/cloudflare-workers/template-basic/](mcp/cloudflare-workers/template-basic/)** - Working TypeScript template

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

## Development Framework

This repository includes a complete development workflow framework leveraging specialized agents and MCP servers.

**See [DEVELOPMENT_FRAMEWORK.md](DEVELOPMENT_FRAMEWORK.md) for:**
- Agent-first development workflow
- Testing strategies
- MCP integration patterns
- Deployment pipelines
- Best practices and common workflows

**Example Workflow:**
```bash
1. @architect "Plan user authentication feature"
2. @implementer "Implement step 1: JWT token generation"
3. @test-engineer "Write tests for authentication"
4. @security-auditor "Audit authentication implementation"
5. @code-reviewer "Review authentication feature"
6. "Create PR for authentication" (uses GitHub MCP)
```

---

## Learning Path

### Beginner (Week 1)
1. Install agents via `./install.sh`
2. Learn basic agent usage (`@architect`, `@implementer`)
3. Set up GitHub MCP server (remote, easy)
4. Read [DEVELOPMENT_FRAMEWORK.md](DEVELOPMENT_FRAMEWORK.md)

### Intermediate (Week 2-3)
1. Deploy first Cloudflare Worker MCP server
2. Use multiple agents in workflow
3. Integrate custom API via MCP
4. Read [mcp/MCP_DEVELOPMENT_GUIDE.md](mcp/MCP_DEVELOPMENT_GUIDE.md)

### Advanced (Ongoing)
1. Build custom MCP servers for your stack
2. Create project-specific agents
3. Automate deployment workflows
4. Contribute back to the community

---

## Project Structure for Your Code

When starting a new project, use this structure:

```
your-project/
├── .claude/                    # Project-specific config (optional)
│   ├── commands/              # Custom slash commands
│   └── hooks/                 # Project hooks
├── src/                       # Your application code
├── tests/                     # Test files
├── mcp/                       # Your MCP server implementations
│   └── cloudflare-workers/    # Custom MCP servers
├── .claude.json              # MCP configuration for this project
└── README.md
```

**Copy the MCP templates to get started:**
```bash
cp -r /path/to/claude-code-setup/mcp your-project/
cd your-project/mcp/cloudflare-workers/template-basic
# Customize for your needs
```

---

## Examples & Use Cases

### Use Case 1: Full-Stack Development
- **Architect** plans features
- **Implementer** writes code
- **Test Engineer** adds test coverage
- **GitHub MCP** manages PRs and issues
- **Custom MCP** integrates with Stripe/Twilio

### Use Case 2: DevOps & Infrastructure
- **Filesystem MCP** manages configs
- **Custom MCP** interfaces with AWS/GCP
- **Security Auditor** reviews infrastructure code
- **GitHub MCP** monitors CI/CD pipelines

### Use Case 3: API Development
- **Architect** designs API structure
- **Implementer** builds endpoints
- **Custom MCP** (Cloudflare D1) manages database
- **Test Engineer** writes API tests
- **Docs Writer** generates API documentation

---

## Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Use the agents to build your feature
4. Submit a PR with clear description

**Ideas for contributions:**
- New agent templates
- Additional MCP server examples
- Integration guides for popular services
- VS Code snippets and configurations

---

## Support & Community

- **Issues**: Report bugs or request features via GitHub Issues
- **Discussions**: Share your setup and workflows
- **MCP Servers**: Share your custom MCP servers with the community

---

## License

MIT - Use freely, modify as needed.

---

## Quick Reference

| Resource | Purpose |
|----------|---------|
| [DEVELOPMENT_FRAMEWORK.md](DEVELOPMENT_FRAMEWORK.md) | Complete development workflow |
| [mcp/README.md](mcp/README.md) | MCP setup overview |
| [mcp/MCP_DEVELOPMENT_GUIDE.md](mcp/MCP_DEVELOPMENT_GUIDE.md) | Build custom MCP servers |
| [mcp/cloudflare-workers/](mcp/cloudflare-workers/) | Cloudflare deployment templates |
| [agents/](agents/) | Specialized agent definitions |
| [install.sh](install.sh) | Automated installation script |
