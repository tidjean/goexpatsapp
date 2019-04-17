// componants/review.js
Component({
    /**
     * Component properties
     */
    properties: {
        art: Object,
        comment: Boolean,
        click: Boolean
    },

    /**
     * Component initial data
     */
    data: {
        art: {},
        comment: false,
        click: false
    },

    /**
     * Component methods
     */
    methods: {
        showPicures: function() {
            var urls = [];
            this.data.art.pictures.forEach(function(e, i) {
                // http simple, not https
                urls.push(e);
            });
            wx.previewImage({
                current: '', // 当前显示图片的http链接
                urls: urls // 需要预览的图片http链接列表 
            })
        },
        click: function() {
            if (this.data.click) {
                var url = '';
                switch (this.data.art.typeListing) {
                    case 'place':
                        url =  '/pages/places/place?id=' + this.data.art.idListing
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