// GoExpats User Service - Version simplifiée
// Gestion unifiée des utilisateurs avec authentification WeChat
// Note: getApp() is a global WeChat Mini Program function, declared in typings/index.d.ts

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
	// Backward compatibility properties
	name?: string;
	userImg?: string;
	cityDisplay?: string;
	wechatId?: string;
}

interface ApiResponse {
	data: {
		obj?: any;
		[key: string]: any;
	};
}

export class UserService {
	private currentUser: UserProfile | null = null;
	private readonly STORAGE_KEY = 'user';
	private readonly TEMP_USER_MARKER = 'temporary';
	private initializationInProgress = false;
	private userReadyResolvers: (() => void)[] = [];
	private userChangeListeners: ((user: UserProfile | null) => void)[] = [];

	/**
	 * Subscribe to user changes
	 */
	onUserChange(callback: (user: UserProfile | null) => void): () => void {
		this.userChangeListeners.push(callback);
		
		// Return unsubscribe function
		return () => {
			const index = this.userChangeListeners.indexOf(callback);
			if (index > -1) {
				this.userChangeListeners.splice(index, 1);
			}
		};
	}

	/**
	 * Notify all listeners of user changes
	 */
	private notifyUserChange(): void {
		this.userChangeListeners.forEach(callback => {
			try {
				callback(this.currentUser);
			} catch (error) {
				console.error('Error in user change listener:', error);
			}
		});
	}

	/**
	 * Initialise le service utilisateur
	 */
	async initialize(): Promise<void> {
		console.log('=== USER SERVICE INITIALIZATION STARTED ===');
		
		// Prevent multiple initializations
		if (this.initializationInProgress) {
			console.log('=== USER SERVICE INITIALIZATION ALREADY IN PROGRESS ===');
			return new Promise((resolve) => {
				this.userReadyResolvers.push(resolve);
			});
		}

		this.initializationInProgress = true;

		try {
			const cachedUser = this.getCachedUser();
			console.log('=== CACHED USER ===', cachedUser);

			// Always get WeChat code for authentication
			console.log('=== GETTING WECHAT CODE ===');
			const wechatCode = await this.getWeChatCode();
			console.log('=== WECHAT CODE RECEIVED ===', wechatCode);

			// If we have a valid cached user, use it immediately and set userReady = true
			if (cachedUser && cachedUser.nickname !== this.TEMP_USER_MARKER && cachedUser.nickname !== 'anonymous') {
				console.log('=== USING CACHED USER - SETTING USER READY TRUE ===');
				this.currentUser = cachedUser;
				
				// Set userReady to true immediately so other API calls can proceed
				const app = getApp<IAppOption>();
				if (app && app.globalData) {
					app.globalData.userReady = true;
					console.log('=== USER READY SET TO TRUE (CACHED USER) ===', app.globalData.userReady);
				}
				
				// Process any queued API calls immediately
				this.processApiQueue();
				
				// Authenticate with server in background (don't await)
				this.authenticateUserInBackground(cachedUser, wechatCode);
			} else {
				console.log('=== NO VALID CACHED USER - WAITING FOR SERVER ===');
				// No valid cached user, other API calls must wait
				await this.authenticateUser(cachedUser, wechatCode);
				this.markUserReady();
			}
		} catch (error) {
			console.error('Error initializing user service:', error);
			this.createAnonymousUser();
			this.markUserReady();
		} finally {
			this.initializationInProgress = false;
			console.log('=== USER SERVICE INITIALIZATION COMPLETED ===');
		}
	}

	/**
	 * Authentifie l'utilisateur avec le serveur en arrière-plan
	 */
	private authenticateUserInBackground(cachedUser: any, wechatCode: string): void {
		console.log('=== BACKGROUND AUTHENTICATION STARTED ===');
		
		// Run authentication in background without blocking
		this.authenticateUser(cachedUser, wechatCode).catch((error) => {
			console.error('Background authentication failed:', error);
			// If background auth fails, we keep the cached user
		});
	}

