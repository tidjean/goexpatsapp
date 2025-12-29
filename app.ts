import * as jConf from './config/wsConfig';
import * as l from "./services/languageService";
import * as userService from './services/userService';
import * as messageService from './services/messageService';
import normalizeMediaUrl from './utils/media';

//app.ts

// Canonicalize object by sorting keys recursively so JSON.stringify is deterministic
function sortKeysRecursive(obj: any): any {
    if (obj === null || typeof obj !== 'object') return obj;
    if (Array.isArray(obj)) {
        return obj.map(item => sortKeysRecursive(item));
    }
    const keys = Object.keys(obj).sort();
    const result: any = {};
    for (const k of keys) {
        result[k] = sortKeysRecursive(obj[k]);
    }
    return result;
}

// Hash function for translations - matches backend algorithm
function hashTranslations(translations: any): string {
    if (!translations || typeof translations !== 'object') {
        return '';
    }
    // Use a canonical JSON representation with sorted keys so the hash matches the server
    const canonical = sortKeysRecursive(translations);
    const jsonStr = JSON.stringify(canonical);
    // Use UTF-8 bytes so the hash matches the PHP implementation (which iterates bytes)
    // Use TextEncoder when available, otherwise fallback to a small UTF-8 encoder
    let bytes: Uint8Array;
    if (typeof ((globalThis as any).TextEncoder) !== 'undefined') {
        // TextEncoder exists in modern runtimes
        bytes = (new (globalThis as any).TextEncoder()).encode(jsonStr);
    } else {
        const b: number[] = [];
        for (let i = 0; i < jsonStr.length; i++) {
            let code = jsonStr.charCodeAt(i);
            if (code < 0x80) {
                b.push(code);
            } else if (code < 0x800) {
                b.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
            } else if (code >= 0xd800 && code <= 0xdbff) {
                // surrogate pair
                const high = code;
                const low = jsonStr.charCodeAt(++i);
                const codePoint = ((high - 0xd800) << 10) + (low - 0xdc00) + 0x10000;
                b.push(0xf0 | (codePoint >> 18), 0x80 | ((codePoint >> 12) & 0x3f), 0x80 | ((codePoint >> 6) & 0x3f), 0x80 | (codePoint & 0x3f));
            } else {
                b.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
            }
        }
        bytes = Uint8Array.from(b);
    }
    let hash = 0;
    for (let i = 0; i < bytes.length; i++) {
        const char = bytes[i];
        hash = ((hash << 5) - hash) + char;
        // Force signed 32-bit integer (matches PHP behavior)
        hash = hash | 0;
    }
    return Math.abs(hash).toString(16);
}

