// Service centralisé pour optimiser les requêtes API
class ApiService {
  private static instance: ApiService;
  private requestCache = new Map<string, any>();
  private pendingRequests = new Map<string, Promise<any>>();
  private baseUrl: string = 'https://api.goexpats.com';

  public static getInstance(): ApiService {
    if (!ApiService.instance) {
      ApiService.instance = new ApiService();
    }
    return ApiService.instance;
  }

  // Debounce fonction pour éviter trop d'appels
  private debounce<T extends (...args: any[]) => void>(
    func: T,
    delay: number
  ): (...args: Parameters<T>) => void {
    let timeoutId: any;
    return (...args: Parameters<T>) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  }

  // Cache des requêtes pour éviter les appels redondants
  public async cachedRequest(url: string, options: any = {}, cacheTime: number = 300000): Promise<any> {
    const app = getApp<IAppOption>();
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
    } catch (error) {
      console.warn('Could not get stored user data:', error);
    }

    // If no stored code, get fresh WeChat code
    if (!wechatCode) {
      try {
        const loginResult = await this.getWeChatCode();
        wechatCode = loginResult.code;
      } catch (error) {
        console.warn('Could not get WeChat code:', error);
      }
    }

    // Append authentication data to request
    try {
      if (options.method === 'POST' && options.data) {
        if (wechatCode) {
          options.data = { ...options.data, code: wechatCode };
        }
        if (userSession) {
          options.data = { ...options.data, session: userSession };
        }
      }
    } catch (error) {
      console.warn('Could not append auth data:', error);
    }

    // Check cache first
    const cached = this.requestCache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp < cacheTime)) {
      return cached.data;
    }

    // Check if request is already pending
    const pending = this.pendingRequests.get(cacheKey);
    if (pending) {
      return pending;
    }

    // Make the request
    const requestPromise = new Promise((resolve, reject) => {
      wx.request({
        url: fullUrl,
        method: options.method || 'GET',
        data: options.data,
        header: { 'Content-Type': 'application/json', ...options.header },
        success: (res) => {
          // Cache the response
          this.requestCache.set(cacheKey, {
            data: res.data,
            timestamp: Date.now()
          });
          resolve(res.data);
        },
        fail: (error) => {
          console.error('API request failed:', error);
          reject(error);
        }
      });
    });

    // Store pending request
    this.pendingRequests.set(cacheKey, requestPromise);

    try {
      const result = await requestPromise;
      return result;
    } finally {
      // Remove from pending requests
      this.pendingRequests.delete(cacheKey);
    }
  }

  // Get WeChat code
  private getWeChatCode(): Promise<any> {
    return new Promise((resolve, reject) => {
      wx.login({
        success: resolve,
        fail: reject
      });
    });
  }

  // Search with debounce
  public searchWithDebounce = this.debounce(this.performSearch.bind(this), 300);

  private performSearch(query: string, callback: (results: any[]) => void): void {
    this.cachedRequest('search', { method: 'POST', data: { q: query } })
      .then(callback)
      .catch(error => {
        console.error('Search failed:', error);
        callback([]);
      });
  }

  // Batch requests
  public async batchRequests(requests: Array<{ url: string; options?: any }>): Promise<any[]> {
    const promises = requests.map(req => this.cachedRequest(req.url, req.options));
    return Promise.all(promises);
  }

  // Clear cache
  public clearCache(): void {
    this.requestCache.clear();
  }

  // Authenticate user
  public async authenticate(code: string): Promise<any> {
    const app = getApp<IAppOption>();
    return new Promise((resolve, reject) => {
      app.callApi({
        url: 'auth/authenticate',
        method: 'POST',
        data: { code },
        success: resolve,
        fail: reject
      });
    });
  }

  // Generic API call method
  public async call(url: string, options: any = {}): Promise<any> {
    return this.cachedRequest(url, options);
  }

  // Upload file
  public async uploadFile(filePath: string, name: string, formData: any = {}): Promise<any> {
    const app = getApp<IAppOption>();
    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: app.globalData.urlApi + 'upload',
        filePath: filePath,
        name: name,
        formData: formData,
        success: resolve,
        fail: reject
      });
    });
  }

  // Download file
  public async downloadFile(url: string): Promise<any> {
    return new Promise((resolve, reject) => {
      wx.downloadFile({
        url: url,
        success: resolve,
        fail: reject
      });
    });
  }

  // Get statistics
  public async getStats(): Promise<any> {
    return this.cachedRequest('stats', { method: 'GET' });
  }

  // Send notification
  public async sendNotification(data: any): Promise<any> {
    return this.cachedRequest('notification/send', { method: 'POST', data });
  }

  // Get user notifications
  public async getNotifications(userId: string): Promise<any> {
    return this.cachedRequest(`notification/user/${userId}`, { method: 'GET' });
  }

  // Mark notification as read
  public async markNotificationRead(notificationId: string): Promise<any> {
    return this.cachedRequest(`notification/${notificationId}/read`, { method: 'POST' });
  }

  // Get user profile
  public async getUserProfile(userId: string): Promise<any> {
    return this.cachedRequest(`user/profile/${userId}`, { method: 'GET' });
  }

  // Update user profile
  public async updateUserProfile(userId: string, data: any): Promise<any> {
    return this.cachedRequest(`user/profile/${userId}`, { method: 'PUT', data });
  }

  // Get content feed
  public async getContentFeed(page: number = 0, limit: number = 10): Promise<any> {
    return this.cachedRequest(`feed/get?page=${page}&limit=${limit}`, { method: 'GET' });
  }

  // Get content feed
  public async getEventFeed(): Promise<any> {
    return this.cachedRequest(`feed/get2`, { method: 'GET' });
  }

  // Search content
  public async searchContent(query: string, filters: any = {}): Promise<any> {
    return this.cachedRequest('content/search', { method: 'POST', data: { query, filters } });
  }

  // Get listings/content
  public async getListings(page: number = 0, limit: number = 20): Promise<any> {
    return this.cachedRequest(`feed/get?page=${page}&limit=${limit}`, { method: 'GET' });
  }

  // Alias for compatibility
  public async getFeed(page: number = 0, limit: number = 20): Promise<any> {
    return this.getContentFeed(page, limit);
  }

  // Get cities
  public async getCities(): Promise<any> {
    return this.cachedRequest('city/getAll', { method: 'GET' });
  }
}

// Export singleton instance
export const apiService = ApiService.getInstance();
export default apiService;