	/**
	 * Authentifie l'utilisateur avec le serveur
	 */
	private async authenticateUser(cachedUser: any, wechatCode: string): Promise<void> {
		// Stocker un utilisateur temporaire pour l'API
		this.storeTempUser(wechatCode);

		const app = getApp<IAppOption>();
		if (!app || !app.globalData) {
			console.error('App or globalData not available for authentication');
			throw new Error('App not available');
		}
		
		try {
			console.log('=== CALLING USER/GET API ===');
			const userRes = await this.callUserGetApi(app);

			if (this.isValidApiResponse(userRes)) {
				const serverUser = this.processServerUser(userRes.data.obj);
				console.log('=== SERVER USER RECEIVED ===', serverUser);

				// Always compare server user with cached user
				if (this.shouldUpdateCache(cachedUser, serverUser)) {
					console.log('=== USER DATA DIFFERS - UPDATING AND RESTARTING ===');
					this.updateUserAndRestart(serverUser);
				} else {
					console.log('=== USER DATA SAME - KEEPING CURRENT USER ===');
					// Server user is same as cached, but update current user with server data anyway
					this.currentUser = serverUser;
					this.saveUser(serverUser);
				}
			} else {
				console.log('=== USER/GET API FAILED - USING CACHED USER ===');
				// If API fails but we have a valid cached user, keep using it
				if (cachedUser && cachedUser.nickname !== this.TEMP_USER_MARKER && cachedUser.account === 'registered') {
					this.currentUser = cachedUser;
				} else {
					console.log('=== NO VALID CACHED USER - CREATING ANONYMOUS ===');
					this.createAnonymousUser();
				}
			}
		} catch (error) {
			console.error('Authentication API call failed:', error);
			// If API fails but we have a valid cached user, keep using it
			if (cachedUser && cachedUser.nickname !== this.TEMP_USER_MARKER && cachedUser.account === 'registered') {
				console.log('=== API ERROR - USING CACHED USER ===');
				this.currentUser = cachedUser;
			} else {
				console.log('=== API ERROR - NO VALID CACHED USER - CREATING ANONYMOUS ===');
				this.createAnonymousUser();
			}
		}
	}

	/**
	 * Effectue l'appel API user/get
	 */
	private callUserGetApi(app: any): Promise<ApiResponse> {
		console.log('=== CALLING USER GET API ===');
		return new Promise((resolve, reject) => {
			app.callApi({
				url: '?object=user&action=get',
				method: 'GET',
				success: (res: any) => {
					console.log('=== USER GET API SUCCESS ===', res);
					resolve(res);
				},
				fail: (error: any) => {
					console.log('=== USER GET API FAILED ===', error);
					reject(error);
				}
			});
		});
	}

	/**
	 * Obtient le code WeChat pour l'authentification
	 */
	private async getWeChatCode(): Promise<string> {
		return new Promise((resolve, reject) => {
			wx.login({
				success: (res) => {
					if (res.code) {
						resolve(res.code);
					} else {
						reject(new Error('No WeChat code received'));
					}
				},
				fail: reject,
				complete:(res ) => console.log('WeChat login process completed!!!', res)
			});
		});
	}

	/**
	 * Vérifie si la réponse API est valide
	 */
	private isValidApiResponse(userRes: any): boolean {
		return userRes?.data?.obj && typeof userRes.data.obj === 'object';
	}

	/**
	 * Traite les données utilisateur du serveur
	 */
	private processServerUser(apiData: any): UserProfile {
		return {
			id: apiData.uid || apiData.id || '',
			openid: apiData.wechatId || apiData.openid || '',
			nickname: apiData.name || apiData.username || apiData.nickname || 'anonymous',
			avatar: apiData.userImg || apiData.avatar || '',
			city: apiData.city || '',
			language: apiData.language || 'fr',
			account: apiData.account || 'noregistered',
			isAdmin: apiData.isAdmin || false,
			uid: apiData.uid || apiData.id || '',
			// Preserve additional API fields for backward compatibility
			name: apiData.name || apiData.username || apiData.nickname || 'anonymous',
			userImg: apiData.userImg || apiData.avatar || '',
			cityDisplay: apiData.cityDisplay || (apiData.city ? apiData.city.charAt(0).toUpperCase() + apiData.city.slice(1) : ''),
			wechatId: apiData.wechatId || apiData.openid || '',
			preferences: apiData.preferences || {},
			createdAt: apiData.createdAt || new Date().toISOString(),
			lastLoginAt: new Date().toISOString()
		};
	}

