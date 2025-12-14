# Development Framework for Claude Code Power Users

This framework provides a structured approach to development, testing, and deployment with Claude Code and MCP servers.

## Philosophy

- **Agent-First Development**: Let specialized agents handle what they do best
- **MCP-Enabled Workflows**: External integrations via serverless MCP servers
- **Test-Driven Iteration**: Build, test, refine with automated validation
- **Documentation as Code**: Keep docs synchronized with implementation

## Development Workflow

### 1. Planning Phase

**When**: Starting any non-trivial feature or significant refactor

**Agent**: `architect`

**Process**:
```bash
# Start Claude Code
claude

# Invoke architect agent (automatic in Claude Code)
# Or manually describe your task
@architect "Plan implementation of [feature]"
```

**Outputs**:
- System design document
- File structure plan
- Implementation steps
- Risk assessment

**Tools**:
- Use `/model opus` for complex architectural decisions
- Reference existing code with `@src/path/to/file.ts`

---

### 2. Implementation Phase

**When**: After planning approval

**Agent**: `implementer`

**Process**:
```bash
# Implement based on architect's plan
@implementer "Implement step 1: [specific task]"

# For each file
1. Read existing code first
2. Follow established patterns
3. Write focused, minimal code
4. Add inline comments only where non-obvious
```

**Best Practices**:
- **One commit per logical unit** - Easier to review and revert
- **Test as you go** - Don't wait until the end
- **Incremental deployment** - Ship small, ship often

**Tools**:
- `/compact` - Compress conversation to save context
- Background processes - Run dev server while coding

---

### 3. Testing Phase

**When**: After each implementation step

**Agent**: `test-engineer`

**Process**:
```bash
@test-engineer "Write tests for [component]"

# Test types to request:
- Unit tests (individual functions)
- Integration tests (component interactions)
- E2E tests (user workflows)
```

**Coverage Goals**:
- Critical paths: 100%
- Business logic: 90%+
- UI components: 70%+
- Utility functions: 80%+

**Automation**:
```bash
# Run tests in background
npm test -- --watch &

# Claude monitors output and suggests fixes
```

---

### 4. Code Review Phase

**When**: Before committing to main/merging PR

**Agent**: `code-reviewer`

**Process**:
```bash
# Review recent changes
@code-reviewer "Review changes in [file or feature]"

# Or review staged changes
git diff --staged | claude review
```

**Review Checklist**:
- [ ] Follows project patterns
- [ ] No security vulnerabilities
- [ ] Proper error handling
- [ ] Performance considerations addressed
- [ ] Tests cover new code
- [ ] Documentation updated

---

### 5. Security Audit Phase

**When**: Before production deployment or when handling sensitive data

**Agent**: `security-auditor`

**Process**:
```bash
@security-auditor "Audit [feature] for security issues"
```

**Focus Areas**:
- Input validation
- Authentication/authorization
- Data encryption
- API security
- Dependency vulnerabilities
- Environment variable safety

---

### 6. Documentation Phase

**When**: After implementation, before final commit

**Agent**: `docs-writer`

**Process**:
```bash
@docs-writer "Document the [feature] for developers"
```

**Documentation Types**:
- **README.md** - Project overview, setup, usage
- **API.md** - API endpoints, parameters, examples
- **ARCHITECTURE.md** - System design, data flow
- **CONTRIBUTING.md** - Development guidelines
- **Inline docs** - JSDoc/TypeDoc comments for public APIs

---

## MCP Integration Patterns

### Pattern 1: GitHub Workflow Automation

**Use Case**: Automate PR creation, issue management, CI/CD monitoring

**MCP Server**: `github` (remote)

**Workflow**:
```bash
# Claude automatically uses GitHub MCP when you mention:
"Create a PR for this feature"
"Check CI status for PR #123"
"List open issues tagged 'bug'"
```

**Configuration**:
```json
{
  "mcpServers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/"
    }
  }
}
```

---

### Pattern 2: External API Integration

**Use Case**: Integrate with third-party services (Stripe, Twilio, analytics)

**MCP Server**: Custom Cloudflare Worker

**Development**:
```bash
# 1. Design with architect
@architect "Plan MCP server for Stripe integration"

# 2. Implement from template
cd mcp/cloudflare-workers/template-api
# Customize for your API

# 3. Test locally
npm run dev

# 4. Deploy
npm run deploy

# 5. Configure in Claude
# Add to ~/.claude.json
```

**Example Tool**:
```typescript
{
  name: "create_payment_intent",
  description: "Create a Stripe payment intent",
  inputSchema: {
    type: "object",
    properties: {
      amount: { type: "number" },
      currency: { type: "string" }
    }
  }
}
```

---

### Pattern 3: Database Operations

**Use Case**: Query, update, analyze database data

**MCP Server**: Cloudflare Worker + D1

**Workflow**:
```bash
# Claude can:
- Query database for debugging
- Generate migration scripts
- Analyze slow queries
- Seed test data
```

**Safety**:
- Read-only tools by default
- Explicit approval for writes
- Audit all modifications
- Sandbox for testing

---

### Pattern 4: Development Environment Management

**Use Case**: Manage containers, services, configs

**MCP Server**: `filesystem` (local)

**Capabilities**:
```bash
# Claude can safely:
- Read project files
- Write to approved directories
- Generate config files
- Scaffold new features
```

**Configuration**:
```json
{
  "filesystem": {
    "command": "npx",
    "args": [
      "-y",
      "@modelcontextprotocol/server-filesystem",
      "/your/project/path",
      "/tmp"
    ]
  }
}
```

---

## Testing Strategy

### Unit Testing
```bash
# Structure
tests/
├── unit/
│   ├── components/
│   ├── utils/
│   └── services/

# Command
npm run test:unit
```

