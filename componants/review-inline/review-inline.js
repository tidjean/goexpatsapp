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
        review: false,
        ln: {
            review: "REVIEW_WRITE_REVIEW",
            comment: "REVIEW_WRITE_COMMENT"
        }
    },

    /**
     * Component methods
     */
    methods: {
        send() {
            // var url = '/pages/reviews/review_post?id=' + this.data.lid
            var url = '/pages/addListing/addListing?review&id=' + this.data.lid
            if (this.data.review) {
                url += '&review=1' 
            }
            app.navigate2({
                url: url
            })
        }
    },
    ready() {
        var that = this
        var l = require("../../services/languageService.js")
        Object.entries(that.data.ln).map(item => {
            l._t(item[1], r => {
                var ln = that.data.ln
                ln[item[0]] = r
                this.setData({
                    ln
                })
            })
        })
    }
})