	/**
	 * Détermine s'il faut mettre à jour le cache
	 */
	private shouldUpdateCache(cachedUser: any, serverUser: UserProfile): boolean {
		if (!cachedUser || cachedUser.nickname === this.TEMP_USER_MARKER) {
			console.log('=== UPDATE NEEDED: No cached user or temp user ===');
			return true;
		}

		// Don't update if server user is anonymous but cached user is registered
		if (serverUser.nickname === 'anonymous' && cachedUser.account === 'registered') {
			console.log('=== UPDATE NOT NEEDED: Server anonymous but cached registered ===');
			return false;
		}

		// Compare normalized users
		const normalizedCached = this.normalizeUser(cachedUser);
		const normalizedServer = this.normalizeUser(serverUser);
		
		const isDifferent = JSON.stringify(normalizedServer) !== JSON.stringify(normalizedCached);
		
		console.log('=== USER COMPARISON ===', {
			cachedUser: normalizedCached,
			serverUser: normalizedServer,
			isDifferent: isDifferent
		});

		return isDifferent;
	}

	/**
	 * Normalise les données utilisateur pour la comparaison
	 */
	private normalizeUser(user: any): any {
		if (!user) return null;

		const normalized = { ...user };
		delete normalized.lastLoginAt;
		delete normalized.createdAt;

		normalized.account = normalized.account || 'noregistered';
		normalized.isAdmin = normalized.isAdmin || false;
		normalized.city = normalized.city || '';
		normalized.avatar = normalized.avatar || '';

		return normalized;
	}

	/**
	 * Met à jour l'utilisateur et redémarre l'app
	 */
	private updateUserAndRestart(serverUser: UserProfile): void {
		console.log('=== UPDATING USER AND RESTARTING APP ===', serverUser);
		this.saveUser(serverUser);
		this.currentUser = serverUser;

		setTimeout(() => {
			console.log('=== RELAUNCHING APP ===');
			wx.reLaunch({ url: '/pages/index/index' });
		}, 100);
	}

	/**
	 * Stocke un utilisateur temporaire pour l'API
	 */
	private storeTempUser(wechatCode: string): void {
		const tempUser = {
			wechatId: wechatCode,
			code: wechatCode,
			nickname: this.TEMP_USER_MARKER,
			account: this.TEMP_USER_MARKER
		};
		wx.setStorageSync(this.STORAGE_KEY, tempUser);
	}

	/**
	 * Récupère l'utilisateur en cache
	 */
	private getCachedUser(): any {
		try {
			return wx.getStorageSync(this.STORAGE_KEY);
		} catch (error) {
			console.error('Error getting cached user:', error);
			return null;
		}
	}

	/**
	 * Sauvegarde l'utilisateur
	 */
	private saveUser(user: UserProfile): void {
		try {
			wx.setStorageSync(this.STORAGE_KEY, user);
			wx.setStorageSync('userProfile', user);

			// Mettre à jour les données globales
			const app = getApp<IAppOption>();
			if (app && app.globalData) {
				app.globalData.userInfo = {
					nickName: user.nickname,
					avatarUrl: user.avatar,
				} as any;
			}

			// Notify listeners of user change
			this.notifyUserChange();
		} catch (error) {
			console.error('Error saving user:', error);
		}
	}

	/**
	 * Crée un utilisateur anonyme
	 */
	private createAnonymousUser(): void {
		const app = getApp<IAppOption>();
		const anonymousUser: UserProfile = {
			id: '',
			openid: '',
			nickname: 'anonymous',
			avatar: app.globalData.mediasUrl + 'profile/anonymous.png',
			city: '',
			language: 'fr',
			account: 'noregistered',
			isAdmin: false,
			uid: '',
			preferences: {},
			createdAt: new Date().toISOString(),
			lastLoginAt: new Date().toISOString()
		};

		this.currentUser = anonymousUser;
		this.saveUser(anonymousUser);
	}

