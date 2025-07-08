// Converted from JS to TS
// TODO: Add proper TypeScript types

"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiOptimizedService = exports.apiService = exports.ApiService = void 0;
class ApiService {
    constructor() {
        this.requestCache = new Map();
        this.pendingRequests = new Map();
        this.baseUrl = 'https://api.goexpats.com';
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
    debounce(func, delay) {
        let timeoutId;
        return (...args) => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => func(...args), delay);
        };
    }
    cachedRequest(url_1) {
        return __awaiter(this, arguments, void 0, function* (url, options = {}, cacheTime = 300000) {
            const app = getApp();
            let fullUrl = url.startsWith('http') ? url : (app.globalData.urlApi + url);
            const cacheKey = fullUrl + JSON.stringify(options);
            let wechatCode = '';
            let userSession = '';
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
            if (!wechatCode) {
                try {
                    const loginRes = yield new Promise((resolve, reject) => {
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
            const apiData = wx.getStorageSync('api');
            const api = (apiData && apiData.api) ? apiData.api : 'none';
            if (!fullUrl.includes('?')) {
                fullUrl += `?api=${api}`;
            }
            else {
                fullUrl += `&api=${api}`;
            }
            if (wechatCode) {
                fullUrl += `&code=${wechatCode}`;
            }
            if (userSession) {
                fullUrl += `&session=${userSession}`;
            }
            if (options.method === 'POST' && options.data) {
                if (wechatCode) {
                    options.data = Object.assign(Object.assign({}, options.data), { code: wechatCode });
                }
                if (userSession) {
                    options.data = Object.assign(Object.assign({}, options.data), { session: userSession });
                }
            }
            if (this.requestCache.has(cacheKey)) {
                const cached = this.requestCache.get(cacheKey);
                if (Date.now() - cached.timestamp < cacheTime) {
                    return cached.data;
                }
            }
            if (this.pendingRequests.has(cacheKey)) {
                return this.pendingRequests.get(cacheKey);
            }
            const requestPromise = new Promise((resolve, reject) => {
                wx.request(Object.assign(Object.assign({ url: fullUrl }, options), { success: (res) => {
                        const data = res.data;
                        this.requestCache.set(cacheKey, {
                            data,
                            timestamp: Date.now()
                        });
                        this.pendingRequests.delete(cacheKey);
                        resolve(data);
                    }, fail: (error) => {
                        this.pendingRequests.delete(cacheKey);
                        reject(error);
                    } }));
            });
            this.pendingRequests.set(cacheKey, requestPromise);
            return requestPromise;
        });
    }
    request(endpoint_1) {
        return __awaiter(this, arguments, void 0, function* (endpoint, options = {}) {
            const url = `${this.baseUrl}${endpoint}`;
            return new Promise((resolve, reject) => {
                wx.request({
                    url,
                    method: options.method || 'GET',
                    data: options.data,
                    header: Object.assign({ 'Content-Type': 'application/json' }, options.header),
                    success: (response) => {
                        if (response.statusCode === 200) {
                            resolve(response.data);
                        }
                        else {
                            reject(new Error(`API Error: ${response.statusCode}`));
                        }
                    },
                    fail: (error) => {
                        reject(error);
                    }
                });
            });
        });
    }
    authenticate(code) {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request('/auth/wechat', {
                method: 'POST',
                data: { code }
            });
        });
    }
    getListings(filters) {
        return __awaiter(this, void 0, void 0, function* () {
            let query = '';
            if (filters) {
                const params = [];
                for (const key in filters) {
                    if (filters[key] !== undefined) {
                        params.push(`${key}=${encodeURIComponent(filters[key])}`);
                    }
                }
                query = params.length > 0 ? `?${params.join('&')}` : '';
            }
            return this.request(`/listings${query}`);
        });
    }
    getCities() {
        return __awaiter(this, void 0, void 0, function* () {
            return this.request('/cities');
        });
    }
    batchRequests(requests) {
        const promises = requests.map(req => this.cachedRequest(req.url, req.options));
        return Promise.all(promises);
    }
    clearCache() {
        this.requestCache.clear();
    }
}
exports.ApiService = ApiService;
exports.apiService = ApiService.getInstance();
exports.apiOptimizedService = exports.apiService;
exports.default = exports.apiService;
