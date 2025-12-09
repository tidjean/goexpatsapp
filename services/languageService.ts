function getFileLn(appOrFn?: IAppOption | null | undefined | ((...args: any[]) => void), fnExec = (_r: any) => { }) {
	// Backwards-compatible API: callers may pass either (app, fn) or (fn)
	let app: IAppOption | null | undefined = undefined
	if (typeof appOrFn === 'function') {
		// Called as getFileLn(fnExec)
		fnExec = appOrFn as any
		try {
			app = (getApp as any)() as IAppOption
		} catch (e) {
			console.error('[languageService] getFileLn: unable to obtain app via getApp()', e)
			app = undefined as any
		}
	} else {
		app = appOrFn as IAppOption | null | undefined
		// Allow callers to omit the app parameter; fall back to global getApp()
		if (!app) {
			try {
				// getApp is provided by the WeChat runtime
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				app = (getApp as any)() as IAppOption;
			} catch (e) {
				console.error('[languageService] getFileLn: unable to obtain app via getApp()', e);
				app = undefined as any;
			}
		}
	}

	let ln = wx.getStorageSync('language') || 'en'

	if (!app || typeof (app as any).callApi !== 'function') {
		// If app.callApi is not available, fallback to direct wx.request
		wx.request({
			url: (app && app.globalData && app.globalData.urlApi ? app.globalData.urlApi : '') + 'content/getLanguage?ln=' + ln,
			success(res: WechatMiniprogram.RequestSuccessCallbackResult) {
				const data = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
				wx.setStorageSync('ln', data.obj.translations || data.obj);
				if (app && app.globalData) {
					app.globalData.askLn = false;
					app.globalData.askedLn = true;
				}
				fnExec(res);
			},
			fail(err) {
				console.error('[languageService] getFileLn: wx.request failed', err);
				fnExec(null);
			}
		});
		return;
	}

	(app as any).callApi({
		url: 'content/getLanguage?ln=' + ln,
		success(res: resGoexpatsApi) {
			// Store only the translations object, not the entire response
			wx.setStorageSync('ln', res.data.obj.translations || res.data.obj)
			app!.globalData.askLn = false
			app!.globalData.askedLn = true
			fnExec(res)
		},
		fail(err: any) {
			console.error('[languageService] getFileLn: app.callApi failed', err);
			fnExec(null);
		}
	})
}

function getLn(key: string | { [key: string]: string } | string[], fnExec = (_r: any) => { }, params: any = []) {
	let app = getApp<IAppOption>()
	if (!app.globalData.askLn && !app.globalData.askedLn) {
		app.globalData.askLn = true

		getFileLn(app, () => {
			_t(key, fnExec, params)
		})
	} else {
		_t(key, fnExec, params)
	}
}

function _t(key: string | { [key: string]: string } | string[], fnExec = (_r: any) => { }, params: string[][] = []) {
	// Defensive normalization: callers sometimes pass a simple array or a
	// single string as `params`. Normalize to the expected array-of-arrays
	// shape so replacements (`%d`) operate on full strings rather than
	// iterating characters of a string.
	try {
		if (!Array.isArray(params)) {
			if (typeof params === 'undefined' || params === null) {
				params = [] as any;
			} else {
				params = [[String(params)]] as any;
			}
		} else if (params.length > 0 && !Array.isArray(params[0])) {
			// e.g. params = ['Tianjin'] -> [['Tianjin']]
			params = [params.map((p: any) => (typeof p === 'undefined' || p === null) ? '' : String(p))] as any;
		} else {
			// ensure every inner value is a string
			params = params.map((inner: any) => Array.isArray(inner) ? inner.map((v: any) => (typeof v === 'undefined' || v === null) ? '' : String(v)) : [String(inner)]) as any;
		}
	} catch (e) {
		// If normalization fails for any reason, fall back to empty params
		params = [] as any;
	}
	function replaceWithValues(str: string, values: string[]): string {
		let index = 0; // Pour suivre la position actuelle dans le tableau
		return str.replace(/%d/g, (match) => {
			// Remplacer par la valeur correspondante du tableau, puis avancer l'index
			if (typeof values == "undefined") {
				values = []
			}
			if (typeof values[index] == "string" || typeof values[index] == "number") {
				return (index < values.length) ? values[index++].toString() : match;
			}
			else {
				return match
			}
		});
	}

	let ln18: { [key: string]: string } = wx.getStorageSync('ln') || null;
	if (ln18 == null) {
		setTimeout(() => {
			//get the language
			getLn(key, fnExec, params)
		}, 300);
		return typeof key === 'string' ? key : '';
	} else {
		// Debug: check what's stored in ln
		if (typeof ln18 === 'object' && !Array.isArray(ln18)) {
			const keysCount = Object.keys(ln18).length;
		}
		
		if (typeof key == "string") {
			let str = ''
			// Key should already be uppercase based on API format


			if (ln18.hasOwnProperty(key)) {
				str = ln18[key]
			} else {
				// Try uppercase version
				const upperKey = key.toUpperCase();
				if (ln18.hasOwnProperty(upperKey)) {
					str = ln18[upperKey]
				} else {
					str = key
				}
			}



			//Replace all the %d of the string str with the params
			if (params.length > 0 && params[0].length > 0) {
				str = replaceWithValues(str, params[0])
			}
			
			// Fire callback asynchronously using wx.nextTick if available,
			// otherwise use setTimeout. This ensures the component's setData
			// callback can propagate the UI update before the caller processes the result.
			const scheduleCallback = () => {
				fnExec(str)
			}
			if (typeof wx !== 'undefined' && wx.nextTick) {
				wx.nextTick(scheduleCallback)
			} else {
				setTimeout(scheduleCallback, 0)
			}
			
			return str;
		} else if (Array.isArray(key)) {
			let ret = []
			for (let i = 0; i < key.length; i++) {
				if (typeof key[i] != "undefined") {
					let str = ''
					if (ln18.hasOwnProperty(key[i])) {
						str = ln18[key[i]]
					} else {
						str = key[i]
					}
					if (params[i].length > 0) {
						str = replaceWithValues(str, params[i])
					}
					ret[i] = str
				} else {
					ret[i] = ''
				}
			}
			const scheduleCallback = () => {
				fnExec(ret)
			}
			if (typeof wx !== 'undefined' && wx.nextTick) {
				wx.nextTick(scheduleCallback)
			} else {
				setTimeout(scheduleCallback, 0)
			}
			return ret;
		}
		else if (typeof key == "object") {
			let ret2: { [key: string]: string } = {}
			let i3 = 0
			for (let i2 in key) {
				if (ln18.hasOwnProperty(key[i2])) {
					if (typeof params[i3] != 'undefined' && params[i3].length > 0) {
						ln18[key[i2]] = replaceWithValues(ln18[key[i2]], params[i3])
					}
					ret2[i2] = ln18[key[i2]]
				} else {
					ret2[i2] = key[i2]
				}
				i3++
			}
			const scheduleCallback = () => {
				fnExec(ret2)
			}
			if (typeof wx !== 'undefined' && wx.nextTick) {
				wx.nextTick(scheduleCallback)
			} else {
				setTimeout(scheduleCallback, 0)
			}
			return ret2;
		}
	}
}

function changeLn(ln: string) {
	let app = getApp<IAppOption>()
	wx.setStorageSync('language', ln)
	wx.setStorageSync('ln', null)
	getFileLn(app)
	app.refresh()
}

export { _t, changeLn, getFileLn }