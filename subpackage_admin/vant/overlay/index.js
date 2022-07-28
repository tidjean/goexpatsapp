<<<<<<< HEAD
import { VantComponent } from '../common/component';
VantComponent({
=======
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var component_1 = require("../common/component");
(0, component_1.VantComponent)({
>>>>>>> vant
    props: {
        show: Boolean,
        customStyle: String,
        duration: {
            type: null,
            value: 300,
        },
        zIndex: {
            type: Number,
            value: 1,
        },
        lockScroll: {
            type: Boolean,
            value: true,
        },
    },
    methods: {
<<<<<<< HEAD
        onClick() {
            this.$emit('click');
        },
        // for prevent touchmove
        noop() { },
=======
        onClick: function () {
            this.$emit('click');
        },
        // for prevent touchmove
        noop: function () { },
>>>>>>> vant
    },
});
