"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VantComponent = VantComponent;
const basic_1 = require("../mixins/basic");
function mapKeys(source, target, map) {
    Object.keys(map).forEach((key) => {
        if (source[key]) {
            target[map[key]] = source[key];
        }
    });
}
function VantComponent(vantOptions) {
    const options = {};
    mapKeys(vantOptions, options, {
        data: 'data',
        props: 'properties',
        watch: 'observers',
        mixins: 'behaviors',
        methods: 'methods',
        beforeCreate: 'created',
        created: 'attached',
        mounted: 'ready',
        destroyed: 'detached',
        classes: 'externalClasses',
    });
    options.externalClasses = options.externalClasses || [];
    options.externalClasses.push('custom-class');
    options.behaviors = options.behaviors || [];
    options.behaviors.push(basic_1.basic);
    const { relation } = vantOptions;
    if (relation) {
        options.relations = relation.relations;
        options.behaviors.push(relation.mixin);
    }
    if (vantOptions.field) {
        options.behaviors.push('wx://form-field');
    }
    options.options = {
        multipleSlots: true,
        addGlobalClass: true,
    };
    Component(options);
}
