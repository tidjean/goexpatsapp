// WebSocket Configuration for WeChat MiniProgram
// 
// ⚠️ IMPORTANT: Update ngrokHost with YOUR current ngrok URL
// Run: ngrok http 8080
// Then copy the URL and paste it below

const dev = true
const sub = (dev) ? 'apidev' : 'www'
const local = false;

let urlApi = "https://" + sub + ".goexpats.com/api/";
let urlMedias = "https://"+ sub +".goexpats.com/api/medias/";
if (dev) {
    urlMedias = "https://dev.goexpats.com/medias/";
}
if (local) {
    urlApi = "http://localhost:8002/api/";
    urlMedias = "https://dev.goexpats.com/medias/";
}
export let conf = {
    "appId": "wx57d2f234802d3fda",
    "urlApi": urlApi,
    "mediasUrl": urlMedias,
    "development": dev,
    "support": 7972,
    "version": "6.0.0",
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

export function getWebSocketConfig(isDev: boolean = dev) {
    return {
        wsScheme: isDev ? 'ws' : 'wss',
        wsHost: isDev ? 'localhost' : 'api_dev.goexpats.com',
        wsPort: isDev ? 8080 : 443,
        wsAppKey: 'goexpats-miniapp'
    }
}
