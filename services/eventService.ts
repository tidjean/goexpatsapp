export { get, getModeration, claim, moderateClaim, moderation, search, getStats, publish, getReviews, getReference } from './listingService';
import * as mediaService from './mediaService'

function add(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    //send the request
    var url = 'events';
    var s = wx.getStorageSync("dataPost")
    var images = wx.getStorageSync('medias')
    
    

    // Validation des données requises
    if (!s.title) {
        app.loading(false)
        app.modalError('Titre manquant');
        return;
    }
    if (!s.jr_eventday) {
        app.loading(false)
        app.modalError('Date de l\'événement manquante');
        return;
    }
    if (!s.jr_timestart) {
        app.loading(false)
        app.modalError('Heure de début manquante');
        return;
    }

    app.callApi({
        url: url,
        data: s,
        method: 'POST',
        success(res: resGoexpatsApi) {
            
            if (res.data.success) {
                //upload the images if there is some
                wx.removeStorageSync('medias')

                if (images.length) {
                    
                    // Extraire les chemins de fichiers des objets média
                    const filePaths = images.map((media: any) => media.src);
                    
                    mediaService.queueAddMedia(res.data.obj.id, 0, 'listing', filePaths, 0, () => {
                        app.loading(false)
                        fnExec(res.data)
                    })
                } else {
                    
                    app.loading(false)
                    fnExec(res.data)
                }
                } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        },
        fail(error) {
            app.loading(false)
            app.modalError('Network error: ' + JSON.stringify(error))
        }
    })
}

function edit(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    //send the request
    var s = wx.getStorageSync("dataPost")
    // Prefer explicit id fields (id, lid, contentid)
    const id = (s && (s.id || s.lid || s.contentid)) ? (s.id || s.lid || s.contentid) : null

    var url = 'events'
    var images = wx.getStorageSync('medias') || []
    
    

    // If we have an id, call the REST-style endpoint with PUT
    const method = id ? 'PUT' : 'POST'
    if (id) url = `events/${id}`

    app.callApi({
        url: url,
        data: s,
        method: method,
        success(res: resGoexpatsApi) {
            
            if (res.data.success) {
                // Upload des images si il y en a
                wx.removeStorageSync('medias')

                if (images.length > 0) {
                    
                    // Extraire les chemins de fichiers des objets média  
                    const filePaths = images.map((media: any) => media.src || media.tempFilePath);
                    
                    mediaService.queueAddMedia(res.data.obj.id || s.id, 0, 'listing', filePaths, 0, () => {
                        app.loading(false)
                        fnExec(res.data)
                    })
                } else {
                    
                    app.loading(false)
                    fnExec(res.data)
                }
            } else {
                app.loading(false)
                app.modalError(res.data.message)
            }
        },
        fail(error) {
            app.loading(false)
            app.modalError('Network error: ' + JSON.stringify(error))
        }
    })
}

export { add, edit }