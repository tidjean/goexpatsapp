"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isWxWork = exports.isPC = exports.clamp = exports.getSystemInfoSync = exports.isDef = void 0;
exports.range = range;
exports.nextTick = nextTick;
exports.addUnit = addUnit;
exports.requestAnimationFrame = requestAnimationFrame;
exports.pickExclude = pickExclude;
exports.getRect = getRect;
exports.getAllRect = getAllRect;
exports.groupSetData = groupSetData;
exports.toPromise = toPromise;
exports.addNumber = addNumber;
exports.getCurrentPage = getCurrentPage;
const validator_1 = require("./validator");
const version_1 = require("./version");
var validator_2 = require("./validator");
Object.defineProperty(exports, "isDef", { enumerable: true, get: function () { return validator_2.isDef; } });
var version_2 = require("./version");
Object.defineProperty(exports, "getSystemInfoSync", { enumerable: true, get: function () { return version_2.getSystemInfoSync; } });
function range(num, min, max) {
    return Math.min(Math.max(num, min), max);
}
function nextTick(cb) {
    if ((0, version_1.canIUseNextTick)()) {
        wx.nextTick(cb);
    }
    else {
        setTimeout(() => {
            cb();
        }, 1000 / 30);
    }
}
function addUnit(value) {
    if (!(0, validator_1.isDef)(value)) {
        return undefined;
    }
    value = String(value);
    return (0, validator_1.isNumber)(value) ? `${value}px` : value;
}
function requestAnimationFrame(cb) {
    return setTimeout(() => {
        cb();
    }, 1000 / 30);
}
function pickExclude(obj, keys) {
    if (!(0, validator_1.isPlainObject)(obj)) {
        return {};
    }
    return Object.keys(obj).reduce((prev, key) => {
        if (!keys.includes(key)) {
            prev[key] = obj[key];
        }
        return prev;
    }, {});
}
function getRect(context, selector) {
    return new Promise((resolve) => {
        wx.createSelectorQuery()
            .in(context)
            .select(selector)
            .boundingClientRect()
            .exec((rect = []) => resolve(rect[0]));
    });
}
function getAllRect(context, selector) {
    return new Promise((resolve) => {
        wx.createSelectorQuery()
            .in(context)
            .selectAll(selector)
            .boundingClientRect()
            .exec((rect = []) => resolve(rect[0]));
    });
}
function groupSetData(context, cb) {
    if ((0, version_1.canIUseGroupSetData)()) {
        context.groupSetData(cb);
    }
    else {
        cb();
    }
}
function toPromise(promiseLike) {
    if ((0, validator_1.isPromise)(promiseLike)) {
        return promiseLike;
    }
    return Promise.resolve(promiseLike);
}
function addNumber(num1, num2) {
    const cardinal = Math.pow(10, 10);
    return Math.round((num1 + num2) * cardinal) / cardinal;
}
const clamp = (num, min, max) => Math.min(Math.max(num, min), max);
exports.clamp = clamp;
function getCurrentPage() {
    const pages = getCurrentPages();
    return pages[pages.length - 1];
}
exports.isPC = ['mac', 'windows'].includes((0, version_1.getSystemInfoSync)().platform);
exports.isWxWork = (0, version_1.getSystemInfoSync)().environment === 'wxwork';
