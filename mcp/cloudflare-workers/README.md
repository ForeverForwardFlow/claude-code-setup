# Cloudflare Workers MCP Servers

Deploy MCP servers to Cloudflare's global edge network for:
- **Zero local infrastructure** - No processes running on your machine
- **High availability** - 99.99% uptime SLA
- **Low latency** - Execute at the edge, close to users
- **Scalability** - Auto-scaling with no configuration

## Architecture

```
Claude Code → HTTP/SSE → Cloudflare Worker → External APIs/Services
                         (MCP Server Logic)
```

## Prerequisites

```bash
# Install Wrangler CLI
npm install -g wrangler

# Authenticate with Cloudflare
wrangler login

# Verify authentication
wrangler whoami
```

## Quick Start

### 1. Deploy Example MCP Server

```bash
cd mcp/cloudflare-workers/template-basic

# Install dependencies
npm install

# Deploy to Cloudflare
wrangler deploy

# Get your Worker URL
wrangler deployments list
```

### 2. Configure in Claude Code

Add to `~/.claude.json`:

```json
{
  "projects": {
    "/your/project/path": {
      "mcpServers": {
        "my-worker": {
          "type": "http",
          "url": "https://your-worker.your-subdomain.workers.dev"
        }
      }
    }
  }
}
```

### 3. Test the Connection

```bash
claude mcp get my-worker
```

## Available Templates

### 1. Basic MCP Server (`template-basic/`)
- Single tool example
- Resource exposure
- Error handling
- **Use for**: Simple API wrappers, data fetching

### 2. API Integration (`template-api/`)
- External API calls with authentication
- Rate limiting
- Caching with KV storage
- **Use for**: Third-party service integrations

### 3. Database Operations (`template-database/`)
- Cloudflare D1 database queries
- KV store operations
- Durable Objects state management
- **Use for**: Data persistence, session management

### 4. OAuth Provider (`template-oauth/`)
- OAuth 2.1 authentication flow
- Token management
- Secure credential storage
- **Use for**: Production deployments requiring user auth

## Development Workflow

### Local Development

```bash
cd template-basic

# Run locally with Wrangler
wrangler dev --port 8787

# Test MCP endpoints
curl http://localhost:8787/mcp/list-tools
```

### Deploy to Production

```bash
# Set environment variables
wrangler secret put API_KEY

# Deploy
wrangler deploy --env production

# View logs
wrangler tail --env production
```

## Configuration

### Environment Variables

Set via Wrangler secrets (recommended for sensitive data):

```bash
wrangler secret put GITHUB_TOKEN
wrangler secret put DATABASE_URL
wrangler secret put API_KEY
```

Or via `wrangler.toml` for non-sensitive config:

```toml
[env.production]
vars = {
  ENVIRONMENT = "production",
  LOG_LEVEL = "info"
}
```

### KV Namespaces (for caching)

```bash
# Create KV namespace
wrangler kv:namespace create "MCP_CACHE"

# Add to wrangler.toml
kv_namespaces = [
  { binding = "MCP_CACHE", id = "your_namespace_id" }
]
```

### D1 Databases (for persistence)

```bash
# Create D1 database
wrangler d1 create mcp-database

# Add to wrangler.toml
[[d1_databases]]
binding = "DB"
database_name = "mcp-database"
database_id = "your_database_id"
```

## Best Practices

### 1. **Token Management**
- Use `wrangler secret` for all API keys
- Implement token rotation
- Never hardcode credentials

### 2. **Error Handling**
```typescript
try {
  const result = await externalAPI.call()
  return { content: [{ type: "text", text: result }] }
} catch (error) {
  return {
    isError: true,
    content: [{
      type: "text",
      text: `Failed: ${error.message}. Try: [specific action]`
    }]
  }
}
```

### 3. **Performance**
- Cache responses in KV (TTL: 5-60 minutes)
- Use edge caching headers
- Minimize external API calls
- Keep Workers under 50ms execution time

### 4. **Security**
- Validate all inputs
- Implement rate limiting
- Use OAuth for user-facing tools
- Audit logs to R2 or D1

### 5. **Monitoring**
```bash
# Real-time logs
wrangler tail

# Analytics
wrangler pages deployment tail
```

## Cost Considerations

**Cloudflare Workers Free Tier:**
- 100,000 requests/day
- 10ms CPU time per request
- Sufficient for most MCP server usage

**Paid Plan ($5/month):**
- 10M requests/month included
- Better for production deployments

## Troubleshooting

### CORS Issues
```typescript
// Add CORS headers to all responses
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}
```

### Connection Timeouts
- Workers have 50-second CPU time limit
- Use Durable Objects for long-running tasks
- Implement heartbeat messages

### OAuth Not Working
- Verify redirect URIs match exactly
- Check token expiration
- Ensure HTTPS on production URLs

## Testing

```bash
# Unit tests
npm test

# Integration tests with MCP Inspector
npx @modelcontextprotocol/inspector http://localhost:8787

# Load testing
npx artillery quick --count 100 --num 10 https://your-worker.workers.dev
```

## Examples

See each template directory for:
- Complete source code
- wrangler.toml configuration
- README with specific instructions
- Test files
- Deployment scripts

## Migration from Local MCP

If migrating from local `npx` servers:

1. Extract core logic from local server
2. Adapt to Workers fetch handler pattern
3. Replace file I/O with KV/D1
4. Add OAuth if needed
5. Deploy and test
6. Update `~/.claude.json` configuration

## Resources

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [MCP Specification](https://modelcontextprotocol.io/)
- [Workers MCP Examples](https://github.com/cloudflare/workers-mcp)
- [Wrangler CLI Reference](https://developers.cloudflare.com/workers/wrangler/)
