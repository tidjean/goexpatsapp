"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const component_2 = require("../common/component");
(0, component_2.VantComponent)({
    classes: ['info-class'],
    props: {
        dot: Boolean,
        info: null,
        size: null,
        color: String,
        customStyle: String,
        classPrefix: {
            type: String,
            value: 'van-icon',
        },
        name: String,
    },
    methods: {
        onClick() {
            this.$emit('click');
        },
    },
});
