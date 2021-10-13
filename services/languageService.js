function getLn(key, fnExec = function () {}) {
        var app = getApp()
        if (!app.globalData.askLn && !app.globalData.askedLn) {
                app.globalData.askLn = true
                app.callApi({
                        url: 'object=content&action=getLanguage&ln=en',
                        success: function (res) {
                                wx.setStorageSync('ln', res.data.obj)
                                app.globalData.askLn = false
                                app.globalData.askedLn = true
                                _t(key, fnExec)
                        },
                })
        } else {
                _t(key, fnExec)
        }
}

function _t(key, fnExec = function () {}, params = []) {
        var ln18 = wx.getStorageSync('ln') || null
        if (ln18 == null) {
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