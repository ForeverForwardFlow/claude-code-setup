# MCP Server Development Guide

A comprehensive guide to building custom MCP servers for Claude Code integration.

## Table of Contents

1. [Quick Start](#quick-start)
2. [MCP Architecture](#mcp-architecture)
3. [Building Your First Server](#building-your-first-server)
4. [Cloudflare Workers Deployment](#cloudflare-workers-deployment)
5. [Best Practices](#best-practices)
6. [Testing & Debugging](#testing--debugging)
7. [Common Patterns](#common-patterns)
8. [Security Guidelines](#security-guidelines)

---

## Quick Start

### Option 1: Cloudflare Workers (Recommended)

```bash
# 1. Clone template
cd mcp/cloudflare-workers/template-basic

# 2. Install dependencies
npm install

# 3. Test locally
npm run dev

# 4. Deploy
npm run deploy
```

### Option 2: Local Node.js Server

```bash
# 1. Create new server
mkdir mcp-my-server && cd mcp-my-server
npm init -y

# 2. Install MCP SDK
npm install @modelcontextprotocol/sdk

# 3. Create server (see templates below)

# 4. Test
node src/index.js
```

---

## MCP Architecture

### The Three Core Primitives

**1. Tools** - Functions the AI can call
```typescript
{
  name: "search_database",
  description: "Search the product database",
  inputSchema: {
    type: "object",
    properties: {
      query: { type: "string" },
      limit: { type: "number", default: 10 }
    },
    required: ["query"]
  }
}
```

**2. Resources** - File-like data the AI can read
```typescript
{
  uri: "db://schema",
  name: "Database Schema",
  description: "Current database schema definition",
  mimeType: "application/json"
}
```

**3. Prompts** - Pre-built templates for common tasks
```typescript
{
  name: "code-review",
  description: "Perform a thorough code review",
  arguments: [{
    name: "file_path",
    description: "Path to file to review",
    required: true
  }]
}
```

### Communication Flow

```
Claude Code → MCP Client → Transport (stdio/HTTP) → MCP Server → External Service/API
                                                    ↓
                                              Tool Results
                                                    ↓
Claude Code ← Response ← Transport ← MCP Server ←─┘
```

### Transport Types

| Transport | Use Case | Pros | Cons |
|-----------|----------|------|------|
| **stdio** | Local servers | Simple, compatible | Can't scale horizontally |
| **HTTP** | Remote servers | Scalable, stateless | Requires OAuth for security |

---

## Building Your First Server

### Step 1: Design Your Tools

Before writing code, plan what your server will do:

```markdown
## Purpose
GitHub issue management

## Tools
1. create_issue - Create a new issue
2. list_issues - List issues with filters
3. update_issue - Update an existing issue
4. close_issue - Close an issue

## Resources
- repo://info - Repository information
- repo://stats - Repository statistics
```

**Use the architect agent:**
```bash
@architect "Design an MCP server for GitHub issue management with tools for creating, listing, updating, and closing issues"
```

### Step 2: Implement Tools (Cloudflare Workers)

```typescript
// src/index.ts
interface MCPTool {
  name: string;
  description: string;
  inputSchema: object;
}

const tools: MCPTool[] = [
  {
    name: "create_issue",
    description: "Create a new GitHub issue",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Issue title" },
        body: { type: "string", description: "Issue description" },
        labels: {
          type: "array",
          items: { type: "string" },
          description: "Labels to apply"
        }
      },
      required: ["title"]
    }
  }
];

async function handleToolCall(
  toolName: string,
  args: Record<string, any>,
  env: Env
): Promise<MCPResponse> {
  switch (toolName) {
    case "create_issue":
      const response = await fetch(
        `https://api.github.com/repos/${env.GITHUB_REPO}/issues`,
        {
          method: "POST",
          headers: {
            "Authorization": `token ${env.GITHUB_TOKEN}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            title: args.title,
            body: args.body || "",
            labels: args.labels || []
          })
        }
      );

      if (!response.ok) {
        return {
          isError: true,
          content: [{
            type: "text",
            text: `Failed to create issue: ${response.statusText}`
          }]
        };
      }

      const issue = await response.json();
      return {
        content: [{
          type: "text",
          text: `Created issue #${issue.number}: ${issue.html_url}`
        }]
      };

    default:
      return {
        isError: true,
        content: [{
          type: "text",
          text: `Unknown tool: ${toolName}`
        }]
      };
  }
}
```

### Step 3: Add Error Handling

```typescript
async function handleToolCall(
  toolName: string,
  args: Record<string, any>,
  env: Env
): Promise<MCPResponse> {
  try {
    // Validate inputs
    if (toolName === "create_issue" && !args.title) {
      return {
        isError: true,
        content: [{
          type: "text",
          text: "Error: 'title' is required. Provide a title for the issue."
        }]
      };
    }

    // Tool implementation
    // ...

  } catch (error) {
    console.error("MCP Tool Error:", error);
    return {
      isError: true,
      content: [{
        type: "text",
        text: `Error: ${error.message}. Check your configuration and try again.`
      }]
    };
  }
}
```

### Step 4: Test Locally

```bash
# Start development server
npm run dev

# Test tool calling
curl -X POST http://localhost:8787/mcp/call-tool \
  -H "Content-Type: application/json" \
  -d '{
    "params": {
      "name": "create_issue",
      "arguments": {
        "title": "Test issue from MCP",
        "body": "This is a test"
      }
    }
  }'
```

### Step 5: Deploy

```bash
# Set secrets
wrangler secret put GITHUB_TOKEN
wrangler secret put GITHUB_REPO  # e.g., "owner/repo"

# Deploy to production
npm run deploy:prod
```

### Step 6: Configure in Claude Code

```bash
# Add to ~/.claude.json
{
  "projects": {
    "/your/project": {
      "mcpServers": {
        "github-issues": {
          "type": "http",
          "url": "https://your-worker.workers.dev"
        }
      }
    }
  }
}

# Test connection
claude mcp get github-issues
```

---

## Cloudflare Workers Deployment

### Prerequisites

```bash
# Install Wrangler
npm install -g wrangler

# Login to Cloudflare
wrangler login

# Verify
wrangler whoami
```

### Project Setup

```bash
# Use template
cd mcp/cloudflare-workers/template-basic

# Or create from scratch
npm create cloudflare@latest mcp-my-server -- --type hello-world
cd mcp-my-server
```

### Configuration (`wrangler.toml`)

```toml
name = "mcp-my-server"
main = "src/index.ts"
compatibility_date = "2024-12-01"

# Environment variables (non-sensitive)
[env.production]
vars = {
  RATE_LIMIT = "100",
  CACHE_TTL = "3600"
}

# Secrets (set via wrangler secret)
# - API_KEY
# - DATABASE_URL

# KV for caching (optional)
kv_namespaces = [
  { binding = "CACHE", id = "your_kv_namespace_id" }
]

# D1 for database (optional)
[[d1_databases]]
binding = "DB"
database_name = "mcp-database"
database_id = "your_database_id"
```

### Using KV Storage (Caching)

```typescript
interface Env {
  CACHE: KVNamespace;
}

async function handleToolCall(
  toolName: string,
  args: Record<string, any>,
  env: Env
): Promise<MCPResponse> {
  const cacheKey = `${toolName}:${JSON.stringify(args)}`;

  // Check cache first
  const cached = await env.CACHE.get(cacheKey, "json");
  if (cached) {
    return cached;
  }

  // Execute tool
  const result = await executeTool(toolName, args);

  // Cache result (TTL: 1 hour)
  await env.CACHE.put(cacheKey, JSON.stringify(result), {
    expirationTtl: 3600
  });

  return result;
}
```

### Using D1 Database

```typescript
interface Env {
  DB: D1Database;
}

case "query_database":
  const { sql, params } = args;
  const result = await env.DB.prepare(sql)
    .bind(...(params || []))
    .all();

  return {
    content: [{
      type: "text",
      text: JSON.stringify(result.results, null, 2)
    }]
  };
```

### Deployment Workflow

```bash
# 1. Test locally
wrangler dev

# 2. Deploy to staging
wrangler deploy --env staging

# 3. Test staging
curl https://mcp-my-server-staging.workers.dev/health

# 4. Deploy to production
wrangler deploy --env production

# 5. Monitor logs
wrangler tail --env production
```

---

## Best Practices

### 1. Tool Design

**DO:**
- ✅ Create high-level, semantic tools (`create_pull_request` not `github_api_call`)
- ✅ Group related operations (`manage_issue` with `action` parameter)
- ✅ Provide clear, actionable descriptions
- ✅ Use descriptive parameter names
- ✅ Set sensible defaults

**DON'T:**
- ❌ Map every API endpoint to a tool
- ❌ Create overly granular tools (tool bloat)
- ❌ Use vague descriptions
- ❌ Skip input validation

**Example - Good:**
```typescript
{
  name: "manage_deployment",
  description: "Deploy, rollback, or check status of application deployment",
  inputSchema: {
    type: "object",
    properties: {
      action: {
        type: "string",
        enum: ["deploy", "rollback", "status"],
        description: "Action to perform"
      },
      environment: {
        type: "string",
        enum: ["staging", "production"],
        default: "staging"
      }
    }
  }
}
```

**Example - Bad:**
```typescript
{
  name: "api_call",  // Too vague
  description: "Make an API call",  // Not helpful
  inputSchema: {
    type: "object",
    properties: {
      url: { type: "string" },  // Too flexible
      method: { type: "string" },
      body: { type: "object" }
    }
  }
}
```

### 2. Error Messages for AI

Remember: Your errors are read by an AI, not just humans.

**Good Error:**
```typescript
return {
  isError: true,
  content: [{
    type: "text",
    text: "Failed to create deployment: API rate limit exceeded (resets in 15 minutes). Try again after 3:45 PM or use 'check_rate_limit' tool to verify current limits."
  }]
};
```

**Bad Error:**
```typescript
return {
  isError: true,
  content: [{
    type: "text",
    text: "Error 429"  // AI doesn't know what to do next
  }]
};
```

### 3. Performance

**Caching Strategy:**
```typescript
// Cache static data aggressively
await env.CACHE.put("schema", data, { expirationTtl: 86400 }); // 24 hours

// Cache dynamic data conservatively
await env.CACHE.put("user_data", data, { expirationTtl: 300 }); // 5 minutes

// Don't cache sensitive data
// Don't cache highly dynamic data (real-time stats)
```

**Timeout Handling:**
```typescript
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 5000); // 5s timeout

try {
  const response = await fetch(url, { signal: controller.signal });
  clearTimeout(timeoutId);
  return response;
} catch (error) {
  if (error.name === 'AbortError') {
    return {
      isError: true,
      content: [{ type: "text", text: "Request timed out after 5 seconds" }]
    };
  }
  throw error;
}
```

### 4. Security

**Input Validation:**
```typescript
function validateInput(args: Record<string, any>): string | null {
  // Check required fields
  if (!args.repository) {
    return "Missing required field: 'repository'";
  }

  // Validate format
  if (!/^[a-zA-Z0-9_-]+\/[a-zA-Z0-9_-]+$/.test(args.repository)) {
    return "Invalid repository format. Use 'owner/repo'";
  }

  // Prevent injection
  if (args.query && /<script|javascript:/i.test(args.query)) {
    return "Invalid characters in query";
  }

  return null; // Valid
}

// Use in handler
const error = validateInput(args);
if (error) {
  return { isError: true, content: [{ type: "text", text: error }] };
}
```

**Secret Management:**
```bash
# NEVER commit secrets
echo "*.env" >> .gitignore
echo "wrangler.secret.*" >> .gitignore

# Use Wrangler secrets
wrangler secret put API_KEY
wrangler secret put DATABASE_URL

# Access in code
const apiKey = env.API_KEY;  // Secure
```

**OAuth for Production:**
```typescript
// Require authentication for write operations
if (isWriteOperation(toolName)) {
  const token = request.headers.get("Authorization");
  if (!token || !await validateToken(token, env)) {
    return new Response("Unauthorized", { status: 401 });
  }
}
```

---

## Testing & Debugging

### Unit Testing (Vitest)

```typescript
// src/index.test.ts
import { describe, it, expect, vi } from 'vitest';
import worker from './index';

describe('MCP Server', () => {
  it('should list tools', async () => {
    const request = new Request('http://localhost/mcp/list-tools');
    const env = getMockEnv();
    const ctx = getMockContext();

    const response = await worker.fetch(request, env, ctx);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.tools).toHaveLength(2);
  });

  it('should handle tool calls', async () => {
    const request = new Request('http://localhost/mcp/call-tool', {
      method: 'POST',
      body: JSON.stringify({
        params: {
          name: 'echo',
          arguments: { message: 'test' }
        }
      })
    });

    const response = await worker.fetch(request, getMockEnv(), getMockContext());
    const data = await response.json();

    expect(data.content[0].text).toBe('test');
  });
});
```

### Integration Testing

```bash
# Start local server
npm run dev &

# Test with curl
curl -X POST http://localhost:8787/mcp/call-tool \
  -H "Content-Type: application/json" \
  -d '{"params": {"name": "test_tool", "arguments": {}}}'

# Or use MCP Inspector
npx @modelcontextprotocol/inspector http://localhost:8787
```

### Debugging

```typescript
// Add detailed logging
console.log("Tool called:", toolName);
console.log("Arguments:", JSON.stringify(args));

// Log errors with context
console.error("API Error:", {
  tool: toolName,
  args,
  error: error.message,
  stack: error.stack
});

// Use wrangler tail for real-time logs
// Terminal 1: npm run dev
// Terminal 2: wrangler tail
```

---

## Common Patterns

### Pattern 1: API Wrapper

```typescript
// Wrap external API with error handling and retries
async function callExternalAPI(
  endpoint: string,
  options: RequestInit,
  retries: number = 3
): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(endpoint, options);

      if (response.ok) return response;

      if (response.status === 429) {
        // Rate limited, wait and retry
        await sleep(Math.pow(2, i) * 1000);
        continue;
      }

      throw new Error(`API error: ${response.statusText}`);
    } catch (error) {
      if (i === retries - 1) throw error;
      await sleep(1000);
    }
  }
}
```

### Pattern 2: Pagination

```typescript
{
  name: "list_items",
  inputSchema: {
    type: "object",
    properties: {
      page: { type: "number", default: 1 },
      per_page: { type: "number", default: 20, maximum: 100 }
    }
  }
}

