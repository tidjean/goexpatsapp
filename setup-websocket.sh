#!/bin/bash

# WebSocket Setup Helper Script
# This script helps set up ngrok and start all services

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== WebSocket Setup Helper ===${NC}\n"

# Check if ngrok is installed
echo -e "${YELLOW}Checking for ngrok...${NC}"
if ! command -v ngrok &> /dev/null; then
    echo -e "${RED}❌ ngrok is not installed${NC}"
    echo -e "${YELLOW}Install it with: brew install ngrok${NC}"
    exit 1
fi
echo -e "${GREEN}✓ ngrok found${NC}\n"

# Check if PHP is installed
echo -e "${YELLOW}Checking for PHP...${NC}"
if ! command -v php &> /dev/null; then
    echo -e "${RED}❌ PHP is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ PHP found${NC}\n"

# Get ngrok URL
echo -e "${YELLOW}Starting ngrok tunnel...${NC}"
echo -e "${YELLOW}Once started, copy the HTTPS URL and paste it below${NC}"
echo -e "${YELLOW}Example: https://abc123def456.ngrok.io${NC}\n"

# Start ngrok in background and wait for it to start
ngrok http 8080 > /tmp/ngrok.log 2>&1 &
NGROK_PID=$!
sleep 3

# Try to get ngrok URL from the log
NGROK_URL=$(grep -oP 'Forwarding\s+https://\K[^/]+' /tmp/ngrok.log 2>/dev/null | head -1)

if [ -z "$NGROK_URL" ]; then
    echo -e "${YELLOW}Ngrok started (PID: $NGROK_PID)${NC}"
    echo -e "${YELLOW}Please open another terminal and run: ngrok http 8080${NC}"
    echo -e "${YELLOW}Then come back and enter the ngrok URL${NC}"
    read -p "Enter ngrok URL (e.g., abc123def456.ngrok.io): " NGROK_URL
    read -p "Press ENTER when ngrok is ready: "
else
    echo -e "${GREEN}✓ ngrok URL detected: $NGROK_URL${NC}\n"
fi

# Update wsConfig.ts
echo -e "${YELLOW}Updating wsConfig.ts...${NC}"
WS_CONFIG_FILE="/Users/tidjean/Documents/work/goexpatsapp/config/wsConfig.ts"

if [ -f "$WS_CONFIG_FILE" ]; then
    # Backup original
    cp "$WS_CONFIG_FILE" "$WS_CONFIG_FILE.backup"
    
    # Update the file
    sed -i '' "s/wsHost: '[^']*'/wsHost: '$NGROK_URL'/g" "$WS_CONFIG_FILE"
    echo -e "${GREEN}✓ Updated wsConfig.ts with ngrok URL: $NGROK_URL${NC}\n"
else
    echo -e "${RED}❌ wsConfig.ts not found at $WS_CONFIG_FILE${NC}"
    exit 1
fi

# Start Laravel services
echo -e "${YELLOW}Ready to start services?${NC}"
echo -e "${YELLOW}This will open new terminal tabs${NC}"
read -p "Press ENTER to continue..."

API_PATH="/Users/tidjean/Documents/work/goexpatsapi"
APP_PATH="/Users/tidjean/Documents/work/goexpatsapp"

# Open Terminal tabs (macOS specific)
osascript <<EOF
tell application "Terminal"
    -- Laravel API
    do script "cd $API_PATH && echo 'Starting Laravel API on :8000' && php artisan serve --port=8000"
    delay 2
    
    -- Reverb WebSocket
    do script "cd $API_PATH && echo 'Starting Reverb WebSocket on :8080' && php artisan reverb:start --host=0.0.0.0 --port=8080"
    delay 2
    
    -- Build MiniProgram
    do script "cd $APP_PATH && echo 'Building MiniProgram...' && npm run build"
    
    -- Instructions
    do script "echo '
${GREEN}=== Setup Complete ===${NC}

${YELLOW}Next steps:${NC}
1. ✓ ngrok running (tunnel to http://localhost:8080)
2. ✓ Laravel API running on :8000
3. ✓ Reverb WebSocket running on :8080
4. ✓ MiniProgram built

${YELLOW}To test:${NC}
1. Open WeChat DevTools
2. File → Open → $APP_PATH
3. Click Build
4. Check Console for: ${GREEN}✅ WebSocket connected successfully${NC}

${YELLOW}Configuration:${NC}
- WebSocket URL: wss://$NGROK_URL:443/app
- Config file: $WS_CONFIG_FILE

${YELLOW}Keep all terminals running in background${NC}
Press Ctrl+C in any terminal to stop the service
'"
end tell
EOF

echo -e "${GREEN}✓ Services started in new terminal tabs${NC}"
echo -e "${BLUE}=== Setup Complete ===${NC}\n"
echo -e "${YELLOW}Services running:${NC}"
echo -e "  • ngrok tunnel: ${GREEN}http://localhost:8080 → wss://$NGROK_URL:443${NC}"
echo -e "  • Laravel API: ${GREEN}http://127.0.0.1:8000${NC}"
echo -e "  • Reverb: ${GREEN}0.0.0.0:8080${NC}"
echo -e "  • MiniProgram: ${GREEN}Ready in WeChat DevTools${NC}\n"

echo -e "${YELLOW}Monitor ngrok traffic:${NC}"
echo -e "  ${BLUE}open http://127.0.0.1:4040${NC}\n"

echo -e "${GREEN}✅ Ready! Open WeChat DevTools and test${NC}"
