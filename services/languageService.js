"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports._t = _t;
exports.changeLn = changeLn;
function getFileLn(fnExec = (_r) => { }) {
    let app = getApp();
    var ln = wx.getStorageSync('language') || 'en';
    app.callApi({
        url: 'content/getLanguage/?ln=' + ln,
        success(res) {
            wx.setStorageSync('ln', res.data.obj);
            app.globalData.askLn = false;
            app.globalData.askedLn = true;
            fnExec(res);
        },
    });
}
function getLn(key, fnExec = (_r) => { }, params = []) {
    let app = getApp();
    if (!app.globalData.askLn && !app.globalData.askedLn) {
        app.globalData.askLn = true;
        getFileLn(() => {
            _t(key, fnExec, params);
        });
    }
    else {
        _t(key, fnExec, params);
    }
}
function _t(key, fnExec = (_r) => { }, params = []) {
    function replaceWithValues(str, values) {
        let index = 0; // Pour suivre la position actuelle dans le tableau
        return str.replace(/%d/g, (match) => {
            // Remplacer par la valeur correspondante du tableau, puis avancer l'index
            if (typeof values == "undefined") {
                values = [];
            }
            if (typeof values[index] == "string" || typeof values[index] == "number") {
                return (index < values.length) ? values[index++].toString() : match;
            }
            else {
                return match;
            }
        });
    }
    var ln18 = wx.getStorageSync('ln') || null;
    if (ln18 == null) {
        setTimeout(() => {
            //get the language
            getLn(key, fnExec, params);
        }, 300);
    }
    else {
        if (typeof key == "string") {
            var str = '';
            if (/[A-Z]/.test(key[1])) {
                key = key.toUpperCase();
            }
            if (ln18.hasOwnProperty(key)) {
                var str = ln18[key];
            }
            else {
                str = key;
            }
            //Replace all the %d of the string str with the params
            if (params.length > 0 && params[0].length > 0) {
                str = replaceWithValues(str, params[0]);
            }
            fnExec(str);
        }
        else if (Array.isArray(key)) {
            var ret = [];
            for (var i = 0; i < key.length; i++) {
                if (typeof key[i] != "undefined") {
                    var str = '';
                    if (ln18.hasOwnProperty(key[i])) {
                        var str = ln18[key[i]];
                    }
                    else {
                        str = key[i];
                    }
                    if (params[i].length > 0) {
                        str = replaceWithValues(str, params[i]);
                    }
                    ret[i] = str;
                }
                else {
                    ret[i] = '';
                }
            }
            fnExec(ret);
        }
        else if (typeof key == "object") {
            var ret2 = {};
            var i3 = 0;
            for (var i2 in key) {
                if (ln18.hasOwnProperty(key[i2])) {
                    if (typeof params[i3] != 'undefined' && params[i3].length > 0) {
                        ln18[key[i2]] = replaceWithValues(ln18[key[i2]], params[i3]);
                    }
                    ret2[i2] = ln18[key[i2]];
                }
                else {
                    ret2[i2] = key[i2];
                }
                i3++;
            }
            fnExec(ret2);
        }
    }
}
function changeLn(ln) {
    let app = getApp();
    wx.setStorageSync('language', ln);
    wx.setStorageSync('ln', null);
    getFileLn();
    app.refresh();
}
