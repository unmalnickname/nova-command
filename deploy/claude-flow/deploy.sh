#!/bin/bash
# ===========================================
# Claude-Flow VPS Deployment Script
# Nova Command AI Fleet Orchestration
# ===========================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${CYAN}"
echo "=========================================="
echo "  Claude-Flow Deployment for Nova Command"
echo "=========================================="
echo -e "${NC}"

# Configuration
VPS_HOST="hostinger"
VPS_USER="nova"
REMOTE_DIR="/home/nova/.claude-flow"
LOCAL_DIR="$(dirname "$0")"

# Check for Together API key
if [ -z "$TOGETHER_API_KEY" ]; then
    echo -e "${YELLOW}Warning: TOGETHER_API_KEY not set${NC}"
    echo "You can set it via Doppler or export it manually"
fi

# Step 1: Create remote directories
echo -e "${GREEN}[1/6] Creating remote directories...${NC}"
ssh "$VPS_HOST" "mkdir -p $REMOTE_DIR/{data,logs}"

# Step 2: Copy configuration files
echo -e "${GREEN}[2/6] Copying configuration files...${NC}"
scp "$LOCAL_DIR/.env.claude-flow" "$VPS_HOST:$REMOTE_DIR/.env.claude-flow"
scp "$LOCAL_DIR/claude-flow.config.json" "$VPS_HOST:$REMOTE_DIR/claude-flow.config.json"

# Step 3: Copy and install systemd service
echo -e "${GREEN}[3/6] Installing systemd service...${NC}"
scp "$LOCAL_DIR/claude-flow.service" "$VPS_HOST:/tmp/claude-flow.service"
ssh "$VPS_HOST" "sudo mv /tmp/claude-flow.service /etc/systemd/system/claude-flow.service"
ssh "$VPS_HOST" "sudo systemctl daemon-reload"

# Step 4: Install claude-flow on VPS
echo -e "${GREEN}[4/6] Installing claude-flow...${NC}"
ssh "$VPS_HOST" << 'INSTALL_SCRIPT'
# Ensure npm global directory exists
mkdir -p ~/.npm-global
npm config set prefix '~/.npm-global'

# Add to PATH if not already
if ! grep -q 'npm-global' ~/.bashrc; then
    echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.bashrc
fi
export PATH=~/.npm-global/bin:$PATH

# Install claude-flow v3 alpha
npm install -g claude-flow@v3alpha
INSTALL_SCRIPT

# Step 5: Set up Doppler secrets (optional)
echo -e "${GREEN}[5/6] Configuring secrets...${NC}"
ssh "$VPS_HOST" << 'SECRETS_SCRIPT'
# Check if Doppler is installed
if command -v doppler &> /dev/null; then
    echo "Doppler found. Syncing secrets..."
    cd ~/.claude-flow
    doppler secrets download --project novaops-vps --config prd --no-file --format env > .env.secrets
    echo "Secrets synced from Doppler"
else
    echo "Doppler not installed. Using local .env file"
    echo "Add TOGETHER_API_KEY to .env.claude-flow manually"
fi
SECRETS_SCRIPT

# Step 6: Start the service
echo -e "${GREEN}[6/6] Starting claude-flow service...${NC}"
ssh "$VPS_HOST" << 'START_SCRIPT'
sudo systemctl enable claude-flow
sudo systemctl restart claude-flow
sleep 3
sudo systemctl status claude-flow --no-pager
START_SCRIPT

echo ""
echo -e "${GREEN}=========================================="
echo "  Deployment Complete!"
echo "==========================================${NC}"
echo ""
echo "Commands:"
echo "  ssh $VPS_HOST 'sudo systemctl status claude-flow'  # Check status"
echo "  ssh $VPS_HOST 'sudo journalctl -u claude-flow -f'  # View logs"
echo "  ssh $VPS_HOST 'sudo systemctl restart claude-flow' # Restart"
echo ""
echo "MCP Server: http://127.0.0.1:3100 (on VPS)"
echo ""
