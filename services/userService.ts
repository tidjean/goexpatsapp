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
   * Initialise le service utilisateur
   */
  async initialize(): Promise<void> {
    try {
      // Récupérer les informations utilisateur depuis le cache
      const cachedUser = wx.getStorageSync('userProfile');
      if (cachedUser) {
        this.currentUser = cachedUser;
      }

      // Vérifier la session
      await this.checkSession();
    } catch (error) {
      console.error('Error initializing user service:', error);
    }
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

      // Authentifier avec le serveur
      // Note: Import dynamique pour éviter les dépendances circulaires
      const app = getApp<IAppOption>();
      const authResult = await new Promise<any>((resolve, reject) => {
        app.callApi({
          url: 'auth/login',
          method: 'POST',
          data: { code: loginResult.code },
          success: resolve,
          fail: reject
        });
      });

      this.currentUser = authResult.data.user;
      this.saveUserData(authResult.data.user);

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
            // Authentifier avec le serveur
            const app = getApp<IAppOption>();
            app.callApi({
              url: 'auth/login',
              method: 'POST',
              data: { code: res.code },
              success: (authRes: any) => {
                if (authRes.data && authRes.data.user) {
                  this.currentUser = authRes.data.user;
                  this.saveUserData(authRes.data.user);
                  if (callback) callback(authRes.data.user);
                } else {
                  console.error('Login failed: Invalid response');
                  if (callback) callback(null);
                }
              },
              fail: (error) => {
                console.error('Login API call failed:', error);
                if (callback) callback(null);
              }
            });
          } else {
            console.error('Login failed: No code received');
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
        callback(this.currentUser);
        return;
      }

      // Sinon, essayer de récupérer depuis le storage
      const userData = wx.getStorageSync('user');
      if (userData && typeof userData === 'object') {
        this.currentUser = userData;
        callback(userData);
        return;
      }

      // Si pas d'utilisateur, en créer un basique
      const defaultUser = {
        id: '',
        openid: '',
        nickname: 'Utilisateur',
        avatar: '',
        city: '',
        language: 'fr',
        account: 'guest',
        isAdmin: false,
        uid: '',
        preferences: {},
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString()
      };

      this.currentUser = defaultUser;
      callback(defaultUser);
    } catch (error) {
      console.error('Error in getUser:', error);
      // Retourner un utilisateur par défaut en cas d'erreur
      const fallbackUser = {
        id: '',
        openid: '',
        nickname: 'Utilisateur',
        avatar: '',
        city: '',
        language: 'fr',
        account: 'guest',
        isAdmin: false,
        uid: '',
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
      // Fallback to default user
      callback({
        id: '',
        openid: '',
        nickname: 'Utilisateur',
        avatar: '',
        city: '',
        language: 'fr',
        account: 'guest',
        isAdmin: false,
        uid: '',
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