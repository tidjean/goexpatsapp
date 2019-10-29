var review = require('../../services/review.js');

Component({
    /**
     * Component properties
     */
    properties: {
        lid: Number,
        review: Boolean
    },

    /**
     * Component initial data
     */
    data: {
        lid: 0,
        review: false
    },

    /**
     * Component methods
     */
    methods: {
        send(e) {
            console.log(this.data)
            review.setReview(e.detail.value.comment);
            var url = '/pages/places/review_post?id=' + this.data.lid;
            if (this.data.review) {
                url += '&review=1' 
            }
            wx.navigateTo({
                url: url
            });
        }
    }
})