// Implementation
case "list_items":
  const page = args.page || 1;
  const perPage = Math.min(args.per_page || 20, 100);

  const items = await fetchItems({ page, perPage });

  return {
    content: [{
      type: "text",
      text: JSON.stringify({
        items,
        pagination: {
          current_page: page,
          total_pages: Math.ceil(items.total / perPage),
          has_next: page * perPage < items.total
        }
      }, null, 2)
    }]
  };
```

### Pattern 3: Batch Operations

```typescript
{
  name: "batch_update",
  description: "Update multiple records in a single operation",
  inputSchema: {
    type: "object",
    properties: {
      updates: {
        type: "array",
        items: {
          type: "object",
          properties: {
            id: { type: "string" },
            data: { type: "object" }
          }
        },
        maxItems: 100  // Limit batch size
      }
    }
  }
}
```

### Pattern 4: Streaming Results

```typescript
// For long-running operations, stream progress
async function* streamResults(query: string) {
  yield { type: "progress", message: "Starting search..." };

  const results = await search(query);

  for (let i = 0; i < results.length; i++) {
    yield {
      type: "result",
      data: results[i],
      progress: `${i + 1}/${results.length}`
    };
  }

  yield { type: "complete", total: results.length };
}
```

---

## Security Guidelines

### 1. Authentication

**For production Cloudflare Workers:**

```typescript
async function validateOAuth(request: Request, env: Env): Promise<boolean> {
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return false;
  }

  const token = authHeader.substring(7);

  // Validate token with your OAuth provider
  const response = await fetch("https://oauth.provider.com/validate", {
    headers: { "Authorization": `Bearer ${token}` }
  });

  return response.ok;
}