### Integration Testing
```bash
# Structure
tests/
├── integration/
│   ├── api/
│   ├── database/
│   └── mcp-servers/

# Test MCP servers
cd mcp/cloudflare-workers/template-basic
npm test
```

### E2E Testing
```bash
# Structure
tests/
├── e2e/
│   ├── user-flows/
│   └── critical-paths/

# Tools: Playwright, Cypress
npm run test:e2e
```

---

## Deployment Pipeline

### 1. Local Development
```bash
# Start dev environment
npm run dev

# Claude monitors and suggests improvements
# Hot reload on changes
```

### 2. Staging Deployment
```bash
# Deploy MCP servers
cd mcp/cloudflare-workers/your-server
npm run deploy -- --env staging

# Deploy main app
npm run deploy:staging
```

### 3. Production Deployment
```bash
# Security audit first
@security-auditor "Final audit before production"

# Deploy MCP servers
cd mcp/cloudflare-workers/your-server
npm run deploy:prod

# Deploy main app
npm run deploy:prod
```

---

## Project Structure

Recommended structure for Claude Code projects:

```
your-project/
├── .claude/                    # Project-specific Claude config
│   ├── commands/              # Custom slash commands
│   ├── hooks/                 # Project hooks
│   └── agents/                # Project-specific agents (optional)
├── src/                       # Application code
├── tests/                     # Test files
├── docs/                      # Documentation
├── mcp/                       # MCP server implementations
│   ├── local-servers/         # npm-based MCP servers
│   └── cloudflare-workers/    # Cloudflare Worker MCP servers
├── .claude.json              # MCP configuration
├── package.json
└── README.md
```

---

## Best Practices

### 1. Use Extended Thinking
Your `~/.claude/settings.json` has `alwaysThinkingEnabled: true`. Let Claude think through complex problems.

### 2. Leverage Web Tools
Web fetch and search are auto-approved. Use them for:
- Latest framework documentation
- API references
- Error message lookup
- Best practice research

### 3. Minimize Context Usage
- Use `/compact` regularly
- Reference files with `@filename` instead of pasting
- Let agents explore instead of reading everything yourself

### 4. Commit Frequently
```bash
# Good commit flow
git add specific-file.ts
git commit -m "feat: add user authentication"

# Claude can help
"Create a commit for the authentication changes"
```

### 5. Use Background Processes
```bash
# Start dev server in background
npm run dev &

# Claude monitors logs while coding
# Catches errors immediately
```

### 6. Agent Specialization
Don't ask a single agent to do everything:
- **Planning** → architect
- **Coding** → implementer
- **Testing** → test-engineer
- **Review** → code-reviewer
- **Security** → security-auditor
- **Docs** → docs-writer

### 7. MCP Server Design
- **Single purpose** - One clear responsibility
- **Minimal tools** - 3-7 tools max per server
- **Good errors** - Actionable error messages for the AI
- **Idempotent** - Safe to retry operations
- **Well-documented** - Clear tool descriptions

---

## Common Workflows

### Adding a New Feature
```bash
1. @architect "Plan [feature]"
2. Review plan, ask questions
3. @implementer "Implement step 1: [task]"
4. @test-engineer "Write tests for [component]"
5. npm test
6. @code-reviewer "Review [feature]"
7. git commit
8. "Create PR for [feature]" (uses GitHub MCP)
```

### Debugging an Issue
```bash
1. Reproduce the bug
2. "Investigate why [behavior]"
3. Claude explores code, suggests fixes
4. @test-engineer "Add regression test for [bug]"
5. Verify fix works
6. git commit
```

### Deploying MCP Server
```bash
1. @architect "Design MCP server for [integration]"
2. cd mcp/cloudflare-workers/template-basic
3. Copy and customize
4. npm run dev (test locally)
5. @test-engineer "Write tests for MCP server"
6. @security-auditor "Audit MCP server"
7. npm run deploy:prod
8. Update ~/.claude.json
9. claude mcp get your-server (verify)
```

---

## Monitoring & Observability

### MCP Server Logs
```bash
# Cloudflare Workers
wrangler tail --env production

# Local servers
# Logs go to stderr, visible in Claude Code output
```

### Application Logs
```bash
# Real-time monitoring
npm run logs -- --follow

# Claude can analyze patterns
"Analyze error logs from the past hour"
```

### Performance
```bash
# Profile with Claude's help
"Profile the checkout flow and identify bottlenecks"

# Claude uses architecture knowledge to suggest optimizations
```

---

## Troubleshooting

### MCP Server Not Connecting
```bash
# Test endpoint
curl https://your-worker.workers.dev/health

# Check Claude config
cat ~/.claude.json

# Verify server listed
claude mcp list

# Get detailed info
claude mcp get your-server
```

### Agent Not Working as Expected
```bash
# Check agent is installed
ls ~/.claude/agents/

# Verify settings
cat ~/.claude/settings.json

# Restart Claude Code
```

### Context Window Full
```bash
# Compact conversation
/compact

# Or start fresh session with summary
/clear
# Summarize what was accomplished first
```

---

## Learning Resources

- **Claude Code Docs**: `/help` command
- **MCP Specification**: https://modelcontextprotocol.io/
- **Cloudflare Workers**: https://developers.cloudflare.com/workers/
- **Agent Best Practices**: See `agents/` directory for examples

---

## Next Steps

1. ✅ Install agents (already done via install.sh)
2. Configure MCP servers (`~/.claude.json`)
3. Set up your first Cloudflare Worker MCP server
4. Integrate GitHub MCP for workflow automation
5. Start using agents for your next feature

**Remember**: This framework is iterative. Adjust based on your team's needs and project requirements.
