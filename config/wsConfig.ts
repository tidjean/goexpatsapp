// WebSocket Configuration for WeChat MiniProgram
// 
// ⚠️ IMPORTANT: Update ngrokHost with YOUR current ngrok URL
// Run: ngrok http 8080
// Then copy the URL and paste it below

const dev = true
const sub = (dev) ? 'dev' : 'www'
export var conf = {
    "appId": "wx57d2f234802d3fda",
    "urlApi": "http://127.0.0.1:8000/api/",
    "mediasUrl": "https://" + sub + ".goexpats.com/medias/",
    "imagePath": "medias/",
    "development": dev,
    "support": 7972,
    "version": "5.8.15",
    "subscription": {
        "accept": "uEtZ4sTG1piGmC5LoDESjNQ5Ap2PcKKyPJG1lvn8YJM",
        "reject": "6g2nuqtmnbXNQ4kJGtKVuVKM8NV2mjsmZ9yaBz-xI7g",
        "accept_comment": "fyzLcNHbdGKHFh-PA6p6RtXk4doDWGb3N4rSTswUx4U",
        "reject_comment": "mCahO1TH3s3GbCxJNH9hw3tEI6-AtgHpgVHcnqMB8MM",
        "swap": "hB3fDeqLuiROdHPv-6N3zJfbech2M6TeO6o1iXwZfKU",
        "message": "6fKkw1qMxi3RlITAin29ZgoOABAFeY6n_-VR761LYWc",
        "comment_received": "xmZ4DY2_FFHgBPxEftOd03MfNyHxiEigZvmbPaCE2TU",
        "charity_sold": "y2YWvWqssuM9dThQdHJy_gVFNWWarsfpyiUqDvjL-YQ"
    }
}

// Development configuration (with localtunnel - no auth required!)
export const wsConfigDev = {
    wsScheme: 'wss',                              // Secure WebSocket (required for tunnels)
    wsHost: 'goexpats-ws-tidjean.loca.lt',        // ✅ Localtunnel URL
    wsPort: 443,                                  // Standard HTTPS port
    wsAppKey: 'dokbi6xvel0vynj6gh3f'              // ✅ Reverb App Key
};

// Production configuration (actual domain)
export const wsConfigProd = {
    wsScheme: 'wss',                              // Secure WebSocket
    wsHost: 'api.yourdomain.com',                 // ✏️ UPDATE WITH YOUR DOMAIN
    wsPort: 443,                                  // Standard HTTPS port
    wsAppKey: 'dokbi6xvel0vynj6gh3f'              // ✅ Reverb App Key
};

/**
 * Get WebSocket configuration based on environment
 * 
 * Usage in app.ts:
 * import { getWebSocketConfig } from './config/wsConfig';
 * 
 * const wsConfig = getWebSocketConfig();
 * this.globalData.wsScheme = wsConfig.wsScheme;
 * this.globalData.wsHost = wsConfig.wsHost;
 * this.globalData.wsPort = wsConfig.wsPort;
 * 
 * @param isDev - If true, use dev config; if false, use prod config (defaults to dev)
 */
export function getWebSocketConfig(isDev: boolean = true) {
    if (isDev) {
        console.log('[Config] Using DEVELOPMENT WebSocket config (ngrok)');
        return wsConfigDev;
    } else {
        console.log('[Config] Using PRODUCTION WebSocket config');
        return wsConfigProd;
    }
}

/**
 * How to setup ngrok for local development:
 * 
 * 1. Install ngrok:
 *    brew install ngrok
 * 
 * 2. Start ngrok tunnel:
 *    ngrok http 8080
 * 
 * 3. Copy the HTTPS URL from ngrok output:
 *    Forwarding https://abc123def456.ngrok.io -> http://localhost:8080
 * 
 * 4. Update wsConfigDev above:
 *    wsHost: 'abc123def456.ngrok.io'
 * 
 * 5. Build MiniProgram:
 *    npm run build
 * 
 * 6. Open in WeChat DevTools and check console
 */
