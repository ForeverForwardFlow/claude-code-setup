# Claude Code Setup Automation Prompt

You are setting up Claude Code for a developer. Follow these steps exactly:

## Step 1: Verify Claude Code Installation

First, verify Claude Code is installed:

```bash
claude --version
```

If not installed, inform the user they need to run:
```bash
npm install -g @anthropic-ai/claude-code
```

## Step 2: Create Required Directories

Create the Claude configuration directories if they don't exist:

```bash
mkdir -p ~/.claude/agents
```

## Step 3: Install Global Settings

Copy the settings file to enable extended thinking and auto-approve web tools:

```bash
cp config/settings.json ~/.claude/settings.json
```

After copying, read back the file to verify it was installed correctly.

## Step 4: Install Custom Agents

Copy all agent files from the agents/ directory:

```bash
cp agents/architect.md ~/.claude/agents/
cp agents/code-reviewer.md ~/.claude/agents/
cp agents/docs-writer.md ~/.claude/agents/
cp agents/implementer.md ~/.claude/agents/
cp agents/security-auditor.md ~/.claude/agents/
cp agents/test-engineer.md ~/.claude/agents/
```

## Step 5: Verify Installation

List installed agents to confirm:

```bash
ls -la ~/.claude/agents/
```

Read the settings file to confirm:

```bash
cat ~/.claude/settings.json
```

## Step 6: Report Results

After completing all steps, provide a summary:

1. Confirm settings.json was installed with:
   - `alwaysThinkingEnabled: true`
   - `WebFetch` and `WebSearch` auto-approved

2. List the 6 agents installed:
   - architect (Opus - planning)
   - code-reviewer (Opus - review)
   - docs-writer (Haiku - documentation)
   - implementer (Sonnet - coding)
   - security-auditor (Opus - security)
   - test-engineer (Sonnet - testing)

3. Remind the user to:
   - Restart Claude Code for settings to take effect
   - Consider setting up MCP servers for external integrations (Jira, GitLab, AWS, etc.)
   - Run `/help` to see available commands

## Important Notes

- Do NOT modify existing settings.json if it exists - merge the settings instead
- Ensure all file permissions are readable (644 for files, 755 for directories)
- If any step fails, report the error and suggest manual remediation

---

**Execute these steps now.**