// Use in fetch handler
export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    if (!await validateOAuth(request, env)) {
      return new Response("Unauthorized", { status: 401 });
    }
    // ... rest of handler
  }
};
```

### 2. Rate Limiting

```typescript
interface Env {
  RATE_LIMITER: KVNamespace;
}

async function checkRateLimit(userId: string, env: Env): Promise<boolean> {
  const key = `rate_limit:${userId}`;
  const count = await env.RATE_LIMITER.get(key);

  if (count && parseInt(count) >= 100) {
    return false; // Rate limited
  }

  await env.RATE_LIMITER.put(
    key,
    count ? (parseInt(count) + 1).toString() : "1",
    { expirationTtl: 3600 } // 1 hour window
  );

  return true;
}
```

### 3. Input Sanitization

```typescript
function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // Remove HTML brackets
    .replace(/['"]/g, '') // Remove quotes
    .trim()
    .substring(0, 1000); // Limit length
}
```

### 4. Audit Logging

```typescript
async function auditLog(event: {
  userId: string;
  action: string;
  resource: string;
  success: boolean;
}, env: Env) {
  await env.DB.prepare(`
    INSERT INTO audit_log (user_id, action, resource, success, timestamp)
    VALUES (?, ?, ?, ?, ?)
  `).bind(
    event.userId,
    event.action,
    event.resource,
    event.success,
    new Date().toISOString()
  ).run();
}
```

---

## Next Steps

1. **Start with a template** - Use `template-basic` for your first server
2. **Test locally** - Use `npm run dev` and curl/MCP Inspector
3. **Deploy to staging** - Test in a staging environment
4. **Security audit** - Use `@security-auditor` agent
5. **Deploy to production** - With monitoring enabled
6. **Iterate** - Add features based on usage patterns

## Resources

- [MCP Specification](https://modelcontextprotocol.io/)
- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [MCP SDK Documentation](https://github.com/modelcontextprotocol/typescript-sdk)
- [Example MCP Servers](https://github.com/topics/mcp-server)
