// componants/comment.js
Component({
    /**
     * Component properties
     */
    properties: {
        art: Object,
        click: Boolean
    },

    /**
     * Component initial data
     */
    data: {
        art: {},
        click: false
    },

    /**
     * Component methods
     */
    methods: {
        click: function() {
            if (this.data.click) {
                var url = '';
                switch (this.data.art.typeListing) {
                    case 'place':
                        url = '/pages/places/place?id=' + this.data.art.idListing
                        break;
                    case 'event':
                        url = '/pages/events/event?id=' + this.data.art.idListing
                        break;
                    case 'classified':
                        url = '/pages/classifieds/classified?id=' + this.data.art.idListing
                        break;
                }
                wx.navigateTo({
                    url: url,
                })
            }
        }
    }
})