	/**
	 * Marque l'utilisateur comme prêt
	 */
	private markUserReady(): void {
		console.log('=== MARKING USER AS READY ===');
		const app = getApp<IAppOption>();
		if (app && app.globalData) {
			app.globalData.userReady = true;
			console.log('=== USER READY SET TO TRUE ===', app.globalData.userReady);
		} else {
			console.error('=== CANNOT SET USER READY - APP OR GLOBALDATA NOT AVAILABLE ===', { app: !!app, globalData: !!app?.globalData });
		}
		this.processApiQueue();

		// Resolve any pending initialization promises
		this.userReadyResolvers.forEach(resolve => resolve());
		this.userReadyResolvers = [];
	}

	/**
	 * Traite la queue des appels API
	 */
	private processApiQueue(): void {
		try {
			const app = getApp<IAppOption>();
			if (!app || !app.globalData) {
				console.warn('App or globalData not available for processing API queue');
				return;
			}
			
			const queue = app.globalData.apiQueue || [];
			console.log('=== PROCESSING API QUEUE ===', { queueLength: queue.length, queue: queue.map(q => q.url || q._originalUrl) });

			if (queue.length === 0) return;

			const pendingCalls = [...queue];
			app.globalData.apiQueue = [];

			pendingCalls.forEach((apiCall, index) => {
				console.log('=== PROCESSING QUEUED CALL ===', index, apiCall.url || apiCall._originalUrl);
				this.processQueuedCall(apiCall, index);
			});
		} catch (error) {
			console.error('Error processing API queue:', error);
		}
	}

	/**
	 * Traite un appel API en queue
	 */
	private processQueuedCall(apiCall: any, index: number): void {
		if (apiCall._needsUserCode) {
			this.addUserCodeToCall(apiCall);
		} else {
			wx.request(apiCall);
		}
	}

	/**
	 * Ajoute le code utilisateur à un appel API
	 */
	private addUserCodeToCall(apiCall: any): void {
		this.getUser((userData: any) => {
			const user = userData || { wechatId: '' };
			const app = getApp<IAppOption>();
			if (!app || !app.globalData) {
				console.error('App or globalData not available for API call');
				return;
			}
			
			const api = wx.getStorageSync('api') || { api: 'none' };
			const separator = apiCall.url.includes('?') ? '&' : '?';

			apiCall.url += `${separator}code=${user.wechatId}&session=${app.globalData.session}&api=${api.api}`;
			delete apiCall._needsUserCode;

			wx.request(apiCall);
		});
	}

	// ============ API PUBLIQUE ============

	/**
	 * Vérifie la validité de la session
	 */
	async checkSession(): Promise<boolean> {
		return new Promise((resolve) => {
			wx.checkSession({
				success: () => resolve(true),
				fail: () => {
					this.clearUserData();
					resolve(false);
				}
			});
		});
	}

	/**
	 * Connexion utilisateur
	 */
	async login(callback?: (user: any) => void): Promise<void> {
		try {
			const wechatCode = await this.getWeChatCode();
			this.storeTempUser(wechatCode);

			const app = getApp<IAppOption>();
			const userRes = await this.callUserGetApi(app);

			if (this.isValidApiResponse(userRes)) {
				const userData = this.processServerUser(userRes.data.obj);
				this.currentUser = userData;
				this.saveUser(userData);

				if (callback) callback(userData);
			} else {
				if (callback) callback(null);
			}
		} catch (error) {
			console.error('Login failed:', error);
			if (callback) callback(null);
		}
	}

