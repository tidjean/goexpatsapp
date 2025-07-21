// Composant réutilisable pour le champ catégorie
Component({
    properties: {
        value: {
            type: String,
            value: ''
        },
        categories: {
            type: Array,
            value: []
        },
        ln: {
            type: Object,
            value: {}
        },
        style: {
            type: String,
            value: ''
        }
    },
    data: {
        showModal: false,
        displayValue: ''
    },
    observers: {
        'value, categories': function (value, categories) {
            if (value && categories && categories.length > 0) {
                const category = categories.find(cat => cat.id === value);
                this.setData({
                    displayValue: category ? category.name : value
                });
            }
            else {
                this.setData({
                    displayValue: value || ''
                });
            }
        }
    },
    methods: {
        openCategoryModal() {
            this.setData({ showModal: true });
        },
        closeModal() {
            this.setData({ showModal: false });
        },
        selectCategory(e) {
            const category = e.currentTarget.dataset.category;
            this.setData({
                showModal: false,
                displayValue: category.name
            });
            this.triggerEvent('change', {
                field: 'category',
                value: category.id,
                categoryData: category,
                originalEvent: e
            });
        }
    }
});
