// GoExpats User Service - Gestion des utilisateurs
// Version restaurée avec authentification robuste

interface UserProfile {
  id: string;
  openid: string;
  nickname: string;
  avatar: string;
  city?: string;
  language: string;
  preferences: Record<string, any>;
  createdAt: string;
  lastLoginAt: string;
  account?: string;
  isAdmin?: boolean;
  uid?: string;
}

export class UserService {
  private currentUser: UserProfile | null = null;

  /**
   * Normalise les données utilisateur pour la comparaison
   * Supprime les champs qui changent à chaque appel (comme lastLoginAt)
   */
  private normalizeUserData(user: any): any {
    if (!user) return null;
    
    // Créer une copie des données sans les champs qui changent
    const normalized = { ...user };
    delete normalized.lastLoginAt; // Ce champ change à chaque connexion
    delete normalized.createdAt; // Peut avoir des variations de format
    
    // Normaliser les champs optionnels
    normalized.account = normalized.account || 'noregistered';
    normalized.isAdmin = normalized.isAdmin || false;
    normalized.city = normalized.city || '';
    normalized.avatar = normalized.avatar || '';
    
    return normalized;
  }

  /**
   * Initialise le service utilisateur
   */
  async initialize(): Promise<void> {
    try {
      // Récupérer les informations utilisateur depuis le cache (clé correcte)
      const cachedUser = wx.getStorageSync('user');
      console.log('Cached user found:', cachedUser);

      // Vérifier la session
      const sessionValid = await this.checkSession();
      console.log('Initializing user service, session valid:', sessionValid);
      
      // TOUJOURS faire l'appel user/get au démarrage pour vérifier les données
      console.log('Making user/get call at startup...');
      
      // Si pas de session valide, faire d'abord wx.login
      if (!sessionValid) {
        console.log('Session invalid, doing wx.login first...');
        wx.login({
          success: (loginRes) => {
            if (loginRes.code) {
              console.log('WeChat login code obtained:', loginRes.code);
              this.makeUserGetCall(cachedUser, loginRes.code);
            } else {
              console.error('Failed to get WeChat code');
              this.markUserReady();
            }
          },
          fail: (error) => {
            console.error('wx.login failed:', error);
            this.markUserReady();
          }
        });
      } else {
        // Même avec une session valide, on a besoin d'un nouveau code temporaire pour l'API
        console.log('Session valid but getting fresh WeChat code for API call...');
        wx.login({
          success: (loginRes) => {
            if (loginRes.code) {
              console.log('Fresh WeChat login code obtained:', loginRes.code);
              this.makeUserGetCall(cachedUser, loginRes.code);
            } else {
              console.error('Failed to get fresh WeChat code');
              this.markUserReady();
            }
          },
          fail: (error) => {
            console.error('wx.login failed:', error);
            this.markUserReady();
          }
        });
      }
      
    } catch (error) {
      console.error('Error initializing user service:', error);
      this.markUserReady();
    }
  }