App<IAppOption>({
    globalData: {
        StatusBar: 0,
        Custom: {},
        CustomBar: 0,
        askUserFirst: false,
        userReady: false,
        apiQueue: [],
        urlApi: '',
        session: '',
        mediasUrl: '',
        askedLn: false,
        subscription: {},
        currentApi: '',
        support: '',
        // WebSocket configuration for Laravel Reverb (loaded from wsConfig)
        wsScheme: 'wss',      // Default, will be overridden by wsConfig
        wsHost: 'localhost',  // Default, will be overridden by wsConfig
        wsPort: 443,          // Default, will be overridden by wsConfig
        wsAppKey: ''          // Default, will be overridden by wsConfig
        ,
        // runtime helpers for deduping user/get calls
        userGetInFlight: false,
        userGetQueue: [] as any[],
        lnHashFetched: false,
        keyboardHeight: 0,
        keyboardHeightAt: 0,
    },

    onLaunch() {
        // Initialize WebSocket configuration from wsConfig
        // try {
        //     const isDev = typeof __DEV__ !== 'undefined' ? __DEV__ : true;
        //     const wsConfig = getWebSocketConfig(isDev);
        //     this.globalData.wsScheme = wsConfig.wsScheme;
        //     this.globalData.wsHost = wsConfig.wsHost;
        //     this.globalData.wsPort = wsConfig.wsPort;
        //     this.globalData.wsAppKey = wsConfig.wsAppKey;
        // } catch (error) {
        //     console.error('[App Launch] Failed to load WebSocket config:', error);
        // }
        //load the cloud
        // wx.cloud.init({
        //     env: 'cloud1-5g21jdhja55d9a7c'
        // })

        if (wx.canIUse('getUpdateManager')) {
                const updateManager = wx.getUpdateManager()
                if (typeof updateManager != 'undefined') {
                updateManager.onCheckForUpdate(function (res: any) {
                    if (res.hasUpdate) {
                        updateManager.onUpdateReady(function () {
                            wx.showModal({
                                title: 'New version',
                                content: 'Update the app to get the last functionalities',
                                showCancel: false,
                                confirmText: "OK",
                                success(res:any) {
                                    if (res.confirm) {
                                        updateManager.applyUpdate()
                                    }
                                }
                            })
                        })
                        updateManager.onUpdateFailed(function () { })
                    }
                })
            }
        }

        setTimeout(() => {
            this.setupSystemInfo();
        }, 100);

        try {
            // Track keyboard height globally to reuse in fullscreen modals.
            // @ts-ignore
            wx.onKeyboardHeightChange((res: any) => {
                const height = (res && typeof res.height === 'number') ? res.height : 0;
                this.globalData.keyboardHeight = height;
                this.globalData.keyboardHeightAt = Date.now();
            });
        } catch (e) {
            // noop
        }

        this.globalData = Object.assign(this.globalData, jConf.conf);

        //set the navigation default title
        wx.setNavigationBarTitle({
            title: 'GoExpats',
        })

        //ask to check the user information asynchronisly
        this.globalData.askUserFirst = true

        // Set userReady to true immediately to allow API calls to proceed
        // The user service will update this during initialization
        this.globalData.userReady = true;

        // Initialize user service to check session and load user data
        userService.userService.initialize().catch((error) => {
            // initialization error intentionally suppressed in production
          });

        //clear the cache
        let keysKeep = ['api', 'ln', 'ln_hash', 'user', 'askAgain', 'language', 'redirection', 'isAdmin']
        let valuesKeep: { [key: string]: any } = {} // Specify the type of valuesKeep as an object with string keys and any values
        keysKeep.forEach(element => {
            let replacement = (element == 'language') ? 'en' : null
            valuesKeep[element] = wx.getStorageSync(element) || replacement
        })
        wx.clearStorageSync()
        keysKeep.forEach(element => {
            wx.setStorageSync(element, valuesKeep[element])
        })

        // Load language strings if not already cached
        let cachedLn = wx.getStorageSync('ln')
        if (!cachedLn) {
            l.getFileLn(this, () => {
                // Store hash of the loaded translations
                const newLn = wx.getStorageSync('ln')
                if (newLn) {
                    const hash = hashTranslations(newLn)
                    wx.setStorageSync('ln_hash', hash)
                }
            })
        }

        // Fetch language hash once per launch to check updates
        if (!this.globalData.lnHashFetched) {
            this.globalData.lnHashFetched = true;
            wx.request({
                url: this.globalData.urlApi + 'content/getLanguageHash?ln=en',
                method: 'POST',
                success(res: WechatMiniprogram.RequestSuccessCallbackResult) {
                    let data: any;
                    try {
                        data = (typeof res.data === 'string') ? JSON.parse(res.data) : res.data;
                    } catch (err) {
                        return;
                    }

                    const currentLn = wx.getStorageSync('ln') || {}
                    const currentHash = hashTranslations(currentLn)
                    const serverHash = data && data.obj ? data.obj.hash : undefined

                    if (typeof serverHash !== 'undefined' && serverHash !== currentHash) {
                        wx.setStorageSync('ln', null)
                        l.getFileLn(() => {
                            const newLn = wx.getStorageSync('ln')
                            if (newLn) {
                                const newHash = hashTranslations(newLn)
                                wx.setStorageSync('ln_hash', newHash)
                            }
                        })
                    }
                },
            })
        }

        let u = wx.getStorageSync('user') || null
        const user = (typeof u != 'undefined' && u != null) ? u.uid : 0

        // If the stored user appears to be anonymous (no uid, uid==0, marked anonymous,
        // or missing wechatId), trigger a login flow and refresh the app afterward.
        try {
            const isAnonymous = !u || (typeof u === 'object' && (!u.uid || u.uid === 0 || u.anonymous || u.wechatId === ''));
            if (isAnonymous) {
                // use `this` (App instance) so refresh is called on the running app
                userService.login(() => {
                    try {
                        this.refresh();
                    } catch (e) {
                        // fallback: try getApp().refresh()
                        try { (getApp() as any).refresh(); } catch (err) { /* noop */ }
                    }
                });
            }
        } catch (e) {
            // anonymous-login check failed; suppressed in production
        }

        //contain the launchoption object "l" and the object "user" into one new object
        const data = Object.assign(l, {
            user
        })

        // wx.request({
        //     url: this.globalData.urlApi + 'content/logEnter/',
        //     method: 'POST',
        //     data
        // })
    },
    onShow() {
        //ask to check the user information asynchronisly
        this.globalData.askUserFirst = true
        
        // Check user session when app becomes active
        userService.userService.checkSession().then((isValid) => {
            if (!isValid) {
                wx.setStorageSync('user', null);
            }
        }).catch((error) => {
            // session check error suppressed
        });
    },

    onPageNotFound(res: any) {
        let url = ''
        switch (res.path) {
            case 'subpackage/reviews/review_post':
                url = '/subpackage_admin/addListing/addListing?review&id=' + res.query.id
                break;
            case 'pages/howto/howto':
                url = '/pages/arts/arts?type=1'
                break;
            case 'pages/howto/lifestyle':
                url = '/pages/arts/arts?type=3'
                break;
            case 'pages/howto/community':
                url = '/pages/arts/arts?type=2'
                break;
            case 'pages/howto/business':
                url = '/pages/arts/arts?type=0'
                break;
            default:
                url = '/pages/index/index'
                break;
        }
        wx.reLaunch({
            url
        })
    },

    ln(key: string | { [key: string]: string; } | string[], fnExec: (str: string) => void, params: any[] = []) {
        l._t(key, (_r: string) => fnExec(_r), params);
    },

    //call api
    callApi(data: any, noUser = false) {
        // Prefer the current `this` (when callApi is invoked as a method on an app
        // instance) — fall back to the runtime `getApp()` when unavailable. This
        // avoids `getApp()` returning undefined in some runtime contexts (e.g.
        // when called very early with a passed-in app object).
        const app = ((this && (this as any).globalData) ? (this as any) : (typeof getApp === 'function' ? getApp<IAppOption>() : undefined)) as IAppOption;
        if (!app) {
            // No app instance available
            return;
        }
        
        // Legacy transform logic removed; callers must use canonical API paths.

        // Vérifier si c'est un appel user/get (authentification) AVANT la transformation
        const isUserGetCall = data.url.includes('user/get');

        // Helper: build query string from `data.queryParams` if provided.
        // - If a value is an array, it will be emitted as repeated `key[]=` parameters.
        // - Otherwise emit `key=value`.
        const buildQueryFromParams = (qp: any): string => {
            if (!qp || typeof qp !== 'object') return '';
            const parts: string[] = [];
            try {
                Object.keys(qp).forEach(k => {
                    const v = qp[k];
                    if (v === null || typeof v === 'undefined') return;
                    if (Array.isArray(v)) {
                        v.forEach((item: any) => {
                            parts.push(encodeURIComponent(k) + '[]=' + encodeURIComponent(String(item)));
                        });
                    } else if (typeof v === 'object') {
                        // nested object: serialize as JSON string
                        parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(JSON.stringify(v)));
                    } else {
                        parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(v)));
                    }
                });
            } catch (e) {
                // on error, ignore and return empty
                return '';
            }
            return parts.join('&');
        };

        const appendQueryToUrl = (url: string, qs: string) => {
            if (!qs || qs.length === 0) return url;
            return url + (url.indexOf('?') >= 0 ? '&' : '?') + qs;
        };
        
        

        // Legacy URL transformation removed — callers should use canonical API paths.

        // Normalize common "like" endpoints to plural resource form (match places behavior)
        try {
            // data.url is currently the path portion (no base)
            const likeRegex = /^(?:\/?)(event|place|classified|article)s?\/(\d+)\/like(.*)$/;
            const m = (data.url || '').match(likeRegex);
            if (m) {
                const singular = m[1];
                const id = m[2];
                const tail = m[3] || '';
                const pluralMap: any = { event: 'events', place: 'places', classified: 'classifieds', article: 'articles' };
                const plural = pluralMap[singular] || (singular + 's');
                // Rebuild URL in canonical plural form and ensure POST method
                data.url = `${plural}/${id}/like${tail}`;
                if (!data.method) data.method = 'POST';
            }
        } catch (e) {
            // noop
        }

        // let app = getApp()
        let base = app.globalData.urlApi
        const api = wx.getStorageSync('api')
        // Normalize api storage value so we always have a usable api string for the query param
        let apiParam = 'none'
        if (api == null) {
            apiParam = 'none'
        } else if (typeof api === 'string') {
            // older code may store API as a simple string
            apiParam = api
        } else if (typeof api === 'object') {
            // prefer `api.api`, fall back to `name` or `api` property
            apiParam = api.api || api.name || apiParam
        }

        if (typeof app.globalData.urlApi == 'undefined') {
            base = jConf.conf.urlApi
        }
        
        // Debug log pour voir l'état de userReady
        
        // Vérifier si l'utilisateur est prêt (sauf pour les appels qui n'en ont pas besoin)
        // If this is a like endpoint for resources that require authentication and we don't
        // have a stored token yet, queue the call and attempt to refresh the user token.
        try {
            const authLikeRegex = /^(?:\/?)(events|places|classifieds|articles)\/\d+\/like(.*)$/;
            const isAuthLike = authLikeRegex.test(data.url || '');
            if (isAuthLike) {
                const cachedUser = wx.getStorageSync('user') || {};
                if (!cachedUser.token) {
                    if (!app.globalData.apiQueue) app.globalData.apiQueue = [];
                    // Build queued URL and sanitize any '/?'
                    try {
                        let queuedUrl = base + data.url;
                        queuedUrl = queuedUrl.replace(/\/+\?/, '?');
                        app.globalData.apiQueue.push({
                            ...data,
                            url: queuedUrl,
                            _needsToken: true
                        });
                    } catch (e) {
                        app.globalData.apiQueue.push({
                            ...data,
                            url: base + data.url,
                            _needsToken: true
                        });
                    }

                    // Try to refresh the user (obtain a token) in background. When refreshed,
                    // force userReady to true so queued calls are processed.
                    userService.refreshUser().then(() => {
                        try {
                            userService.forceUserReady();
                        } catch (e) {
                            // suppressed
                        }
                    }).catch((e) => {
                        // refreshUser failed while queuing like call; suppressed
                    });

                    return; // don't proceed now - queued
                }
            }
        } catch (e) {
            // noop if regex or storage access fails
        }

        if (!app.globalData.userReady && !noUser && !data.url.includes('content/getLanguage') && !isUserGetCall) {
            // Ajouter à la queue au lieu d'exécuter immédiatement
            if (!app.globalData.apiQueue) {
                app.globalData.apiQueue = [];
            }
            try {
                let queuedUrl = base + data.url;
                queuedUrl = queuedUrl.replace(/\/+\?/, '?');
                app.globalData.apiQueue.push({
                    ...data,
                    url: queuedUrl, // Préparer l'URL de base
                    _needsUserCode: true // Marquer que cet appel aura besoin du code utilisateur
                });
            } catch (e) {
                app.globalData.apiQueue.push({
                    ...data,
                    url: base + data.url, // Préparer l'URL de base
                    _needsUserCode: true // Marquer que cet appel aura besoin du code utilisateur
                });
            }
            return; // Ne pas exécuter maintenant
        }

        //reload user if blacklisted
        let successFn = function (_data: object) { }
        if (typeof data.success == 'function') {
            successFn = data.success
        }
        // Normalize media URLs in responses so templates can rely on `userImg`/`avatar`
        const normalizeMediaInResponse = (node: any) => {
            try {
                if (!node || typeof node !== 'object') return;

                // Handle arrays: normalize media entries when present, otherwise recurse
                if (Array.isArray(node)) {
                    node.forEach(n => {
                        if (n && typeof n === 'object') {
                            // If element looks like a media entry, normalize its url
                            if (n.hasOwnProperty('src') || n.hasOwnProperty('url')) {
                                try {
                                    n.url = normalizeMediaUrl(n.url || n.src || '');
                                } catch (e) {
                                    // noop
                                }
                                return;
                            }

                            // If element looks like a user object, normalize avatar/userImg
                            if (n.hasOwnProperty('avatar') || n.hasOwnProperty('userImg')) {
                                try {
                                    const resolved = normalizeMediaUrl(n.userImg || n.avatar || '');
                                    n.userImg = resolved;
                                    n.avatar = normalizeMediaUrl(n.avatar || n.userImg || '');
                                } catch (e) {
                                    // noop
                                }
                                return;
                            }
                        }

                        // Fallback: recurse into element
                        normalizeMediaInResponse(n);
                    });
                    return;
                }

                Object.keys(node).forEach(key => {
                    const val = node[key];
                    if (key === 'user' || key === 'owner' || key === 'author') {
                        if (val && typeof val === 'object') {
                            try {
                                // prefer existing userImg, fallback to avatar, then normalize
                                const resolved = normalizeMediaUrl(val.userImg || val.avatar || '');
                                val.userImg = resolved;
                                val.avatar = normalizeMediaUrl(val.avatar || val.userImg || '');
                            } catch (e) {
                                // noop
                            }
                        }
                    } else if (key === 'medias' && Array.isArray(val)) {
                        // Explicit medias array: normalize each media.url
                        val.forEach((m: any) => {
                            if (m && typeof m === 'object') {
                                try {
                                    m.url = normalizeMediaUrl(m.url || m.src || '');
                                } catch (e) {
                                    // noop
                                }
                            }
                        });
                    } else if (typeof val === 'object') {
                        normalizeMediaInResponse(val);
                    }
                });
            } catch (e) {
                // noop
            }
        };

        let success2 = function (response: any) {
            // Pour la nouvelle API Laravel, la réponse a généralement 'success' et 'data'/'obj'
            // Pas besoin d'adapter, on passe directement la réponse
            // Normalize common media/user fields so front templates are consistent
            try {
                if (response && response.data) normalizeMediaInResponse(response.data);
            } catch (e) {
                // noop
            }

            if (response.data.user == 'reload') {
                wx.setStorageSync('user', null)
                userService.login(() => app.refresh())
            } else {
                // Passer la réponse du callback original
                successFn({ data: response.data })
            }
        }
        data.success = success2

        if (typeof data.complete == 'undefined') {
            data.complete = () => { app.loading(false) }
        }

        // helper to do a request and retry on 404 for common plural/singular endpoints (like/compat)
        // Also handles 401 Unauthorized by refreshing the user token and retrying once
        const doRequest = (reqData: any, retries = 2, authRetry = true) => {
            try {
                // Ensure requests to the API explicitly ask for JSON so Laravel
                // returns JSON errors (422/401) instead of HTML redirects (302).
                // Also add X-Requested-With for older frameworks that check it.
                reqData.header = Object.assign({
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest'
                }, reqData.header || {});

                wx.request({
                    ...reqData,
                    success: (res: any) => {
                            // Handle 401 Unauthorized - Token expired or invalid
                            if (res.statusCode === 401 && authRetry) {
                            userService.refreshUser().then((user) => {
                                if (user && user.token) {
                                    // Update Authorization header
                                    if (!reqData.header) reqData.header = {};
                                    reqData.header['Authorization'] = 'Bearer ' + user.token;
                                    // Retry request with authRetry = false to prevent infinite loop
                                    doRequest(reqData, retries, false);
                                } else {
                                    // Failed to refresh token on 401; proceed to callback
                                    reqData.success && reqData.success(res);
                                }
                            }).catch((err) => {
                                // Error refreshing user on 401; proceed to callback
                                reqData.success && reqData.success(res);
                            });
                            return;
                            }

                            // Handle API-level authentication error messages (some endpoints return
                            // 200 with success:false and message 'Authentication required') by
                            // attempting to refresh the user/token and retrying once.
                            try {
                                const serverMsg = res && res.data && res.data.message;
                                const serverSuccessFlag = res && res.data && typeof res.data.success !== 'undefined' ? res.data.success : true;
                                if (res.statusCode === 200 && serverSuccessFlag === false && typeof serverMsg === 'string' && /authentication required/i.test(serverMsg) && authRetry) {
                                    userService.refreshUser().then((user) => {
                                        if (user && user.token) {
                                            if (!reqData.header) reqData.header = {};
                                            reqData.header['Authorization'] = 'Bearer ' + user.token;
                                            // Retry once, avoid infinite loop
                                            doRequest(reqData, retries, false);
                                        } else {
                                            reqData.success && reqData.success(res);
                                        }
                                    }).catch(() => {
                                        reqData.success && reqData.success(res);
                                    });
                                    return;
                                }
                            } catch (e) {
                                // ignore parsing errors and continue
                            }

                        // If server returned 404, try alternate resource naming once
                        if (res.statusCode === 404 && retries > 0 && typeof reqData.url === 'string' && reqData.url.includes('/')) {
                            try {
                                const urlPath = reqData.url.replace(base, '');
                                // try swapping plural <-> singular for the resource segment
                                const fallbackUrl = urlPath.replace(/\/(events|places|classifieds|articles)\//, (m: string, p1: string) => {
                                    const map: any = { events: 'event', places: 'place', classifieds: 'classified', articles: 'article' };
                                    return '/' + (map[p1] || p1) + '/';
                                });
                                if (fallbackUrl !== urlPath) {
                                    const newReq = { ...reqData, url: base + fallbackUrl };
                                    doRequest(newReq, retries - 1, authRetry);
                                    return;
                                }
                            } catch (e) {
                                // Error computing fallback URL on 404; suppressed
                            }
                        }
                        // forward original success
                        reqData.success && reqData.success(res);

                        // If this was the canonical user/get request, flush any queued user/get calls
                        try {
                            if (reqData._isUserGet) {
                                app.globalData.userGetInFlight = false;
                                const queue = app.globalData.userGetQueue || [];
                                app.globalData.userGetQueue = [];
                                queue.forEach((item: any) => {
                                    // ensure queued items use the same header behaviour
                                    doRequest(item, 2, true);
                                });
                            }
                        } catch (e) {
                            // noop
                        }
                    },
                    fail: reqData.fail,
                    complete: reqData.complete
                });
            } catch (e) {
                // Error in doRequest; suppressed
                reqData.fail && reqData.fail(e);
            }
        };

        if (data.url.includes('content/getLanguage?ln=') !== false || noUser) {
            // Attach optional queryParams first, then session
            let url = base + data.url;
            url = appendQueryToUrl(url, 'session=' + encodeURIComponent(app.globalData.session));
            // Remove any slash directly before the query string to avoid '/action/?...'
            try {
                url = url.replace(/\/+\?/, '?');
            } catch (e) {
                // noop
            }
            data.url = url;
            doRequest(data)
        } else if (isUserGetCall) {
            // Pour les appels user/get, l'URL contient déjà le code fourni par userService.callUserGetApi
            // Il ne faut PAS ajouter un deuxième paramètre code (cela écraserait le premier)
            // On ajoute seulement session et api
            const sym = data.url.includes('?') ? '&' : '?'
            // Expand any queryParams before adding session/api
            let url = base + data.url;
            url = url + sym + 'session=' + encodeURIComponent(app.globalData.session) + '&api=' + encodeURIComponent(apiParam);
            // Sanitize slash before query
            try {
                url = url.replace(/\/+\?/, '?');
            } catch (e) {
                // noop
            }
            const finalUrl = url;

            // Deduplicate user/get calls: if one is already in-flight, queue this request
            try {
                if (!app.globalData.userGetQueue) app.globalData.userGetQueue = [];
                if (app.globalData.userGetInFlight) {
                    app.globalData.userGetQueue.push({ ...data, url: finalUrl, _isUserGet: true });
                    return;
                }
                // mark in-flight and send
                app.globalData.userGetInFlight = true;
                data.url = finalUrl;
                // mark the request so doRequest knows to flush the queue when done
                data._isUserGet = true;
                doRequest(data)
            } catch (e) {
                // fallback to normal behaviour on error
                data.url = finalUrl;
                doRequest(data)
            }
        } else {
            // Get user and add Sanctum token to headers if available.
            // If there's no token (temporary user), attempt to refresh the user first
            userService.getUser(async function (userData: User) {
                if (userData == null) {
                    userData = <User>{
                        wechatId: ''
                    }
                }
                // Build URL and include queryParams (if any) before adding code/session/api
                const qp = buildQueryFromParams(data.params);
                const sym = data.url.includes('?') ? '&' : '?'
                let url = base + data.url;
                if (qp) url = appendQueryToUrl(url, qp);
                url = url + (url.indexOf('?') >= 0 ? '&' : '?') + 'code=' + encodeURIComponent(userData.wechatId) + '&session=' + encodeURIComponent(app.globalData.session) + '&api=' + encodeURIComponent(apiParam);
                // Remove any slash directly before the query string
                try {
                    url = url.replace(/\/+\?/, '?');
                } catch (e) {
                    // noop
                }
                data.url = url

                // Check cached user for token using service helper first
                let token = userService.getToken();
                let cachedUser: any = userService.getUserAsync() || wx.getStorageSync('user') || {};

                const setAuthHeaderAndSend = () => {
                    if (token) {
                        if (!data.header) data.header = {};
                        data.header['Authorization'] = 'Bearer ' + token;
                    } else if (cachedUser && cachedUser.token) {
                        if (!data.header) data.header = {};
                        data.header['Authorization'] = 'Bearer ' + cachedUser.token;
                    } else {
                        // no token found; proceeding without auth
                    }
                    doRequest(data);
                };

                // If we already have a token, send immediately
                if (token || (cachedUser && cachedUser.token)) {
                    setAuthHeaderAndSend();
                    return;
                }

                // No token found: try to refresh user (get a fresh token) before sending the request.
                try {
                    const refreshed = await userService.refreshUser();
                    // refreshUser will save into storage if successful
                    cachedUser = wx.getStorageSync('user') || cachedUser;
                } catch (e) {
                    // ignore refresh errors and continue without token
                }

                setAuthHeaderAndSend();
            })
        }
    },

    loading(l = true) {
        let pages = getCurrentPages()
        let page = pages[pages.length - 1]
        if (l) {
            page.setData({
                showLoading: true
            })
            wx.showNavigationBarLoading()
        } else {
            pages.forEach(p => {
                p.setData({
                    showLoading: false
                })
            })
            wx.hideNavigationBarLoading()
        }
    },
    //redirect after post
    redirect(red = '') {
        if (red == '') {
            wx.redirectTo({
                url: '/pages/index/index',
            })
        } else {
            wx.redirectTo({
                url: red,
            })
        }
        wx.removeStorageSync('dataPost')
        wx.removeStorageSync('medias')
    },

    navigate2(fx) {
        let pages = getCurrentPages()
        if (pages.length == 10) {
            wx.redirectTo(fx)
        } else {
            wx.navigateTo(fx)
        }
    },

    refresh() {
        const pages = getCurrentPages() || [];
        // If there is no current page (can happen in some runtime contexts),
        // fallback to a safe default (index) instead of throwing.
        if (pages.length === 0) {
            const fallback = '/pages/index/index';
            this.loading(false);
            try {
                wx.reLaunch({ url: fallback });
            } catch (e) {
                // last resort: noop
            }
            return;
        }

        const page: any = pages[pages.length - 1] || {};
        const route = page.route || page.__route__ || '';
        if (!route) {
            // no route available; redirect to index
            const fallback = '/pages/index/index';
            this.loading(false);
            try {
                wx.reLaunch({ url: fallback });
            } catch (e) {
                // noop
            }
            return;
        }

        let url = '/' + route;

        // Safely handle missing options
        const options = page.options || {};
        if (Object.keys(options).length !== 0) {
            url += '?';
            Object.keys(options).forEach((key) => {
                const value = options[key];
                if (key !== 'api') {
                    url = url + key + '=' + value + '&';
                }
            });
            // remove trailing '&' if present
            if (url.endsWith('&')) url = url.slice(0, -1);
        }

        this.loading(false);
        // Try a redirect and fall back to relaunch on failure
        try {
            wx.redirectTo({
                url,
                fail: () => {
                    try { wx.reLaunch({ url }); } catch (e) { /* noop */ }
                },
            });
        } catch (e) {
            try { wx.reLaunch({ url }); } catch (err) { /* noop */ }
        }
    },

    checkImageExtension(file) {
        const fileTmp = file.split('.')
        let extension = fileTmp[fileTmp.length - 1]
        let list = ['png', 'jpeg', 'jpg', 'gif', 'svg']
        if (list.indexOf(extension.toLowerCase()) >= 0) {
            return true
        } else {
            return false
        }
    },
    checkVideoExtension(file) {
        const fileTmp = file.split('.')
        let extension = fileTmp[fileTmp.length - 1]
        let list = ['mp4', '3gp', 'm3u8']
        if (list.indexOf(extension.toLowerCase()) >= 0) {
            return true
        } else {
            return false
        }
    },

    showModal(params: { title: string; content: string; cancelText?: string | undefined; confirmText: string; extra?: string | undefined; showCancel?: boolean | undefined; success?: ((res: any) => void) | undefined; complete?: ((res: any) => void) | undefined; }, d = []) {
        if (typeof params.cancelText == 'undefined') {
            params.cancelText = ''
        }
        this.ln({ title: params.title, content: params.content, cancelText: params.cancelText, confirmText: params.confirmText }, strs => {
            if (typeof strs == 'object') {
                params.title = strs['title']
                params.content = strs['content']
                if (params.extra != null) {
                    params.content += params.extra
                }
                params.cancelText = strs['cancelText']
                params.confirmText = strs['confirmText']

            } else {
                params.title = strs[0]
                params.content = strs[1]
                params.content += params.extra
                params.cancelText = strs[2]
                params.confirmText = strs[3]
            }

            //test is params.canceltext is more than 4 caractere, if yes, cut to 4..
            if (params.cancelText.length > 4) {
                params.cancelText = params.cancelText.substr(0, 4)
            }
            wx.showModal(params)
        }, d)
    },

    modalError(content, redirect = false) {
        this.loading(false)
        if (content != 'no api') {
            this.showModal({
                title: "COMMON_ERROR",
                content: content,
                showCancel: false,
                confirmText: 'MODAL_OK',
                success() {
                    if (redirect) {
                        wx.redirectTo({
                            url: '../index/index',
                        })
                    }
                },
            })
        } else if (redirect) {
            wx.redirectTo({
                url: '../index/index',
            })
        }
    },
    getPath(): string {
        let pages = getCurrentPages()
        let app = getApp()
        if (pages.length > 0) {
            let page = pages[pages.length - 1]
            let path = page.route

            let hasAPI = false

            const api = app.getApi()
            // if (apiForce) {
            //     api = apiForce
            // }

            if (Object.keys(page.options).length > 0) {
                path += "?"
                let options = Object.keys(page.options)
                for (let i = 0; i < options.length; i++) {
                    let key = options[i]
                    let value = page.options[key]
                    if (key == 'api') {
                        hasAPI = true
                        if (value == 'false') {
                            value = 'tianjin'
                        }
                    }
                    path += key + '=' + value
                    if (i < options.length - 1) {
                        path += '&'
                    }
                }
                //add the api if needed
                if (!hasAPI) {
                    path += '&api=' + api
                }
            } else {
                //add the api
                path += '?api=' + api
            }
            return path
        }
        return ''
    },
    changeAPI(api) {
        let app = getApp()
        app.loading()
        app.globalData.askedLn = false

        //get cities if api is type of string
        if (typeof api == 'string') {
            let data = {
                object: 'content',
                action: 'getCities',
                fnExec: (res: Array<any>) => {
                    res.forEach(element => {
                        if (element.api == api) {
                            api = element
                            wx.setStorageSync('api', api)
                            const path = wx.getStorageSync('redirection');
                            if (path) {
                                wx.removeStorageSync('redirection')
                                app.redirect(path)
                            } else {
                                app.refresh()
                            }
                        }
                    });
                }
            }
            app.apiCall(data)
        } else {
            wx.setStorageSync('api', api)
            const path = wx.getStorageSync('redirection');
            if (path) {
                wx.removeStorageSync('redirection')
                app.redirect(path)
            } else {
                app.refresh()
            }
        }

    },
    getApi() {
        let api = wx.getStorageSync('api')
        if (api != null && typeof api.id != 'undefined') {
            api = api.api
        } else {
            api = 'none'
        }
        return api
    },
    logShare(path, moment) {
        let app = getApp()
        app.callApi({
            url: "content/logShare/",
            method: "POST",
            data: {
                path,
                moment
            }
        })
    },
    onLoad(redirectApi) {
        let app = getApp()

        //get the page 
        let pages = getCurrentPages()
        let page = pages[pages.length - 1]
        let options: any = page.options
        const api = wx.getStorageSync('api')

        if (typeof options != 'undefined' && typeof options.api != 'undefined') {
            if (api != null && api.api != options.api) {
                if (options.api == 'false') {
                    options.api = 'tianjin'
                }
            }
        }

        if (redirectApi) {
            if (typeof options.api === 'object' && options.api !== null) {
                options.api = options.api[0];
            } else if (typeof options.api === 'string' && options.api !== api.api) {
                app.changeAPI(options.api);
            }
        }

        setTimeout(() => {
            this.setupSystemInfo();
        }, 100)

        //get the translation
        let ln = page.data.ln
        if (typeof page.data.ln === 'object') {
            Object.keys(page.data.ln).map((key) => {
                const item = [key, page.data.ln[key]];
                l._t(item[1], (_r: any) => {
                    if (typeof ln !== 'undefined' && ln !== null) {
                        ln[item[0]] = _r;
                        page.setData({
                            ln,
                        });
                    }
                });
            });
        }

        let lnList = wx.getStorageSync('ln')

        //get the user
        let user = {}
        userService.getUser((userData: User) => {
            user = userData
            page.setData({
                ln: {
                    ...lnList,
                    ...page.data.ln
                },
                user
            })
        })
    },
    apiCall(data, noUser = false) {
        let app = getApp()
        app.loading()
        
        let url = '';
        if (data.id != null) {
            url = data.object + '/' + data.id + '/' + data.action;
        } else {
            // Do not append a trailing slash when there's no extra path segment.
            url = data.object + '/' + data.action;
        }
        if (typeof data.extra === 'string' && data.extra.length > 0) {
            // If extra starts with a query separator, append it directly without
            // inserting a slash (prevents creating '/action/?...'). Otherwise,
            // ensure exactly one slash between action and extra.
            if (data.extra.charAt(0) === '?' || data.extra.charAt(0) === '&') {
                url += data.extra;
            } else {
                if (url.endsWith('/')) {
                    url += data.extra;
                } else {
                    url += '/' + data.extra;
                }
            }
        }

        // Remove any trailing slashes to avoid generating URLs like `.../action/?...`
        try {
            // Remove all trailing slashes
            url = url.replace(/\/+$/, '');
        } catch (e) {
            if (url.length > 0 && url.charAt(url.length - 1) === '/') {
                url = url.slice(0, -1);
            }
        }

        let method = typeof data.method != 'undefined' ? data.method : (typeof data.data != 'undefined' ? "POST" : "GET")
        let dataS = typeof data.data != 'undefined' ? data.data : null

        app.callApi({
            url: url,
            method,
            data: dataS,
            success(res: any) {
                app.loading(false);
                if (res.data.success) {
                    if (typeof data.fnExec !== 'function') {
                        data.fnExec = function () { };
                    }
                    if (typeof res.data.pagination !== 'undefined') {
                        data.fnExec(res.data.obj, res.data.pagination);
                    } else {
                        data.fnExec(res.data.obj);
                    }
                } else {
                    app.modalError(res.data.message, true);
                }
            }
        }, noUser)
    },
    share() {
        let app = getApp()
        let page = getCurrentPages()[getCurrentPages().length - 1]
        let img = ''
        let card = { medias: [] as MediaDef[], path: '', title: '' }

        Object.keys(page.data).forEach(key => {
            const prop = page.data[key];
            if (prop && typeof prop === 'object' && Array.isArray(prop.medias)) {
                prop.medias.forEach((element: MediaDef) => {
                    if (element.type == 'photo') {
                        img = element.src || ''
                    }
                });

                //test if prop is title
                card.title = prop.title
            }

        });

        if (img == '') {
            img = app.globalData.mediasUrl + '/reviews/photos/defaultImage2.jpg2'
        }

        return {
            path: app.getPath(),
            title: card.title,
            imageUrl: img
        }
    },
    sendMessage(uid: any, message: string, fnExec?: (_r: any) => void): void {
        messageService.sendMessage(uid, message, fnExec || function (_r: any) { })
    },
    
    // Optional methods required by IAppOption interface
    initializeApp() {
        // Initialize user service for authentication
        userService.userService.initialize().catch((error) => {
            // initialization error suppressed
        });
    },
    
    setupSystemInfo() {
        // Populate StatusBar / Custom / CustomBar from system info if not already set
        try {
            if (typeof this.globalData.StatusBar === 'undefined' || this.globalData.StatusBar === 0) {
                const systemInfo = wx.getWindowInfo();
                this.globalData.StatusBar = systemInfo.statusBarHeight;
                const capsule = wx.getMenuButtonBoundingClientRect();
                if (capsule) {
                    this.globalData.Custom = capsule;
                    this.globalData.CustomBar = capsule.bottom + capsule.top - systemInfo.statusBarHeight;
                } else {
                    this.globalData.CustomBar = systemInfo.statusBarHeight + 50;
                }
            }
        } catch (error) {
            // Error getting system info suppressed
        }
    },
    
    setupAuthentication() {
        // Optional authentication setup method
    }
})
