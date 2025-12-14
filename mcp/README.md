# MCP Server Configuration

This directory contains MCP (Model Context Protocol) server configurations for Claude Code.

## Architecture

- **Local Servers**: Traditional npm-based MCP servers running on your machine
- **Cloudflare Workers**: Remote MCP servers deployed to Cloudflare's edge network
- **Custom Servers**: Your own MCP server implementations

## Quick Start

### 1. Install MCP Configuration

```bash
# Copy the MCP configuration template
cp mcp/claude.json.template ~/.claude.json

# Or use the CLI to add servers
claude mcp add github --scope user
```

### 2. Configure GitHub MCP Server (Remote)

The GitHub MCP server is configured to use the remote OAuth-based server:

```json
{
  "type": "http",
  "url": "https://api.githubcopilot.com/mcp/"
}
```

**No local setup required** - authentication happens via OAuth.

### 3. Deploy Custom MCP to Cloudflare Workers

See `cloudflare-workers/` directory for deployment templates.

## Available MCP Servers

### Production Ready

- **GitHub** (Remote) - Repository management, PRs, issues, CI/CD
- **Filesystem** (Local) - Safe file operations with explicit permissions
- **Sequential Thinking** (Local) - Enhanced reasoning capabilities

### Development Templates

- **Custom API** (Cloudflare Worker) - Template for building API integrations
- **Database** (Cloudflare Worker) - D1/KV database operations
- **Webhook Handler** (Cloudflare Worker) - Event-driven integrations

## Configuration Files

- `claude.json.template` - Full MCP configuration template
- `mcp-servers-local.json` - Local-only server configurations
- `mcp-servers-cloudflare.json` - Cloudflare Workers configurations

## Testing MCP Servers

```bash
# List configured servers
claude mcp list

# Test a specific server
claude mcp get github

# View server tools and resources
claude mcp inspect github
```

## Development Workflow

1. **Design** - Use architect agent to plan MCP server features
2. **Implement** - Build in `cloudflare-workers/` or `local-servers/`
3. **Test** - Use test-engineer agent to write tests
4. **Deploy** - Push to Cloudflare or package locally
5. **Audit** - Use security-auditor agent before production

## Security Considerations

- Never commit API keys or tokens
- Use environment variables for sensitive data
- Enable OAuth for production Cloudflare Workers
- Limit tool permissions to minimum required
- Audit all write operations

## Resources

- [MCP Protocol Specification](https://modelcontextprotocol.io/)
- [Claude Code MCP Documentation](https://docs.anthropic.com/claude-code/mcp)
- [Cloudflare Workers MCP Guide](https://developers.cloudflare.com/agents/guides/remote-mcp-server/)
