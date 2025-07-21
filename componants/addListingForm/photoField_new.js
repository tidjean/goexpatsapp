// Converted from JS to TS
// TODO: Add proper TypeScript types
// Nouvelle version du composant réutilisable pour les photos
Component({
    properties: {
        medias: {
            type: Array,
            value: []
        },
        listingId: {
            type: Number,
            value: 0
        },
        ln: {
            type: Object,
            value: {}
        }
    },
    methods: {
        addMedia: function () {
            this.triggerEvent('addmedia');
        },
        viewImage: function (e) {
            var item = e.currentTarget.dataset.i;
            this.triggerEvent('viewimage', { item: item });
        },
        delImg: function (e) {
            var index = e.currentTarget.dataset.i;
            this.triggerEvent('delimg', { index: index });
        }
    }
});
