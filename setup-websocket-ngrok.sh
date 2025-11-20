#!/bin/bash

##############################################################################
#  WebSocket Setup Script for WeChat MiniProgram + Laravel Reverb + ngrok   #
#                                                                            #
#  This script automates the entire setup process:                          #
#  1. Check if services are running                                         #
#  2. Install ngrok if needed                                               #
#  3. Start ngrok tunnel                                                    #
#  4. Get ngrok URL and update configuration                                #
#  5. Build MiniProgram                                                     #
#  6. Display success summary                                               #
#                                                                            #
##############################################################################

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Paths
GOEXPATS_APP="/Users/tidjean/Documents/work/goexpatsapp"
GOEXPATS_API="/Users/tidjean/Documents/work/goexpatsapi"
WS_CONFIG="$GOEXPATS_APP/config/wsConfig.ts"

##############################################################################
# Helper Functions
##############################################################################

echo_header() {
    echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${CYAN}  $1${NC}"
    echo -e "${CYAN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

echo_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

echo_error() {
    echo -e "${RED}✗ $1${NC}"
}

echo_warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

echo_info() {
    echo -e "${BLUE}ℹ $1${NC}"
}

##############################################################################
# Check Prerequisites
##############################################################################

echo_header "🔍 Checking Prerequisites"

# Check if Laravel API is running
if lsof -i :8000 > /dev/null 2>&1; then
    echo_success "Laravel API running on :8000"
else
    echo_warning "Laravel API NOT running on :8000"
    echo_info "Start it with: cd $GOEXPATS_API && php artisan serve --port=8000"
fi

# Check if Reverb is running
if lsof -i :8080 > /dev/null 2>&1; then
    echo_success "Reverb WebSocket running on :8080"
else
    echo_warning "Reverb NOT running on :8080"
    echo_info "Start it with: cd $GOEXPATS_API && php artisan reverb:start --host=0.0.0.0 --port=8080"
fi

# Check ngrok
if command -v ngrok &> /dev/null; then
    echo_success "ngrok is installed"
else
    echo_warning "ngrok NOT installed"
    echo_info "Installing ngrok..."
    brew install ngrok/ngrok/ngrok || {
        echo_error "Failed to install ngrok. Please install manually:"
        echo_info "brew install ngrok/ngrok/ngrok"
        exit 1
    }
    echo_success "ngrok installed successfully"
fi

##############################################################################
# Start ngrok
##############################################################################

echo_header "🌐 Starting ngrok Tunnel"

echo_info "Starting: ngrok http 8080"

# Start ngrok in background and capture output
NGROK_OUTPUT=$(ngrok http 8080 --log=stdout 2>&1 &)
NGROK_PID=$!

# Wait for ngrok to start and get the URL
sleep 3

# Get ngrok URL from API
NGROK_URL=$(curl -s http://127.0.0.1:4040/api/tunnels | grep -o '"public_url":"[^"]*"' | head -1 | cut -d'"' -f4 | sed 's/^https:\/\///' | sed 's/:443//')

if [ -z "$NGROK_URL" ]; then
    echo_error "Failed to get ngrok URL"
    echo_info "Make sure ngrok is running and try again"
    kill $NGROK_PID 2>/dev/null || true
    exit 1
fi

echo_success "ngrok tunnel started"
echo_info "Tunnel URL: https://$NGROK_URL"
echo_info "ngrok Dashboard: http://127.0.0.1:4040"

##############################################################################
# Update Configuration
##############################################################################

echo_header "⚙️ Updating Configuration"

if [ ! -f "$WS_CONFIG" ]; then
    echo_error "Configuration file not found: $WS_CONFIG"
    kill $NGROK_PID 2>/dev/null || true
    exit 1
fi

# Backup the file
cp "$WS_CONFIG" "$WS_CONFIG.backup"
echo_success "Created backup: $WS_CONFIG.backup"

# Update ngrok URL in wsConfig.ts
sed -i '' "s/wsHost: '[^']*',  *\/\/ ✏️ UPDATE/wsHost: '$NGROK_URL',  \/\/ ✏️ UPDATED/" "$WS_CONFIG"

echo_success "Updated wsConfig.ts with ngrok URL: $NGROK_URL"

# Show updated configuration
echo_info "Configuration updated:"
grep -A 2 "wsHost:" "$WS_CONFIG" | head -3

##############################################################################
# Build MiniProgram
##############################################################################

echo_header "🔨 Building MiniProgram"

cd "$GOEXPATS_APP"

if [ ! -f "package.json" ]; then
    echo_error "package.json not found in $GOEXPATS_APP"
    kill $NGROK_PID 2>/dev/null || true
    exit 1
fi

echo_info "Running: npm run build"
npm run build 2>&1 | tail -20

if [ $? -eq 0 ]; then
    echo_success "MiniProgram built successfully"
else
    echo_error "Build failed"
    kill $NGROK_PID 2>/dev/null || true
    exit 1
fi

##############################################################################
# Success Summary
##############################################################################

echo_header "✅ Setup Complete!"

cat << EOF

${GREEN}═══════════════════════════════════════════════════════════${NC}
${GREEN}  WebSocket Configuration Complete${NC}
${GREEN}═══════════════════════════════════════════════════════════${NC}

${CYAN}ngrok Information:${NC}
  • Tunnel URL: ${GREEN}https://$NGROK_URL${NC}
  • Dashboard: ${BLUE}http://127.0.0.1:4040${NC}
  • Local: http://localhost:8080

${CYAN}Configuration Updated:${NC}
  • File: ${BLUE}$WS_CONFIG${NC}
  • wsHost: ${GREEN}$NGROK_URL${NC}
  • wsScheme: wss
  • wsPort: 443

${CYAN}Next Steps:${NC}
  1. Open WeChat DevTools
  2. Click "Build"
  3. Open Console tab
  4. Look for: ${GREEN}✓ WebSocket connected successfully${NC}
  5. Send test message - should work instantly!

${CYAN}Important:${NC}
  • Keep ngrok running (don't close this terminal)
  • MiniProgram build has been updated
  • ngrok URL may change if you restart

${CYAN}URLs for Testing:${NC}
  • API: https://$NGROK_URL/api/
  • WebSocket: wss://$NGROK_URL:443/app

${RED}⚠️  Keep these terminals running:${NC}
  1. Laravel API: ${BLUE}php artisan serve --port=8000${NC}
  2. Reverb: ${BLUE}php artisan reverb:start --host=0.0.0.0 --port=8080${NC}
  3. ngrok: ${BLUE}ngrok http 8080${NC} (this script manages it)

${GREEN}═══════════════════════════════════════════════════════════${NC}

EOF

echo_info "ngrok process ID: $NGROK_PID"
echo_info "To stop ngrok later: kill $NGROK_PID"
echo_info "Press Ctrl+C to stop all services"

# Keep script running to keep ngrok alive
wait

