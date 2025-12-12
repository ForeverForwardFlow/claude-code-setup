#!/bin/bash
#
# Claude Code Setup - Automated Installation Script
#
# Usage: ./install.sh
#
# This script copies the configuration files to ~/.claude/
# Run this after cloning the repository.
#

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "🚀 Claude Code Power User Setup"
echo "================================"
echo ""

# Check if Claude Code is installed
if ! command -v claude &> /dev/null; then
    echo "❌ Claude Code CLI not found!"
    echo ""
    echo "Install it with:"
    echo "  npm install -g @anthropic-ai/claude-code"
    echo ""
    exit 1
fi

CLAUDE_VERSION=$(claude --version)
echo "✅ Claude Code detected: $CLAUDE_VERSION"

# Create directories
echo ""
echo "📁 Creating directories..."
mkdir -p ~/.claude/agents

# Install settings (merge if exists)
echo "⚙️  Installing settings..."
if [ -f ~/.claude/settings.json ]; then
    echo "   Existing settings.json found - backing up to settings.json.backup"
    cp ~/.claude/settings.json ~/.claude/settings.json.backup
fi
cp "$SCRIPT_DIR/config/settings.json" ~/.claude/settings.json
echo "   ✅ Settings installed"

# Install agents
echo "🤖 Installing custom agents..."
for agent in "$SCRIPT_DIR/agents/"*.md; do
    filename=$(basename "$agent")
    cp "$agent" ~/.claude/agents/
    echo "   ✅ Installed $filename"
done

# Verify installation
echo ""
echo "🔍 Verifying installation..."
echo ""

echo "Settings:"
cat ~/.claude/settings.json
echo ""

echo "Agents installed:"
ls -la ~/.claude/agents/

echo ""
echo "================================"
echo "✅ Installation complete!"
echo ""
echo "Next steps:"
echo "1. Restart Claude Code for settings to take effect"
echo "2. Run 'claude' and type '/help' to see available commands"
echo "3. Consider setting up MCP servers for external integrations"
echo ""
