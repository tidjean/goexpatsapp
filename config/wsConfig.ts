// WebSocket Configuration for WeChat MiniProgram
// 
// ⚠️ IMPORTANT: Update ngrokHost with YOUR current ngrok URL
// Run: ngrok http 8080
// Then copy the URL and paste it below

const dev = true
const sub = (dev) ? 'apidev' : 'www'
const local = false ;

let urlApi = "https://" + sub + ".goexpats.com/api/";
let urlMedias = "https://"+ sub +".goexpats.com/api/medias/";
if (dev) {
    urlMedias = "https://dev.goexpats.com/medias/";
}
if (local) {
    urlApi = "http://localhost:9090/api/";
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

export let urls = {
    // External WeChat and info pages
    "voice-tianjin-laura": "https://mp.weixin.qq.com/s/v3eSytJ9VTD5_9L68BgWEg",
    "summer-parks": "https://mp.weixin.qq.com/s/GElPYapT08OU6CrZKJ64jQ",
    "summer-terraces": "https://mp.weixin.qq.com/s/qRNs-S1PSbo0qu1DvNSzLw",
    "furnital-catalogue": "https://mp.weixin.qq.com/s/eDzZCvjiDt1hL69XE8eBPw",

    // Simple placeholders / internal paths
    "tickets-terms": "/",
    "tickets-terms-promo": "/",
    "promo-explain": "/",
    "ticket-explain": "/",

    // OLGRUS / OLGEN
    "olgrus": "https://mp.weixin.qq.com/s?__biz=MzIzOTEyNjMyNQ==&mid=2247488404&idx=2&sn=b7f95f84feab2fc8373c7669f49be349&chksm=e92f81cede5808d825c492771238d35493f09c68f012a59f021c07f38cf997ae552ee2f1d413#rd",
    "olgen": "https://mp.weixin.qq.com/s?__biz=MzIzOTEyNjMyNQ==&mid=2247488404&idx=1&sn=da909fb437332cc64107b88dfa29b685&chksm=e92f81cede5808d89ae5d3c5849a5f3aea7eb01c2356d896bd95bc08297a5b31056761f727b6#rd",

    // Payment notification redirects (map to internal endpoints)
    "noticePaySell": "/api/classified/notify",
    "noticePay": "/api/ticket/notify",
    "noticePayAds": "/api/gallery/notify",
    "noticePayPromo": "/api/promo/notify",
    "noticePayMembership": "/api/promo/notifyMember",

    // Other info pages
    "terms-and-conditions": "https://mp.weixin.qq.com/s/kjcXSCc1l8Mu2g5mFs90JA",
    "jian-ai": "https://mp.weixin.qq.com/s/krchdntD5nNqQH4FNRw6JQ",
    "lifeline": "https://mp.weixin.qq.com/s/kn0ibrG-4Yxw4Hud_WKjSA",
    "cathay": "https://mp.weixin.qq.com/s/50Z8nVj67mLp3CglQB36_w",
    "introduce-charity": "https://mp.weixin.qq.com/s/Ekax1dAgHPJ43tQ62Cz03g",
    "charity-policies": "https://mp.weixin.qq.com/s/H5HAqUA9Qm9nmsQ-EZ7p-g",
    "sell-buy-with-heart": "https://mp.weixin.qq.com/s/sB3k7X3G1U1yL79AAzW51w",

    // WeChat groups (global + cities)
    "wechat-groups": "https://www.baidu.com",
    "wechat-groups-tianjin": "https://mp.weixin.qq.com/s/7_kCwQSUViYJNbQZlHHMmA",
    "wechat-groups-xian": "https://mp.weixin.qq.com/s/8a5v3hE1iEXpxVxLIu2r6Q",
    "wechat-groups-nanning": "https://mp.weixin.qq.com/s/JxTbTU7XTpFMrANN6LUR1Q",
    "wechat-groups-qingdao": "https://mp.weixin.qq.com/s/VstJptBfDeJdhgS4U7sP9Q",
    "wechat-groups-changsha": "https://mp.weixin.qq.com/s/tNEidkXEsLGU0gZPz1RUlA",
    "wechat-groups-rules": "https://mp.weixin.qq.com/s/I5o36rWX0I-qZ9fketpwBg",

    // Mike pages
    "mike": "https://www.baidu.com",
    "mike-tianjin": "https://mp.weixin.qq.com/s/7_kCwQSUViYJNbQZlHHMmA",
    "mike-xian": "https://mp.weixin.qq.com/s/8a5v3hE1iEXpxVxLIu2r6Q",
    "mike-qingdao": "https://mp.weixin.qq.com/s/eTYHuihRTRfDOiLm4_uE1Q",
    "mike-nanning": "https://mp.weixin.qq.com/s/q6j45sQy0Y5JHbNV91xIdA",
    "mike-changsha": "https://mp.weixin.qq.com/s/UJ2Ya8xrowuTd3G_dXOVsw",

    // Cities / follow / fellow
    "go-cities": "https://mp.weixin.qq.com/s/yts2rjViZ_Q0Vp4xrG1PnQ",
    "follow-us": "https://mp.weixin.qq.com/s/PnWuqukY3rlaZhz5kXKwyA",
    "follow-us-tianjin": "https://mp.weixin.qq.com/s/Xc-SQIK7n1Hjw4K-sBWtWg",
    "follow-us-xian": "https://mp.weixin.qq.com/s/9udDHUYWxGrdYFd7UEy5gw",
    "follow-us-nanning": "https://mp.weixin.qq.com/s/6d5gCDwRkbBnnDp9Q3HRpw",
    "follow-us-qingdao": "https://mp.weixin.qq.com/s/XK0PONsJulme9RZ1a9DaDg",
    "follow-us-changsha": "https://mp.weixin.qq.com/s/Rn5AY2hjhmgYHi6YyFN88g",

    "fellowOa": "https://mp.weixin.qq.com/s/Rn5AY2hjhmgYHi6YyFN88g",
    "wechat-online-fair": "weixin://dl/business/?t=pdC5sje14lu"
}
