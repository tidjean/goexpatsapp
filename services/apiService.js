"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiOptimizedService = exports.apiService = exports.ApiService = void 0;
// Service centralisé pour optimiser les requêtes API
class ApiService {
    constructor() {
        this.requestCache = new Map();
        this.pendingRequests = new Map();
        // Recherche debounced
        this.debouncedSearch = this.debounce((query, callback) => {
            this.cachedRequest(`search?q=${query}`)
                .then(callback)
                .catch(console.error);
        }, 300);
    }
    static getInstance() {
        if (!ApiService.instance) {
            ApiService.instance = new ApiService();
        }
        return ApiService.instance;
    }
    // Debounce fonction pour éviter trop d'appels
    debounce(func, delay) {
        let timeoutId;
        return (...args) => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func(...args), delay);
        };
    }
    // Cache des requêtes pour éviter les appels redondants
    async cachedRequest(url, options = {}, cacheTime = 300000) {
        const app = getApp();
        let fullUrl = url.startsWith('http') ? url : (app.globalData.urlApi + url);
        const cacheKey = fullUrl + JSON.stringify(options);
        // Get user authentication data
        let wechatCode = '';
        let userSession = '';
        // Try to get stored user data first
        try {
            const userData = wx.getStorageSync('user');
            if (userData && userData.code) {
                wechatCode = userData.code;
            }
            if (userData && userData.session) {
                userSession = userData.session;
            }
        }
        catch (error) {
            console.warn('Could not get stored user data:', error);
        }
        // If no stored code, get fresh WeChat code
        if (!wechatCode) {
            try {
                const loginRes = await new Promise((resolve, reject) => {
                    wx.login({
                        success: resolve,
                        fail: reject
                    });
                });
                wechatCode = loginRes.code;
            }
            catch (error) {
                console.warn('Could not get WeChat login code:', error);
            }
        }
        //add api argument to the request
        const api = wx.getStorageSync('api').api || 'none';
        if (!fullUrl.includes('?')) {
            fullUrl += `?api=${api}`;
        }
        else {
            fullUrl += `&api=${api}`;
        }
        // Add authentication parameters to URL
        if (wechatCode) {
            fullUrl += `&code=${wechatCode}`;
        }
        if (userSession) {
            fullUrl += `&session=${userSession}`;
        }
        // Add authentication data to POST requests as well for backward compatibility
        if (options.method === 'POST' && options.data) {
            if (wechatCode) {
                options.data = {
                    ...options.data,
                    code: wechatCode
                };
            }
            if (userSession) {
                options.data = {
                    ...options.data,
                    session: userSession
                };
            }
        }
        // Vérifier le cache
        if (this.requestCache.has(cacheKey)) {
            const cached = this.requestCache.get(cacheKey);
            if (Date.now() - cached.timestamp < cacheTime) {
                return cached.data;
            }
        }
        // Vérifier les requêtes en cours
        if (this.pendingRequests.has(cacheKey)) {
            return this.pendingRequests.get(cacheKey);
        }
        // Nouvelle requête
        const requestPromise = new Promise((resolve, reject) => {
            wx.request({
                url: fullUrl,
                ...options,
                success: (res) => {
                    const data = res.data;
                    this.requestCache.set(cacheKey, {
                        data,
                        timestamp: Date.now()
                    });
                    this.pendingRequests.delete(cacheKey);
                    resolve(data);
                },
                fail: (error) => {
                    this.pendingRequests.delete(cacheKey);
                    reject(error);
                }
            });
        });
        this.pendingRequests.set(cacheKey, requestPromise);
        return requestPromise;
    }
    // Batch de requêtes pour optimiser
    batchRequests(requests) {
        const promises = requests.map(req => this.cachedRequest(req.url, req.options));
        return Promise.all(promises);
    }
    // Nettoyage du cache
    clearCache() {
        this.requestCache.clear();
    }
    // Méthode pour obtenir le feed
    async getFeed(params = {}) {
        return this.cachedRequest('feed', { data: params });
    }
    // Méthode pour obtenir les villes
    async getCities() {
        return this.cachedRequest('cities');
    }
}
exports.ApiService = ApiService;
// Export singleton and service class
exports.apiService = ApiService.getInstance();
exports.apiOptimizedService = exports.apiService;
exports.default = exports.apiService;
