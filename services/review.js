var app = getApp();

function setReview(data) {
    app.review = data;
}

function getReview() {
    return app.review;
}

module.exports.setReview = setReview;
module.exports.getReview = getReview;