  /**
   * Fait l'appel user/get et compare avec le cache
   */
  private makeUserGetCall(cachedUser: any, wechatCode?: string): void {
    console.log('Making user/get API call with code:', wechatCode);
    
    // Si pas de code WeChat, on doit en obtenir un
    if (!wechatCode) {
      console.log('No WeChat code provided, getting one...');
      wx.login({
        success: (loginRes) => {
          if (loginRes.code) {
            console.log('WeChat code obtained in makeUserGetCall:', loginRes.code);
            this.makeUserGetCall(cachedUser, loginRes.code);
          } else {
            console.error('Failed to get WeChat code in makeUserGetCall');
            this.markUserReady();
          }
        },
        fail: (error) => {
          console.error('wx.login failed in makeUserGetCall:', error);
          this.markUserReady();
        }
      });
      return;
    }
    
    // Préparer un utilisateur temporaire avec le code WeChat
    const tempUser = {
      wechatId: wechatCode,
      code: wechatCode,
      nickname: 'temporary',
      account: 'temporary'
    };
    wx.setStorageSync('user', tempUser);
    console.log('Temporary user stored for API call:', tempUser);
    
    const app = getApp<IAppOption>();
    app.callApi({
      url: '?object=user&action=get',
      method: 'GET',
      success: (userRes: any) => {
        console.log('user/get API call successful:', userRes);
        
        // L'API retourne les données dans userRes.data.obj
        if (userRes.data && userRes.data.obj && typeof userRes.data.obj === 'object') {
          const apiData = userRes.data.obj;
          console.log('API user data:', apiData);
          
          const serverUser = {
            id: apiData.uid || apiData.id || '',
            openid: apiData.wechatId || apiData.openid || '',
            nickname: apiData.name || apiData.username || apiData.nickname || 'anonymous',
            avatar: apiData.userImg || apiData.avatar || '',
            city: apiData.city || '',
            language: apiData.language || 'fr',
            account: apiData.account || 'noregistered',
            isAdmin: apiData.isAdmin || false,
            uid: apiData.uid || apiData.id || '',
            code: apiData.wechatId || apiData.openid || apiData.code || '',
            wechatId: apiData.wechatId || apiData.openid || '',
            preferences: apiData.preferences || {},
            createdAt: apiData.createdAt || new Date().toISOString(),
            lastLoginAt: new Date().toISOString()
          };
          
          console.log('Server user data processed:', serverUser);
          
          // Comparer avec le cache existant
          if (cachedUser && cachedUser.nickname !== 'temporary') {
            const serverUserStr = JSON.stringify(this.normalizeUserData(serverUser));
            const cachedUserStr = JSON.stringify(this.normalizeUserData(cachedUser));
            
            if (serverUserStr !== cachedUserStr) {
              console.log('User data differs between server and cache, updating cache and restarting app');
              console.log('Old cached:', cachedUserStr);
              console.log('New server:', serverUserStr);
              
              // Mettre à jour le cache avec les nouvelles données
              wx.setStorageSync('user', serverUser);
              this.currentUser = serverUser;
              console.log('Cache updated with server data');
              
              // Relancer l'app après un court délai pour appliquer les changements
              setTimeout(() => {
                wx.reLaunch({
                  url: '/pages/index/index'
                });
              }, 100);
              return;
            } else {
              console.log('User data is consistent between server and cache, updating currentUser with server data');
              // Même si les données sont identiques, utiliser les données fraîches du serveur
              this.currentUser = serverUser;
            }
          } else {
            console.log('No valid cached user or was temporary, saving server data');
            // Premier démarrage ou utilisateur temporaire -> sauvegarder les données du serveur
            wx.setStorageSync('user', serverUser);
            this.currentUser = serverUser;
            console.log('Cache initialized with server data');
          }
          
          console.log('Final currentUser after processing:', this.currentUser);
          console.log('Final storage user after processing:', wx.getStorageSync('user'));
        } else {
          console.log('API response does not contain valid user data:', userRes);
          // Si l'API ne retourne pas de données valides, créer un utilisateur anonymous
          const anonymousUser = {
            id: '',
            openid: '',
            nickname: 'anonymous',
            avatar: '',
            city: '',
            language: 'fr',
            account: 'noregistered',
            isAdmin: false,
            uid: '',
            code: '',
            wechatId: '',
            preferences: {},
            createdAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString()
          };
          
          // Sauvegarder l'utilisateur anonymous
          wx.setStorageSync('user', anonymousUser);
          this.currentUser = anonymousUser;
          console.log('Created anonymous user due to invalid API response');
        }
        
        this.markUserReady();
      },
      fail: (error: any) => {
        console.error('user/get API call failed:', error);
        this.markUserReady();
      }
    });
  }

  /**
   * Marque l'utilisateur comme prêt et traite la queue
   */
  private markUserReady(): void {
    const app = getApp<IAppOption>();
    app.globalData.userReady = true;
    console.log('User marked as ready, processing API queue...');
    this.processApiQueue();
  }

  /**
   * Méthode utilitaire pour vérifier l'état du cache
   */
  public getCacheStatus(): { currentUser: any, storageUser: any } {
    const storageUser = wx.getStorageSync('user');
    return {
      currentUser: this.currentUser,
      storageUser: storageUser
    };
  }

  /**
   * Vérifie la validité de la session
   */
  async checkSession(): Promise<boolean> {
    return new Promise((resolve) => {
      wx.checkSession({
        success: () => {
          console.log('Session is valid');
          resolve(true);
        },
        fail: () => {
          console.log('Session expired, need to re-authenticate');
          this.clearUserData();
          resolve(false);
        }
      });
    });
  }