	/**
	 * Obtient l'utilisateur actuel
	 */
	getUser(callback: (user: any) => void): void {
		try {
			// Vérifier si le service utilisateur est prêt
			const app = getApp<IAppOption>();
			if (!app || !app.globalData || !app.globalData.userReady) {
				// Attendre que le service soit prêt
				const checkUserReady = () => {
					if (app && app.globalData && app.globalData.userReady) {
						this.getUser(callback); // Réappeler une fois prêt
					} else {
						setTimeout(checkUserReady, 100);
					}
				};
				checkUserReady();
				return;
			}

			if (this.currentUser) {
				callback(this.currentUser);
				return;
			}

			const userData = this.getCachedUser();
			if (userData && typeof userData === 'object' && userData.nickname !== this.TEMP_USER_MARKER) {
				this.currentUser = userData;
				callback(userData);
				return;
			}

			this.createAnonymousUser();
			callback(this.currentUser);
		} catch (error) {
			console.error('Error in getUser:', error);
			this.createAnonymousUser();
			callback(this.currentUser);
		}
	}

	/**
	 * get user synchronously
	 */
	getUserAsync(): UserProfile | null {
		try {
			if (this.currentUser) {
				return this.currentUser;
			}

			const userData = this.getCachedUser();
			if (userData && typeof userData === 'object' && userData.nickname !== this.TEMP_USER_MARKER) {
				this.currentUser = userData;
				return userData;
			}

			this.createAnonymousUser();
			return this.currentUser;
		} catch (error) {
			console.error('Error in getUserAsync:', error);
			this.createAnonymousUser();
			return this.currentUser;
		}
	}

	/**
	 * Sauvegarde les données utilisateur
	 */
	save(data: any, callback?: () => void): void {
		try {
			if (this.currentUser) {
				this.currentUser = { ...this.currentUser, ...data };
				this.saveUser(this.currentUser);
			}

			const app = getApp<IAppOption>();
			app.callApi({
				url: 'user/save',
				method: 'POST',
				data: data,
				success: () => callback?.(),
				fail: (error) => {
					console.error('Save user data failed:', error);
					callback?.();
				}
			});
		} catch (error) {
			console.error('Error in save:', error);
			callback?.();
		}
	}

	/**
	 * Sauvegarde l'avatar utilisateur
	 */
	saveAvatar(wechatId: string): void {
		try {
			let app = getApp<IAppOption>()
			if (!app || !app.globalData) {
				console.error('App or globalData not available for avatar save');
				return;
			}
			
			app.loading()
			app.globalData.isChoosingImage = true

			wx.chooseMedia({
				count: 1,
				sizeType: ['original', 'compressed'],
				sourceType: ['album', 'camera'],
				mediaType: ['image'],
				success(res: WechatMiniprogram.ChooseMediaSuccessCallbackResult) {
					var api = wx.getStorageSync('api')
					if (app && app.globalData) {
						app.globalData.isChoosingImage = false
						var tempFilePaths = res.tempFiles
						wx.uploadFile({
							url: app.globalData.urlApi + 'user/uploadImage/?code=' + wechatId + '&api=' + api.api,
							filePath: tempFilePaths[0].tempFilePath,
							name: 'file',
							formData: {
								'code': wechatId,
							},
							complete() {
								login(function () {
									app.refresh()
								})
							}
						})
					}
				},
				complete() {
					app.loading(false)
				},
			})
		} catch (error) {
			console.error('Error in saveAvatar:', error);
		}
	}

	/**
	 * Supprime le profil utilisateur
	 */
	deleteProfile(userId: string): void {
		try {
			const app = getApp<IAppOption>();
			app.callApi({
				url: 'user/deleteProfile',
				success: () => {
					this.clearUserData();
					wx.showToast({
						title: 'Profile deleted',
						icon: 'success',
						duration: 2000
					});
					// Redirect to login or main page
					wx.reLaunch({
						url: '/pages/index/index'
					});
				},
				fail: (error) => {
					console.error('Delete profile failed:', error);
					wx.showToast({
						title: 'Delete failed',
						icon: 'error',
						duration: 2000
					});
				}
			});
		} catch (error) {
			console.error('Error in deleteProfile:', error);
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
			wx.removeStorageSync(this.STORAGE_KEY);

			const app = getApp<IAppOption>();
			if (app && app.globalData) {
				app.globalData.userInfo = undefined;
				app.globalData.session = '';
			}

			// Notify listeners of user change
			this.notifyUserChange();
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
		} catch (error) {
			console.error('Logout error:', error);
		}
	}

