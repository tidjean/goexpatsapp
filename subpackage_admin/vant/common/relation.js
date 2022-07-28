<<<<<<< HEAD
export function useParent(name, onEffect) {
    const path = `../${name}/index`;
    return {
        relations: {
            [path]: {
                type: 'ancestor',
                linked() {
                    onEffect && onEffect.call(this);
                },
                linkChanged() {
                    onEffect && onEffect.call(this);
                },
                unlinked() {
                    onEffect && onEffect.call(this);
                },
            },
        },
        mixin: Behavior({
            created() {
                Object.defineProperty(this, 'parent', {
                    get: () => this.getRelationNodes(path)[0],
                });
                Object.defineProperty(this, 'index', {
                    // @ts-ignore
                    get: () => { var _a, _b; return (_b = (_a = this.parent) === null || _a === void 0 ? void 0 : _a.children) === null || _b === void 0 ? void 0 : _b.indexOf(this); },
=======
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.useChildren = exports.useParent = void 0;
function useParent(name, onEffect) {
    var _a;
    var path = "../".concat(name, "/index");
    return {
        relations: (_a = {},
            _a[path] = {
                type: 'ancestor',
                linked: function () {
                    onEffect && onEffect.call(this);
                },
                linkChanged: function () {
                    onEffect && onEffect.call(this);
                },
                unlinked: function () {
                    onEffect && onEffect.call(this);
                },
            },
            _a),
        mixin: Behavior({
            created: function () {
                var _this = this;
                Object.defineProperty(this, 'parent', {
                    get: function () { return _this.getRelationNodes(path)[0]; },
                });
                Object.defineProperty(this, 'index', {
                    // @ts-ignore
                    get: function () { var _a, _b; return (_b = (_a = _this.parent) === null || _a === void 0 ? void 0 : _a.children) === null || _b === void 0 ? void 0 : _b.indexOf(_this); },
>>>>>>> vant
                });
            },
        }),
    };
}
<<<<<<< HEAD
export function useChildren(name, onEffect) {
    const path = `../${name}/index`;
    return {
        relations: {
            [path]: {
                type: 'descendant',
                linked(target) {
                    onEffect && onEffect.call(this, target);
                },
                linkChanged(target) {
                    onEffect && onEffect.call(this, target);
                },
                unlinked(target) {
                    onEffect && onEffect.call(this, target);
                },
            },
        },
        mixin: Behavior({
            created() {
                Object.defineProperty(this, 'children', {
                    get: () => this.getRelationNodes(path) || [],
=======
exports.useParent = useParent;
function useChildren(name, onEffect) {
    var _a;
    var path = "../".concat(name, "/index");
    return {
        relations: (_a = {},
            _a[path] = {
                type: 'descendant',
                linked: function (target) {
                    onEffect && onEffect.call(this, target);
                },
                linkChanged: function (target) {
                    onEffect && onEffect.call(this, target);
                },
                unlinked: function (target) {
                    onEffect && onEffect.call(this, target);
                },
            },
            _a),
        mixin: Behavior({
            created: function () {
                var _this = this;
                Object.defineProperty(this, 'children', {
                    get: function () { return _this.getRelationNodes(path) || []; },
>>>>>>> vant
                });
            },
        }),
    };
}
<<<<<<< HEAD
=======
exports.useChildren = useChildren;
>>>>>>> vant
