// Composant réutilisable pour les tags principaux
Component({
    properties: {
        mainTags: {
            type: Array,
            value: []
        },
        subTags: {
            type: Array,
            value: []
        },
        displayValue: {
            type: String,
            value: ''
        },
        showModal: {
            type: Boolean,
            value: false
        },
        ln: {
            type: Object,
            value: {}
        }
    },
    methods: {
        showMainTags() {
            this.setData({ showModal: true });
        },
        closeModal() {
            this.setData({ showModal: false });
        },
        onMainTagChange(e) {
            const value = e.detail.value;
            this.triggerEvent('maintagchange', {
                value: value,
                originalEvent: e
            });
            this.closeModal();
        },
        onSubTagSelect(e) {
            const index = e.currentTarget.dataset.vindex;
            this.triggerEvent('subtagselect', {
                index: index,
                originalEvent: e
            });
        }
    }
});
