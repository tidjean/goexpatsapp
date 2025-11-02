function getFileLn(app: IAppOption, fnExec = (_r: any) => { }) {
	var ln = wx.getStorageSync('language') || 'en'
	app.callApi({
		url: 'content/getLanguage?ln=' + ln,
		success(res: resGoexpatsApi) {
			// Store only the translations object, not the entire response
			wx.setStorageSync('ln', res.data.obj.translations || res.data.obj)
			app.globalData.askLn = false
			app.globalData.askedLn = true
			fnExec(res)
		},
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

	var ln18: { [key: string]: string } = wx.getStorageSync('ln') || null;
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
			var str = ''
			// Key should already be uppercase based on API format
			if (ln18.hasOwnProperty(key)) {
				var str = ln18[key]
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
			fnExec(str)
			return str;
		} else if (Array.isArray(key)) {
			var ret = []
			for (var i = 0; i < key.length; i++) {
				if (typeof key[i] != "undefined") {
					var str = ''
					if (ln18.hasOwnProperty(key[i])) {
						var str = ln18[key[i]]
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
			fnExec(ret)
			return ret;
		}
		else if (typeof key == "object") {
			var ret2: { [key: string]: string } = {}
			var i3 = 0
			for (var i2 in key) {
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
			fnExec(ret2)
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