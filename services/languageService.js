var app = getApp()

function getFileLn(fnExec = function () {}) {
	var ln = wx.getStorageSync('language') || 'en'

	// var fileID = ''
	// switch (ln) {
	// 	case 'en':
	// 		fileID = 'cloud://cloud1-5g21jdhja55d9a7c.636c-cloud1-5g21jdhja55d9a7c-1305447904/en.json'
	// 		break;
	// 	case 'cn':
	// 		fileID = ''
	// 		break;
	// 	case 'ru':
	// 		fileID = ''
	// 		break;
	// 	default:
	// 		fileID = 'cloud://cloud1-5g21jdhja55d9a7c.636c-cloud1-5g21jdhja55d9a7c-1305447904/en.json'
	// 		break;
	// }
	// wx.cloud.downloadFile({
	// 	fileID, // File ID
	// 	success: resFile => {
	// 		const fs = wx.getFileSystemManager()
	// 		fs.readFile({
	// 			filePath: resFile.tempFilePath,
	// 			encoding: 'utf8',
	// 			position: 0,
	// 			success(res) {
	// 				wx.setStorageSync('ln', JSON.parse(res.data))
	// 				app.globalData.askLn = false
	// 				app.globalData.askedLn = true
	// 				fnExec()
	// 			},
	// 		})
	// 	},
	// 	fail() {
    //     }
	// })
    app.callApi({
        url: 'content/getLanguage/?ln=' + ln,
        success: function (res) {
            wx.setStorageSync('ln', res.data.obj)
            app.globalData.askLn = false
            app.globalData.askedLn = true
            fnExec()
        },
    })
}

function getLn(key, fnExec = function () {}, params = []) {
	if (!app.globalData.askLn && !app.globalData.askedLn) {
		app.globalData.askLn = true

		getFileLn(() => {
			_t(key, fnExec, params)
		})
	} else {
		_t(key, fnExec, params)
	}
}

function _t(key, fnExec = function () {}, params = []) {
	var ln18 = wx.getStorageSync('ln') || null
	if (ln18 == null) {
		setTimeout(() => {
			//get the language
			getLn(key, fnExec, params)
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

function changeLn(ln) {
	wx.setStorageSync('language', ln)
	wx.setStorageSync('ln', null)
	getFileLn()
	app.refresh()
}

module.exports = {
	_t,
	changeLn
}