var app = getApp()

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
            // review.setReview(e.detail.value.comment)
            var url = '/pages/reviews/review_post?id=' + this.data.lid
            if (this.data.review) {
                url += '&review=1' 
            }
            app.navigate2({
                url: url
            })
        }
    }
})