var listingService = require('./listingService.js')

function claim(lid) {
    listingService.claim(lid)
}

module.exports.claim = claim