  /**
   * Authentification automatique avec WeChat
   */
  async autoLogin(): Promise<UserProfile | null> {
    try {
      // Vérifier d'abord la session
      const sessionValid = await this.checkSession();
      if (!sessionValid) {
        return await this.loginAsync();
      }

      return this.currentUser;
    } catch (error) {
      console.error('Auto login failed:', error);
      return null;
    }
  }

  /**
   * Connexion utilisateur asynchrone
   */
  async loginAsync(): Promise<UserProfile | null> {
    try {
      // Obtenir le code WeChat
      const loginResult = await this.getWeChatCode();

      // Stocker temporairement le code WeChat pour que callApi puisse l'utiliser
      const tempUser = {
        wechatId: loginResult.code,
        code: loginResult.code,
        nickname: 'temporary', // Marqueur pour identifier cet utilisateur temporaire
        account: 'temporary'
      };
      wx.setStorageSync('user', tempUser);
      console.log('Temporary user stored in loginAsync:', tempUser);

      // Récupérer les données utilisateur avec l'API user/get
      const app = getApp<IAppOption>();
      const userResult = await new Promise<any>((resolve, reject) => {
        app.callApi({
          url: 'user/get',
          method: 'GET',
          success: resolve,
          fail: reject
        }); // Enlever noUser pour que callApi ajoute le code WeChat
      });

      // Transformer les données en format UserProfile - Respecter exactement l'API
      const userData: UserProfile = {
        id: userResult.data.id || userResult.data.uid || '',
        openid: userResult.data.wechatId || userResult.data.openid || '',
        nickname: userResult.data.nickName || userResult.data.nickname || 'anonymous', // Respecter l'API
        avatar: userResult.data.userImg || userResult.data.avatar || '',
        city: userResult.data.city || '',
        language: userResult.data.language || 'fr',
        account: userResult.data.account || 'noregistered', // Respecter l'API
        isAdmin: userResult.data.isAdmin || false,
        uid: userResult.data.uid || userResult.data.id || '',
        preferences: userResult.data.preferences || {},
        createdAt: userResult.data.createdAt || new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      };

      this.currentUser = userData;
      this.saveUserData(userData);

      return this.currentUser;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  /**
   * Méthode login pour compatibilité avec l'ancien code
   * @param callback Fonction de callback optionnelle
   */
  login(callback?: (user: any) => void): void {
    try {
      wx.login({
        success: (res) => {
          if (res.code) {
            console.log('WeChat login code:', res.code);
            
            // Stocker temporairement le code WeChat pour que callApi puisse l'utiliser
            const tempUser = {
              wechatId: res.code,
              code: res.code,
              nickname: 'temporary', // Marqueur pour identifier cet utilisateur temporaire
              account: 'temporary'
            };
            wx.setStorageSync('user', tempUser);
            console.log('Temporary user stored:', tempUser);
            
            // Récupérer les données utilisateur avec l'API user/get
            const app = getApp<IAppOption>();
            app.callApi({
              url: '?object=user&action=get',
              method: 'GET',
              success: (userRes: any) => {
                if (userRes.data && typeof userRes.data === 'object') {
                  // Utiliser exactement les données retournées par l'API
                  const userData = {
                    id: userRes.data.id || userRes.data.uid || '',
                    openid: userRes.data.wechatId || userRes.data.openid || '',
                    nickname: userRes.data.nickName || userRes.data.nickname || 'anonymous', // Respecter l'API
                    avatar: userRes.data.userImg || userRes.data.avatar || '',
                    city: userRes.data.city || '',
                    language: userRes.data.language || 'fr',
                    account: userRes.data.account || 'noregistered', // Respecter l'API
                    isAdmin: userRes.data.isAdmin || false,
                    uid: userRes.data.uid || userRes.data.id || '',
                    code: userRes.data.wechatId || userRes.data.openid || userRes.data.code || '', // Utiliser l'identifiant permanent de l'API
                    wechatId: userRes.data.wechatId || userRes.data.openid || '',
                    preferences: userRes.data.preferences || {},
                    createdAt: userRes.data.createdAt || new Date().toISOString(),
                    lastLoginAt: new Date().toISOString()
                  };

                  this.currentUser = userData;
                  this.saveUserData(userData);
                  console.log('User data loaded successfully from user/get:', userData);
                  if (callback) callback(userData);
                } else {
                  console.error('Login failed: Invalid response from user/get');
                  if (callback) callback(null);
                }
              },
              fail: (error) => {
                console.error('User/get API call failed:', error);
                if (callback) callback(null);
              }
            }); // Enlever noUser pour que callApi ajoute le code WeChat
          } else {
            console.error('Login failed: No code received from WeChat');
            if (callback) callback(null);
          }
        },
        fail: (error) => {
          console.error('WeChat login failed:', error);
          if (callback) callback(null);
        }
      });
    } catch (error) {
      console.error('Error in login:', error);
      if (callback) callback(null);
    }
  }

  /**
   * Obtient le code WeChat pour l'authentification
   */
  private getWeChatCode(): Promise<any> {
    return new Promise((resolve, reject) => {
      wx.login({
        success: resolve,
        fail: reject
      });
    });
  }

  /**
   * Sauvegarde les informations utilisateur
   */
  saveUserInfo(userInfo: any): void {
    try {
      wx.setStorageSync('wechatUserInfo', userInfo);

      // Mettre à jour le profil utilisateur si il existe
      if (this.currentUser) {
        this.currentUser.nickname = userInfo.nickName;
        this.currentUser.avatar = userInfo.avatarUrl;
        this.saveUserData(this.currentUser);
      }
    } catch (error) {
      console.error('Error saving user info:', error);
    }
  }

  /**
   * Sauvegarde le profil utilisateur complet
   */
  private saveUserData(user: UserProfile): void {
    try {
      // Sauvegarder sous les deux clés pour compatibilité
      wx.setStorageSync('user', user);
      wx.setStorageSync('userProfile', user);

      // Mettre à jour les données globales
      const app = getApp<IAppOption>();
      app.globalData.userInfo = {
        nickName: user.nickname,
        avatarUrl: user.avatar,
        // Autres propriétés wx.UserInfo si nécessaire
      } as any;
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  }

  /**
   * Efface les données utilisateur
   */
  clearUserData(): void {
    try {
      this.currentUser = null;
      wx.removeStorageSync('userProfile');
      wx.removeStorageSync('wechatUserInfo');
      wx.removeStorageSync('session');

      // Nettoyer les données globales
      const app = getApp<IAppOption>();
      app.globalData.userInfo = undefined;
      app.globalData.session = '';
    } catch (error) {
      console.error('Error clearing user data:', error);
    }
  }

  /**
   * Déconnexion
   */
  async logout(): Promise<void> {
    try {
      this.clearUserData();

      // Optionnel: informer le serveur de la déconnexion
      // await apiService.logout();

      console.log('User logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  /**
   * Traite la queue des appels API en attente
   */
  processApiQueue(): void {
    try {
      const app = getApp<IAppOption>();
      if (app.globalData.apiQueue && app.globalData.apiQueue.length > 0) {
        console.log('Processing API queue:', app.globalData.apiQueue.length, 'calls pending');
        
        // Traiter tous les appels en attente
        const pendingCalls = [...app.globalData.apiQueue];
        app.globalData.apiQueue = []; // Vider la queue
        
        pendingCalls.forEach((apiCall, index) => {
          console.log('Processing queued API call:', index, apiCall.url);
          
          // Si l'appel avait besoin du code utilisateur, l'ajouter maintenant
          if (apiCall._needsUserCode) {
            this.getUser((userData: any) => {
              if (userData == null) {
                userData = { wechatId: '' };
              }
              console.log('Adding user code to queued call:', userData.wechatId);
              
              const api = wx.getStorageSync('api') || { api: 'none' };
              const sym = apiCall.url.includes('?') ? '&' : '?';
              apiCall.url = apiCall.url + sym + 'code=' + userData.wechatId + '&session=' + app.globalData.session + '&api=' + api.api;
              
              // Supprimer le marqueur
              delete apiCall._needsUserCode;
              
              console.log('Final queued API URL:', apiCall.url);
              wx.request(apiCall);
            });
          } else {
            // Appel qui n'avait pas besoin du code utilisateur
            wx.request(apiCall);
          }
        });
      }
    } catch (error) {
      console.error('Error processing API queue:', error);
    }
  }

  /**
   * Obtient le profil utilisateur actuel
   */
  getCurrentUser(): UserProfile | null {
    return this.currentUser;
  }

  /**
   * Vérifie si l'utilisateur est connecté
   */
  isLoggedIn(): boolean {
    return this.currentUser !== null;
  }

  /**
   * Met à jour les préférences utilisateur
   */
  async updatePreferences(preferences: Record<string, any>): Promise<void> {
    try {
      if (!this.currentUser) {
        throw new Error('No user logged in');
      }

      this.currentUser.preferences = {
        ...this.currentUser.preferences,
        ...preferences
      };

      this.saveUserData(this.currentUser);

      // Optionnel: synchroniser avec le serveur
      // await apiService.updateUserPreferences(preferences);
    } catch (error) {
      console.error('Error updating preferences:', error);
      throw error;
    }
  }

  /**
   * Méthode getUser pour compatibilité avec l'ancien code
   * @param callback Fonction de callback qui reçoit l'utilisateur
   */
  getUser(callback: (user: any) => void): void {
    try {
      // Si on a déjà un utilisateur en cache, l'utiliser
      if (this.currentUser) {
        console.log('getUser: returning currentUser:', this.currentUser);
        callback(this.currentUser);
        return;
      }

      // Sinon, essayer de récupérer depuis le storage
      const userData = wx.getStorageSync('user');
      console.log('getUser: userData from storage:', userData);
      if (userData && typeof userData === 'object') {
        this.currentUser = userData;
        console.log('getUser: using stored user:', userData);
        callback(userData);
        return;
      }

      // Si pas d'utilisateur, retourner un utilisateur anonymous comme l'API
      const anonymousUser = {
        id: '',
        openid: '',
        nickname: 'anonymous',
        avatar: '',
        city: '',
        language: 'fr',
        account: 'noregistered',
        isAdmin: false,
        uid: '',
        wechatId: '',
        preferences: {},
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      };

      this.currentUser = anonymousUser;
      callback(anonymousUser);
    } catch (error) {
      console.error('Error in getUser:', error);
      // Retourner un utilisateur anonymous en cas d'erreur
      const fallbackUser = {
        id: '',
        openid: '',
        nickname: 'anonymous',
        avatar: '',
        city: '',
        language: 'fr',
        account: 'noregistered',
        isAdmin: false,
        uid: '',
        wechatId: '',
        preferences: {},
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      };
      callback(fallbackUser);
    }
  }

  /**
   * Méthode getContent pour récupérer le contenu utilisateur
   * @param uid ID de l'utilisateur
   * @param callback Fonction de callback
   */
  getContent(uid: string, callback: (content: any) => void): void {
    try {
      // Pour l'instant, retourner un contenu vide
      // Cette méthode peut être implémentée selon les besoins
      callback({
        listings: [],
        reviews: [],
        events: [],
        classifieds: []
      });
    } catch (error) {
      console.error('Error in getContent:', error);
      callback({
        listings: [],
        reviews: [],
        events: [],
        classifieds: []
      });
    }
  }

  /**
   * Méthode save pour sauvegarder des données utilisateur
   * @param data Données à sauvegarder
   * @param callback Fonction de callback
   */
  save(data: any, callback?: () => void): void {
    try {
      // Sauvegarder les données utilisateur
      if (this.currentUser) {
        this.currentUser = { ...this.currentUser, ...data };
        this.saveUserData(this.currentUser);
      }

      // Optionnel: synchroniser avec le serveur
      const app = getApp<IAppOption>();
      app.callApi({
        url: 'user/save',
        method: 'POST',
        data: data,
        success: (res) => {
          if (callback) callback();
        },
        fail: (error) => {
          console.error('Save user data failed:', error);
          if (callback) callback();
        }
      });
    } catch (error) {
      console.error('Error in save:', error);
      if (callback) callback();
    }
  }

  /**
   * Méthode createAccount pour créer un compte utilisateur
   * @param data Données du compte
   * @param callback Fonction de callback
   */
  createAccount(data: any, callback?: (result: any) => void): void {
    try {
      const app = getApp<IAppOption>();
      app.callApi({
        url: 'user/create',
        method: 'POST',
        data: data,
        success: (res) => {
          if (res.data && res.data.success) {
            this.currentUser = res.data.user;
            this.saveUserData(res.data.user);
            if (callback) callback(res.data);
          } else {
            console.error('Create account failed');
            if (callback) callback(null);
          }
        },
        fail: (error) => {
          console.error('Create account API call failed:', error);
          if (callback) callback(null);
        }
      });
    } catch (error) {
      console.error('Error in createAccount:', error);
      if (callback) callback(null);
    }
  }

  /**
   * Méthode saveAvatar pour sauvegarder l'avatar
   * @param wechatId ID WeChat
   * @param callback Fonction de callback
   */
  saveAvatar(wechatId: string, callback?: (result: any) => void): void {
    try {
      const app = getApp<IAppOption>();
      app.callApi({
        url: 'user/avatar',
        method: 'POST',
        data: { wechatId },
        success: (res) => {
          if (callback) callback(res.data);
        },
        fail: (error) => {
          console.error('Save avatar failed:', error);
          if (callback) callback(null);
        }
      });
    } catch (error) {
      console.error('Error in saveAvatar:', error);
      if (callback) callback(null);
    }
  }

  /**
   * Méthode showMikeModal pour afficher le modal Mike
   */
  showMikeModal(): void {
    try {
      wx.showModal({
        title: 'Mike Official Account',
        content: 'Follow Mike for exclusive updates and features!',
        showCancel: true,
        confirmText: 'Follow',
        cancelText: 'Later',
        success: (res) => {
          if (res.confirm) {
            // Rediriger vers le compte officiel
            console.log('User wants to follow Mike');
          }
        }
      });
    } catch (error) {
      console.error('Error in showMikeModal:', error);
    }
  }

  /**
   * Méthode search pour rechercher des utilisateurs
   * @param query Requête de recherche
   * @param callback Fonction de callback
   */
  search(query: string, callback: (results: any[]) => void): void {
    try {
      const app = getApp<IAppOption>();
      app.callApi({
        url: 'user/search',
        method: 'POST',
        data: { query },
        success: (res) => {
          if (res.data && res.data.results) {
            callback(res.data.results);
          } else {
            callback([]);
          }
        },
        fail: (error) => {
          console.error('Search users failed:', error);
          callback([]);
        }
      });
    } catch (error) {
      console.error('Error in search:', error);
      callback([]);
    }
  }

  /**
   * Méthode getArticlesUnread pour récupérer les articles non lus
   * @param callback Fonction de callback
   */
  getArticlesUnread(callback: (count: number) => void): void {
    try {
      const app = getApp<IAppOption>();
      app.callApi({
        url: 'user/articles/unread',
        method: 'GET',
        success: (res) => {
          if (res.data && typeof res.data.count === 'number') {
            callback(res.data.count);
          } else {
            callback(0);
          }
        },
        fail: (error) => {
          console.error('Get articles unread failed:', error);
          callback(0);
        }
      });
    } catch (error) {
      console.error('Error in getArticlesUnread:', error);
      callback(0);
    }
  }

  /**
   * Méthode userGetNbNotification pour récupérer le nombre de notifications
   * @param callback Fonction de callback
   */
  userGetNbNotification(callback: (notifications: any) => void): void {
    try {
      const app = getApp<IAppOption>();
      app.callApi({
        url: 'user/getNotificationNB',
        method: 'GET',
        success: (res) => {
          if (res.data && res.data.obj) {
            callback(res.data.obj);
          } else {
            // Fallback object with default values
            callback({
              notification: 0,
              message: 0,
              stuff: 0,
              moderation: {},
              moderationBanner: 0,
              banner: 0,
              moderationTotal: 0,
              articles: 0,
              tickets: 0
            });
          }
        },
        fail: (error) => {
          console.error('Get notifications count failed:', error);
          // Return default object on error
          callback({
            notification: 0,
            message: 0,
            stuff: 0,
            moderation: {},
            moderationBanner: 0,
            banner: 0,
            moderationTotal: 0,
            articles: 0,
            tickets: 0
          });
        }
      });
    } catch (error) {
      console.error('Error in userGetNbNotification:', error);
      callback({
        notification: 0,
        message: 0,
        stuff: 0,
        moderation: {},
        moderationBanner: 0,
        banner: 0,
        moderationTotal: 0,
        articles: 0,
        tickets: 0
      });
    }
  }

  /**
   * Méthode isMikeFriend pour vérifier si l'utilisateur est ami avec Mike
   * @param callback Fonction de callback
   */
  isMikeFriend(callback: (isFriend: boolean) => void): void {
    try {
      const app = getApp<IAppOption>();
      app.callApi({
        url: 'user/mike/friend',
        method: 'GET',
        success: (res) => {
          if (res.data && typeof res.data.isFriend === 'boolean') {
            callback(res.data.isFriend);
          } else {
            callback(false);
          }
        },
        fail: (error) => {
          console.error('Check Mike friend failed:', error);
          callback(false);
        }
      });
    } catch (error) {
      console.error('Error in isMikeFriend:', error);
      callback(false);
    }
  }

  /**
   * Méthode isFellowingOfficialAccountPlus pour vérifier si l'utilisateur suit le compte officiel
   * @param callback Fonction de callback
   */
  isFellowingOfficialAccountPlus(callback: (isFollowing: boolean) => void): void {
    try {
      const app = getApp<IAppOption>();
      app.callApi({
        url: 'user/official/following',
        method: 'GET',
        success: (res) => {
          if (res.data && typeof res.data.isFollowing === 'boolean') {
            callback(res.data.isFollowing);
          } else {
            callback(false);
          }
        },
        fail: (error) => {
          console.error('Check official account following failed:', error);
          callback(false);
        }
      });
    } catch (error) {
      console.error('Error in isFellowingOfficialAccountPlus:', error);
      callback(false);
    }
  }

  /**
   * Méthode withdraw pour retirer de l'argent
   * @param callback Fonction de callback
   */
  withdraw(callback?: () => void): void {
    try {
      const app = getApp<IAppOption>();
      app.callApi({
        url: 'user/withdraw',
        method: 'POST',
        success: (res) => {
          if (callback) callback();
        },
        fail: (error) => {
          console.error('Withdraw failed:', error);
          if (callback) callback();
        }
      });
    } catch (error) {
      console.error('Error in withdraw:', error);
      if (callback) callback();
    }
  }

  /**
   * Méthode getAmountMoney pour récupérer le montant d'argent
   * @param callback Fonction de callback
   */
  getAmountMoney(callback: (amount: number) => void): void {
    try {
      const app = getApp<IAppOption>();
      app.callApi({
        url: 'user/money/amount',
        method: 'GET',
        success: (res) => {
          if (res.data && typeof res.data.amount === 'number') {
            callback(res.data.amount);
          } else {
            callback(0);
          }
        },
        fail: (error) => {
          console.error('Get amount money failed:', error);
          callback(0);
        }
      });
    } catch (error) {
      console.error('Error in getAmountMoney:', error);
      callback(0);
    }
  }

  /**
   * Vérifie si l'utilisateur actuel est un administrateur
   * @returns true si l'utilisateur est admin, false sinon
   */
  isAdmin(): boolean {
    return this.currentUser?.isAdmin === true;
  }
}

// Instance singleton
export const userService = new UserService();

// Exports pour compatibilité
export function getUser(callback: (user: any) => void): void {
  userService.getUser((user) => {
    // Ensure we never pass null or undefined
    if (user && typeof user === 'object') {
      callback(user);
    } else {
      // Fallback to anonymous user like API
      callback({
        id: '',
        openid: '',
        nickname: 'anonymous',
        avatar: '',
        city: '',
        language: 'fr',
        account: 'noregistered',
        isAdmin: false,
        uid: '',
        wechatId: '',
        preferences: {},
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      });
    }
  });
}

export function login(callback?: (user: any) => void): void {
  userService.login(callback);
}

export function save(data: any, callback?: () => void): void {
  userService.save(data, callback);
}

export function createAccount(data: any, callback?: (result: any) => void): void {
  userService.createAccount(data, callback);
}

export function saveAvatar(wechatId: string, callback?: (result: any) => void): void {
  userService.saveAvatar(wechatId, callback);
}

export function showMikeModal(): void {
  userService.showMikeModal();
}

export function search(query: string, callback: (results: any[]) => void): void {
  userService.search(query, callback);
}

export function getContent(uid: string, callback: (content: any) => void): void {
  userService.getContent(uid, callback);
}

export function getArticlesUnread(callback: (count: number) => void): void {
  userService.getArticlesUnread(callback);
}

export function userGetNbNotification(callback: (notifications: any) => void): void {
  userService.userGetNbNotification(callback);
}

export function isMikeFriend(callback: (isFriend: boolean) => void): void {
  userService.isMikeFriend(callback);
}

export function isFellowingOfficialAccountPlus(callback: (isFollowing: boolean) => void): void {
  userService.isFellowingOfficialAccountPlus(callback);
}

export function withdraw(callback?: () => void): void {
  userService.withdraw(callback);
}

export function getAmountMoney(callback: (amount: number) => void): void {
  userService.getAmountMoney(callback);
}

export function isAdmin(): boolean {
  return userService.isAdmin();
}