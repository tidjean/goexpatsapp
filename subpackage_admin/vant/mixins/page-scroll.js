<<<<<<< HEAD
import { getCurrentPage, isDef } from '../common/utils';
function onPageScroll(event) {
    const { vanPageScroller = [] } = getCurrentPage();
    vanPageScroller.forEach((scroller) => {
=======
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pageScrollMixin = void 0;
var utils_1 = require("../common/utils");
function onPageScroll(event) {
    var _a = (0, utils_1.getCurrentPage)().vanPageScroller, vanPageScroller = _a === void 0 ? [] : _a;
    vanPageScroller.forEach(function (scroller) {
>>>>>>> vant
        if (typeof scroller === 'function') {
            // @ts-ignore
            scroller(event);
        }
    });
}
<<<<<<< HEAD
export const pageScrollMixin = (scroller) => Behavior({
    attached() {
        const page = getCurrentPage();
        if (!isDef(page)) {
            return;
        }
        if (Array.isArray(page.vanPageScroller)) {
            page.vanPageScroller.push(scroller.bind(this));
        }
        else {
            page.vanPageScroller =
                typeof page.onPageScroll === 'function'
                    ? [page.onPageScroll.bind(page), scroller.bind(this)]
                    : [scroller.bind(this)];
        }
        page.onPageScroll = onPageScroll;
    },
    detached() {
        var _a;
        const page = getCurrentPage();
        if (isDef(page)) {
            page.vanPageScroller =
                ((_a = page.vanPageScroller) === null || _a === void 0 ? void 0 : _a.filter((item) => item !== scroller)) || [];
        }
    },
});
=======
var pageScrollMixin = function (scroller) {
    return Behavior({
        attached: function () {
            var page = (0, utils_1.getCurrentPage)();
            if (!(0, utils_1.isDef)(page)) {
                return;
            }
            if (Array.isArray(page.vanPageScroller)) {
                page.vanPageScroller.push(scroller.bind(this));
            }
            else {
                page.vanPageScroller =
                    typeof page.onPageScroll === 'function'
                        ? [page.onPageScroll.bind(page), scroller.bind(this)]
                        : [scroller.bind(this)];
            }
            page.onPageScroll = onPageScroll;
        },
        detached: function () {
            var _a;
            var page = (0, utils_1.getCurrentPage)();
            if ((0, utils_1.isDef)(page)) {
                page.vanPageScroller =
                    ((_a = page.vanPageScroller) === null || _a === void 0 ? void 0 : _a.filter(function (item) { return item !== scroller; })) || [];
            }
        },
    });
};
exports.pageScrollMixin = pageScrollMixin;
>>>>>>> vant
