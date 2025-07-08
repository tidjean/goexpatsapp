"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const component_2 = require("../common/component");
const transition_1 = require("../mixins/transition");
(0, component_2.VantComponent)({
    classes: [
        'enter-class',
        'enter-active-class',
        'enter-to-class',
        'leave-class',
        'leave-active-class',
        'leave-to-class',
    ],
    mixins: [(0, transition_1.transition)(true)],
});