	/**
	 * Met à jour les préférences utilisateur
	 */
	async updatePreferences(preferences: Record<string, any>): Promise<void> {
		if (!this.currentUser) {
			throw new Error('No user logged in');
		}

		this.currentUser.preferences = { ...this.currentUser.preferences, ...preferences };
		this.saveUser(this.currentUser);
	}

	/**
	 * Force user ready status - méthode publique pour diagnostiquer
	 */
	forceUserReady(): void {
		console.log('=== FORCE USER READY CALLED ===');
		const app = getApp<IAppOption>();
		if (app && app.globalData) {
			app.globalData.userReady = true;
			console.log('=== FORCED USER READY TO TRUE ===', app.globalData.userReady);
			this.processApiQueue();
		} else {
			console.error('=== CANNOT FORCE USER READY - NO APP OR GLOBALDATA ===');
		}
	}

	/**
	 * Vérifie si l'utilisateur est connecté
	 */
	isLoggedIn(): boolean {
		return this.currentUser !== null && this.currentUser.nickname !== 'anonymous';
	}

	/**
	 * Vérifie si l'utilisateur est administrateur
	 */
	isAdmin(): boolean {
		return this.currentUser?.isAdmin === true;
	}

	/**
	 * Obtient le profil utilisateur actuel
	 */
	getCurrentUser(): UserProfile | null {
		return this.currentUser;
	}

	/**
	 * Force refresh user data from server
	 */
	async refreshUser(): Promise<UserProfile | null> {
		try {
			if (!this.currentUser) {
				return null;
			}

			const app = getApp<IAppOption>();
			const userRes = await this.callUserGetApi(app);

			if (this.isValidApiResponse(userRes)) {
				const serverUser = this.processServerUser(userRes.data.obj);
				this.currentUser = serverUser;
				this.saveUser(serverUser);
				return serverUser;
			}
		} catch (error) {
			console.error('Failed to refresh user data:', error);
		}
		return this.currentUser;
	}

	/**
	 * Obtient le statut du cache
	 */
	getCacheStatus(): { currentUser: any, storageUser: any } {
		return {
			currentUser: this.currentUser,
			storageUser: this.getCachedUser()
		};
	}

	// ============ MÉTHODES API SPÉCIALISÉES ============

	/**
	 * Récupère le nombre de notifications
	 */
	userGetNbNotification(callback: (notifications: any) => void): void {
		const defaultNotifications = {
			notification: 0,
			message: 0,
			stuff: 0,
			moderation: {},
			moderationBanner: 0,
			banner: 0,
			moderationTotal: 0,
			articles: 0,
			tickets: 0
		};

		try {
			const app = getApp<IAppOption>();
			app.callApi({
				url: 'user/getNotificationNB',
				method: 'GET',
				success: (res) => {
					callback(res.data?.obj || defaultNotifications);
				},
				fail: (error) => {
					console.error('Get notifications failed:', error);
					callback(defaultNotifications);
				}
			});
		} catch (error) {
			console.error('Error in userGetNbNotification:', error);
			callback(defaultNotifications);
		}
	}

	/**
	 * Récupère le montant d'argent
	 */
	getAmountMoney(callback: (amount: number) => void): void {
		this.makeApiCall('user/money/amount', 'GET', null,
			(res) => callback(res.data?.amount || 0),
			() => callback(0)
		);
	}

	/**
	 * Recherche des utilisateurs
	 */
	search(query: string, callback: (results: any[]) => void): void {
		this.makeApiCall('user/search', 'POST', { query },
			(res) => callback(res.data?.results || []),
			() => callback([])
		);
	}

	/**
	 * Create a new account
	 */
	async createAccount(userData: any): Promise<void> {
		try {
			// Get WeChat code for authentication
			const wechatCode = await this.getWeChatCode();
			
			// Include WeChat code in user data
			const accountData = {
				...userData,
				code: wechatCode
			};
			const app = getApp<IAppOption>();
			app.callApi({
				url: '?object=user&action=create',
				method: 'POST',
				data: accountData,
				success: (res: any) => {
					console.log('Account creation response:', res);
					if (res.data?.success !== false) {
						// Refresh user data after account creation
						this.refreshUser();
					} else {
						console.error('Account creation failed on server:', res.data);
					}
				},
				fail: (error) => {
					console.error('Account creation failed:', error);
				}
			});
		} catch (error) {
			console.error('Error creating account:', error);
		}
	}

