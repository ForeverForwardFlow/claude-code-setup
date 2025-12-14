# Basic MCP Server - Cloudflare Workers Template

A minimal MCP server implementation for Cloudflare Workers. Use this as a starting point for building custom MCP integrations.

## Features

- ✅ Two example tools (`get_current_time`, `echo`)
- ✅ One example resource (`worker://status`)
- ✅ CORS support for remote access
- ✅ Health check endpoint
- ✅ Error handling
- ✅ TypeScript with full type safety

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Test Locally

```bash
npm run dev
```

Server runs at `http://localhost:8787`

### 3. Test MCP Endpoints

```bash
# List available tools
curl http://localhost:8787/mcp/list-tools

# Call the echo tool
curl -X POST http://localhost:8787/mcp/call-tool \
  -H "Content-Type: application/json" \
  -d '{"params": {"name": "echo", "arguments": {"message": "Hello MCP!"}}}'

# Get worker status resource
curl -X POST http://localhost:8787/mcp/read-resource \
  -H "Content-Type: application/json" \
  -d '{"params": {"uri": "worker://status"}}'
```

### 4. Deploy to Cloudflare

```bash
# Deploy to development
npm run deploy

# Deploy to production
npm run deploy:prod
```

### 5. Configure in Claude Code

Add to `~/.claude.json`:

```json
{
  "projects": {
    "/your/project/path": {
      "mcpServers": {
        "my-basic-server": {
          "type": "http",
          "url": "https://mcp-basic.your-subdomain.workers.dev"
        }
      }
    }
  }
}
```

## Customization

### Adding New Tools

Edit `src/index.ts`:

```typescript
// 1. Add tool definition
const tools: MCPTool[] = [
  // ... existing tools
  {
    name: "my_new_tool",
    description: "Description of what this tool does",
    inputSchema: {
      type: "object",
      properties: {
        param1: {
          type: "string",
          description: "Description of param1",
        },
      },
      required: ["param1"],
    },
  },
];

// 2. Add handler in handleToolCall
async function handleToolCall(toolName: string, args: Record<string, any>, env: Env): Promise<MCPResponse> {
  switch (toolName) {
    // ... existing cases
    case "my_new_tool":
      // Your implementation
      return {
        content: [{
          type: "text",
          text: `Result: ${args.param1}`,
        }],
      };
  }
}
```

### Adding Resources

```typescript
// 1. Define resource
const resources: MCPResource[] = [
  {
    uri: "worker://my-data",
    name: "My Data Resource",
    description: "Description of this resource",
    mimeType: "application/json",
  },
];

// 2. Handle reads
async function handleResourceRead(uri: string, env: Env): Promise<any> {
  if (uri === "worker://my-data") {
    return { data: "your data here" };
  }
}
```

### Adding External API Calls

```typescript
case "fetch_api_data":
  const response = await fetch("https://api.example.com/data", {
    headers: {
      "Authorization": `Bearer ${env.API_KEY}`,
    },
  });
  const data = await response.json();
  return {
    content: [{
      type: "text",
      text: JSON.stringify(data, null, 2),
    }],
  };
```

### Using Secrets

```bash
# Set secrets
wrangler secret put API_KEY

# Access in code
const apiKey = env.API_KEY;
```

## Project Structure

```
template-basic/
├── src/
│   └── index.ts          # Main MCP server logic
├── package.json          # Dependencies and scripts
├── wrangler.toml         # Cloudflare Workers config
├── tsconfig.json         # TypeScript config
└── README.md             # This file
```

## MCP Endpoints

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/` | GET | Server info and available endpoints |
| `/health` | GET | Health check |
| `/mcp/list-tools` | GET | List all available tools |
| `/mcp/list-resources` | GET | List all available resources |
| `/mcp/call-tool` | POST | Execute a tool |
| `/mcp/read-resource` | POST | Read a resource |

## Development Tips

### Logging

```typescript
console.log("Debug info");  // Visible in wrangler tail
console.error("Error info"); // Visible in wrangler tail
```

View logs:
```bash
npm run tail
```

### Testing

Create tests in `src/index.test.ts`:

```typescript
import { describe, it, expect } from 'vitest';

describe('MCP Server', () => {
  it('should list tools', async () => {
    // Test implementation
  });
});
```

Run tests:
```bash
npm test
```

### Environment Variables

Local development (create `.dev.vars`):
```
API_KEY=your-dev-api-key
```

Production (use secrets):
```bash
wrangler secret put API_KEY
```

## Troubleshooting

### "Module not found" errors
```bash
npm install
```

### Worker not updating after deploy
- Check wrangler.toml `name` is unique
- Clear cache: `wrangler kv:key delete --binding=MCP_CACHE cache_key`

### CORS errors
- Verify corsHeaders are included in all responses
- Check browser console for specific CORS issue

## Next Steps

1. Add your custom tools and resources
2. Integrate with external APIs
3. Add authentication if needed
4. Deploy to production
5. Test with Claude Code

## Resources

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [MCP Specification](https://modelcontextprotocol.io/)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)
