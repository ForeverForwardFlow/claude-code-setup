/**
 * Basic MCP Server on Cloudflare Workers
 *
 * Implements the Model Context Protocol (MCP) for Claude Code integration.
 * Deploy this to Cloudflare Workers for serverless MCP server hosting.
 */

interface Env {
  ENVIRONMENT?: string;
  LOG_LEVEL?: string;
  API_KEY?: string;
  // Add your KV/D1 bindings here
  // MCP_CACHE?: KVNamespace;
  // DB?: D1Database;
}

/**
 * MCP Protocol Types
 */
interface MCPTool {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, any>;
    required?: string[];
  };
}

interface MCPResource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

interface MCPToolCall {
  method: string;
  params: {
    name: string;
    arguments?: Record<string, any>;
  };
}

interface MCPResponse {
  content: Array<{
    type: string;
    text?: string;
    resource?: any;
  }>;
  isError?: boolean;
}

/**
 * Define your MCP tools
 */
const tools: MCPTool[] = [
  {
    name: "get_current_time",
    description: "Get the current server time in ISO format",
    inputSchema: {
      type: "object",
      properties: {
        timezone: {
          type: "string",
          description: "Optional timezone (e.g., 'America/New_York')",
        },
      },
    },
  },
  {
    name: "echo",
    description: "Echo back the provided message",
    inputSchema: {
      type: "object",
      properties: {
        message: {
          type: "string",
          description: "Message to echo back",
        },
      },
      required: ["message"],
    },
  },
];

/**
 * Define your MCP resources
 */
const resources: MCPResource[] = [
  {
    uri: "worker://status",
    name: "Worker Status",
    description: "Current status of this Cloudflare Worker",
    mimeType: "application/json",
  },
];

/**
 * Tool implementation handlers
 */
async function handleToolCall(toolName: string, args: Record<string, any>, env: Env): Promise<MCPResponse> {
  switch (toolName) {
    case "get_current_time":
      const now = new Date();
      const timezone = args.timezone || "UTC";
      return {
        content: [{
          type: "text",
          text: `Current time: ${now.toISOString()} (${timezone})`,
        }],
      };

    case "echo":
      return {
        content: [{
          type: "text",
          text: args.message || "No message provided",
        }],
      };

    default:
      return {
        isError: true,
        content: [{
          type: "text",
          text: `Unknown tool: ${toolName}`,
        }],
      };
  }
}

/**
 * Resource handler
 */
async function handleResourceRead(uri: string, env: Env): Promise<any> {
  if (uri === "worker://status") {
    return {
      status: "running",
      environment: env.ENVIRONMENT || "unknown",
      timestamp: new Date().toISOString(),
      tools: tools.length,
      resources: resources.length,
    };
  }

  throw new Error(`Unknown resource: ${uri}`);
}

/**
 * Main request handler
 */
export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    // Handle CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // MCP Protocol endpoints
      if (url.pathname === "/mcp/list-tools" && request.method === "GET") {
        return new Response(JSON.stringify({ tools }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (url.pathname === "/mcp/list-resources" && request.method === "GET") {
        return new Response(JSON.stringify({ resources }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (url.pathname === "/mcp/call-tool" && request.method === "POST") {
        const body = await request.json() as MCPToolCall;
        const result = await handleToolCall(
          body.params.name,
          body.params.arguments || {},
          env
        );

        return new Response(JSON.stringify(result), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (url.pathname === "/mcp/read-resource" && request.method === "POST") {
        const body = await request.json() as { params: { uri: string } };
        const result = await handleResourceRead(body.params.uri, env);

        return new Response(JSON.stringify({
          content: [{
            type: "resource",
            resource: result,
          }],
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Health check
      if (url.pathname === "/health") {
        return new Response(JSON.stringify({
          status: "healthy",
          mcp_version: "1.0",
          tools: tools.length,
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Root endpoint - MCP server info
      if (url.pathname === "/") {
        return new Response(JSON.stringify({
          name: "MCP Basic Server",
          version: "1.0.0",
          protocol: "mcp/1.0",
          endpoints: {
            tools: "/mcp/list-tools",
            resources: "/mcp/list-resources",
            callTool: "/mcp/call-tool",
            readResource: "/mcp/read-resource",
            health: "/health",
          },
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response("Not Found", { status: 404, headers: corsHeaders });

    } catch (error) {
      console.error("MCP Error:", error);
      return new Response(JSON.stringify({
        isError: true,
        content: [{
          type: "text",
          text: `Server error: ${error instanceof Error ? error.message : "Unknown error"}`,
        }],
      }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  },
};
