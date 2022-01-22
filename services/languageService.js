function getLn(key, fnExec = function () {}) {
	var app = getApp()
	if (!app.globalData.askLn && !app.globalData.askedLn) {
		app.globalData.askLn = true

		if (!app.globalData.development) {
console.log('a------------')
			wx.cloud.downloadFile({
				fileID: 'cloud://cloud1-5g21jdhja55d9a7c.636c-cloud1-5g21jdhja55d9a7c-1305447904/en.json', // File ID
				success: resFile => {
					const fs = wx.getFileSystemManager()
					fs.readFile({
						filePath: resFile.tempFilePath,
						encoding: 'utf8',
						position: 0,
						success(res) {
							wx.setStorageSync('ln', JSON.parse(res.data))
							wx.setStorageSync('ln_hash', app.globalData.ln_hash)
							app.globalData.askLn = false
							app.globalData.askedLn = true
							_t(key, fnExec)
						},
					})
				},
				fail() {
					app.callApi({
						url: 'object=content&action=getLanguage&ln=en',
						success: function (res) {
							wx.setStorageSync('ln', res.data.obj)
							app.globalData.askLn = false
							app.globalData.askedLn = true
							_t(key, fnExec)
						},
					})
				}
			})
		} else {
			app.callApi({
				url: 'object=content&action=getLanguage&ln=en',
				success: function (res) {
					wx.setStorageSync('ln', res.data.obj)
					app.globalData.askLn = false
					app.globalData.askedLn = true
					_t(key, fnExec)
				},
			})
		}


	} else {
		_t(key, fnExec)
	}
}

function _t(key, fnExec = function () {}, params = []) {
	var app = getApp()
	var ln18 = wx.getStorageSync('ln') || null
	var ln_hash = wx.getStorageSync('ln_hash') || null
	if (ln18 == null || ln_hash == null || app.globalData.ln_hash != ln_hash) {
		setTimeout(() => {
			//get the language
			getLn(key, fnExec)
		}, 300);
	} else {
		if (typeof key == "string") {
			var str = ''
			if (/[A-Z]/.test(key[1])) {
				key = key.toUpperCase()
			}
			if (ln18.hasOwnProperty(key)) {
				var str = ln18[key]
			} else {
				str = key
			}
			var i = 0
			if (params.length > 0) {
				str = str.replace(/%d/g, function () {
					var tmp = params[i]
					i++
					return tmp
				});
			}
			fnExec(str)
		} else {
			var ret = []
			for (var i = 0; i < key.length; i++) {
				if (typeof key[i] != "undefined") {
					var str = ''
					if (ln18.hasOwnProperty(key[i])) {
						var str = ln18[key[i]]
					} else {
						str = key[i]
					}
					var j = 0
					if (Array.isArray(params[i]) && params[i].length > 0) {
						str = str.replace(/%d/g, function () {
							var tmp = params[i][j]
							j++
							return tmp
						});
					}
					ret[i] = str
				} else {
					ret[i] = '' // key[i]
				}
			}
			fnExec(ret)
		}
	}
}

module.exports = {
	_t: _t
}