	/**
	 * Check if user is Mike's friend
	 */
	isMikeFriend(callback: (isFriend: boolean) => void): void {
		this.makeApiCall('user/isMikeFriend', 'GET', null,
			(res) => callback(res.data?.isFriend || false),
			() => callback(false)
		);
	}

	/**
	 * Show Mike modal for blacklisted users
	 */
	showMikeModal(): void {
		try {
			const app = getApp<IAppOption>();
			app.showModal({
				title: 'Account Restricted',
				content: 'Your account has been restricted. Please contact Mike for assistance.',
				showCancel: false,
				confirmText: 'OK'
			});
		} catch (error) {
			console.error('Error showing Mike modal:', error);
		}
	}

	/**
	 * Méthode utilitaire pour les appels API simples
	 */
	private makeApiCall(url: string, method: string, data: any,
		successCallback: (res: any) => void,
		failCallback: () => void): void {
		try {
			const app = getApp<IAppOption>();
			app.callApi({
				url,
				method,
				data,
				success: successCallback,
				fail: (error) => {
					console.error(`API call failed for ${url}:`, error);
					failCallback();
				}
			});
		} catch (error) {
			console.error(`Error making API call to ${url}:`, error);
			failCallback();
		}
	}
}

function getContent(id: number, fnExec = function (_r: any) { }) {
	let app = getApp<IAppOption>()
	app.loading()
	app.callApi({
		url: 'user/getContent/?id=' + id,
		success(res: resGoexpatsApi) {
			app.loading(false)
			fnExec(res.data.obj)
		}
	})
}

function isFellowingOfficialAccountPlus(fnExec: (_r: any) => void) {
	let app = getApp<IAppOption>()
	app.callApi({
		url: 'user/isFellowingOfficialAccountPlus',
		success(res: resGoexpatsApi) {
			app.loading(false)
			fnExec(res.data.obj)
		}
	})
}

// Instance singleton
export const userService = new UserService();

// ============ EXPORTS POUR COMPATIBILITÉ ============

export function getUser(callback: (user: any) => void): void {
	userService.getUser(callback);
}

export function login(callback?: (user: any) => void): void {
	userService.login(callback);
}

export function save(data: any, callback?: () => void): void {
	userService.save(data, callback);
}

export function saveAvatar(wechatId: string): void {
	userService.saveAvatar(wechatId);
}

export function deleteProfile(userId: string): void {
	userService.deleteProfile(userId);
}

export function userGetNbNotification(callback: (notifications: any) => void): void {
	userService.userGetNbNotification(callback);
}

export function getAmountMoney(callback: (amount: number) => void): void {
	userService.getAmountMoney(callback);
}

export function search(query: string, callback: (results: any[]) => void): void {
	userService.search(query, callback);
}

export function isAdmin(): boolean {
	return userService.isAdmin();
}

export function getUserAsync(): UserProfile | null {
	return userService.getUserAsync();
}

export async function createAccount(userData: any): Promise<void> {
	return userService.createAccount(userData);
}

export function isMikeFriend(callback: (isFriend: boolean) => void): void {
	userService.isMikeFriend(callback);
}

export function showMikeModal(): void {
	userService.showMikeModal();
}

export function refreshUser(): Promise<UserProfile | null> {
	return userService.refreshUser();
}

export function forceUserRefresh(): void {
	// Clear current user and force reinitialisation
	userService.clearUserData();
	const app = getApp<IAppOption>();
	if (app && app.globalData) {
		app.globalData.userReady = false;
	}
	userService.initialize();
}

export function onUserChange(callback: (user: UserProfile | null) => void): () => void {
	return userService.onUserChange(callback);
}

export function forceUserReady(): void {
	return userService.forceUserReady();
}

export { getContent, isFellowingOfficialAccountPlus};
