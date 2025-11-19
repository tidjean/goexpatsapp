export { get, getModeration, claim, moderateClaim, moderation, search, getStats, publish, getReviews, getReference } from './listingService';
import * as mediaService from './mediaService'

function add(fnExec = function (_r: any) { }) {
    let app = getApp<IAppOption>()
    app.loading()
    //send the request
    var url = 'events';
    var s = wx.getStorageSync("dataPost")
    var images = wx.getStorageSync('medias')
    
    console.log('EventService.add - Data to send:', JSON.stringify(s));
    console.log('EventService.add - Images to upload:', images);

    // Validation des données requises
    if (!s.title) {
        console.error('EventService.add - Missing title');
        app.loading(false)
        app.modalError('Titre manquant');
        return;
    }
    if (!s.jr_eventday) {
        console.error('EventService.add - Missing event date');
        app.loading(false)
        app.modalError('Date de l\'événement manquante');
        return;
    }
    if (!s.jr_timestart) {
        console.error('EventService.add - Missing start time');
        app.loading(false)
        app.modalError('Heure de début manquante');
        return;
    }

    app.callApi({
        url: url,
        data: s,
        method: 'POST',
        success(res: resGoexpatsApi) {
            console.log('EventService.add - API Response:', res.data);
            if (res.data.success) {
                //upload the images if there is some
                wx.removeStorageSync('medias')

                if (images.length) {
                    console.log('EventService.add - Uploading', images.length, 'images');
                    // Extraire les chemins de fichiers des objets média
                    const filePaths = images.map((media: any) => media.src);
                    console.log('EventService.add - File paths:', filePaths);
                    mediaService.queueAddMedia(res.data.obj.id, 0, 'listing', filePaths, 0, () => {
                        app.loading(false)
                        fnExec(res.data)
                    })
                } else {
                    console.log('EventService.add - No images to upload');
                    app.loading(false)
                    fnExec(res.data)
                }
            } else {
                console.log('EventService.add - Error:', res.data.message);
                app.loading(false)
                app.modalError(res.data.message)
            }
        },
        fail(error) {
            console.log('EventService.add - Request failed:', error);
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
    
    console.log('EventService.edit - Data to send:', JSON.stringify(s));
    console.log('EventService.edit - Images to upload:', images);

    // If we have an id, call the REST-style endpoint with PUT
    const method = id ? 'PUT' : 'POST'
    if (id) url = `events/${id}`

    app.callApi({
        url: url,
        data: s,
        method: method,
        success(res: resGoexpatsApi) {
            console.log('EventService.edit - API Response:', res.data);
            if (res.data.success) {
                // Upload des images si il y en a
                wx.removeStorageSync('medias')

                if (images.length > 0) {
                    console.log('EventService.edit - Uploading', images.length, 'images');
                    // Extraire les chemins de fichiers des objets média  
                    const filePaths = images.map((media: any) => media.src || media.tempFilePath);
                    console.log('EventService.edit - File paths:', filePaths);
                    mediaService.queueAddMedia(res.data.obj.id || s.id, 0, 'listing', filePaths, 0, () => {
                        app.loading(false)
                        fnExec(res.data)
                    })
                } else {
                    console.log('EventService.edit - No images to upload');
                    app.loading(false)
                    fnExec(res.data)
                }
            } else {
                console.log('EventService.edit - Error:', res.data.message);
                app.loading(false)
                app.modalError(res.data.message)
            }
        },
        fail(error) {
            console.log('EventService.edit - Request failed:', error);
            app.loading(false)
            app.modalError('Network error: ' + JSON.stringify(error))
        }
    })
}

export { add, edit }