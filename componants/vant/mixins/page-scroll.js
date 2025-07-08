"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pageScrollMixin = pageScrollMixin;
const validator_1 = require("../common/validator");
const utils_1 = require("../common/utils");
function onPageScroll(event) {
    const { vanPageScroller = [] } = (0, utils_1.getCurrentPage)();
    vanPageScroller.forEach((scroller) => {
        if (typeof scroller === 'function') {
            scroller(event);
        }
    });
}
function pageScrollMixin(scroller) {
    return Behavior({
        attached() {
            const page = (0, utils_1.getCurrentPage)();
            if (!(0, utils_1.isDef)(page)) {
                return;
            }
            const _scroller = scroller.bind(this);
            const { vanPageScroller = [] } = page;
            if ((0, validator_1.isFunction)(page.onPageScroll) && page.onPageScroll !== onPageScroll) {
                vanPageScroller.push(page.onPageScroll.bind(page));
            }
            vanPageScroller.push(_scroller);
            page.vanPageScroller = vanPageScroller;
            page.onPageScroll = onPageScroll;
            this._scroller = _scroller;
        },
        detached() {
            const page = (0, utils_1.getCurrentPage)();
            if (!(0, utils_1.isDef)(page) || !(0, utils_1.isDef)(page.vanPageScroller)) {
                return;
            }
            const { vanPageScroller } = page;
            const index = vanPageScroller.findIndex((v) => v === this._scroller);
            if (index > -1) {
                page.vanPageScroller.splice(index, 1);
            }
            this._scroller = undefined;
        },
    });
}
