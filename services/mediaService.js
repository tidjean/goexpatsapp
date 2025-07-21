"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mediaService = exports.MediaService = void 0;
exports.addMediaTmp = addMediaTmp;
exports.addOneMedia = addOneMedia;
exports.queueAddMedia = queueAddMedia;
exports.deletedMedia = deletedMedia;
exports.getMediaList = getMediaList;
exports.updateMedia = updateMedia;
exports.resizeImage = resizeImage;
exports.compressImage = compressImage;
exports.getMediaInfo = getMediaInfo;
class MediaService {
    /**
     * Ajouter un média temporaire
     */
    addMediaTmp(lid, rid, type, filePath, mediaType, callback) {
        try {
            const app = getApp();
            app.loading && app.loading();
            // Simuler l'upload pour l'instant
            setTimeout(() => {
                callback({
                    success: true,
                    mediaId: Date.now(),
                    url: filePath
                });
                app.loading && app.loading(false);
            }, 1000);
        }
        catch (error) {
            console.error('Error adding media:', error);
            callback({
                success: false,
                error: error
            });
        }
    }
    /**
     * Supprimer un média
     */
    deletedMedia(mid, fnExec = function () { }) {
        const app = getApp();
        app.loading && app.loading();
        // Simuler la suppression
        setTimeout(() => {
            fnExec();
            app.loading && app.loading(false);
        }, 500);
    }
    /**
     * Ajouter un média
     */
    addOneMedia(lid, rid, type, filePath, mediaType, callback) {
        try {
            const app = getApp();
            app.loading && app.loading();
            // Upload du média
            wx.uploadFile({
                url: app.globalData.urlApi + 'media/upload',
                filePath: filePath,
                name: 'media',
                formData: {
                    lid: lid.toString(),
                    rid: rid.toString(),
                    type: type,
                    mediaType: mediaType
                },
                success: (res) => {
                    try {
                        const data = JSON.parse(res.data);
                        callback(data);
                    }
                    catch (parseError) {
                        callback({
                            success: false,
                            error: 'Invalid response format'
                        });
                    }
                    app.loading && app.loading(false);
                },
                fail: (error) => {
                    console.error('Upload failed:', error);
                    callback({
                        success: false,
                        error: error
                    });
                    app.loading && app.loading(false);
                }
            });
        }
        catch (error) {
            console.error('Error adding media:', error);
            callback({
                success: false,
                error: error
            });
        }
    }
    /**
     * Ajouter plusieurs médias en queue
     */
    queueAddMedia(lid, rid, type, medias, index, callback) {
        try {
            if (index >= medias.length) {
                callback();
                return;
            }
            const media = medias[index];
            this.addOneMedia(lid, rid, type, media, 'image', (result) => {
                if (result.success) {
                    // Continuer avec le prochain média
                    this.queueAddMedia(lid, rid, type, medias, index + 1, callback);
                }
                else {
                    console.error('Failed to upload media:', result.error);
                    // Continuer même en cas d'erreur
                    this.queueAddMedia(lid, rid, type, medias, index + 1, callback);
                }
            });
        }
        catch (error) {
            console.error('Error in queueAddMedia:', error);
            callback();
        }
    }
    /**
     * Obtenir la liste des médias
     */
    getMediaList(lid, type, callback) {
        try {
            const app = getApp();
            app.callApi({
                url: 'media/list',
                method: 'GET',
                data: { lid, type },
                success: (res) => {
                    if (res.data && res.data.medias) {
                        callback(res.data.medias);
                    }
                    else {
                        callback([]);
                    }
                },
                fail: (error) => {
                    console.error('Failed to get media list:', error);
                    callback([]);
                }
            });
        }
        catch (error) {
            console.error('Error getting media list:', error);
            callback([]);
        }
    }
    /**
     * Mettre à jour un média
     */
    updateMedia(mediaId, data, callback) {
        try {
            const app = getApp();
            app.callApi({
                url: 'media/update',
                method: 'POST',
                data: { mediaId, ...data },
                success: (res) => {
                    callback(res.data);
                },
                fail: (error) => {
                    console.error('Failed to update media:', error);
                    callback({
                        success: false,
                        error: error
                    });
                }
            });
        }
        catch (error) {
            console.error('Error updating media:', error);
            callback({
                success: false,
                error: error
            });
        }
    }
    /**
     * Redimensionner une image
     */
    resizeImage(filePath, width, height, callback) {
        try {
            // Pour WeChat Mini Program, utiliser canvas pour redimensionner
            const query = wx.createSelectorQuery();
            query.select('#imageCanvas').fields({
                node: true,
                size: true
            }).exec((res) => {
                if (res[0]) {
                    const canvas = res[0].node;
                    const ctx = canvas.getContext('2d');
                    // Charger l'image
                    const image = canvas.createImage();
                    image.onload = () => {
                        canvas.width = width;
                        canvas.height = height;
                        ctx.drawImage(image, 0, 0, width, height);
                        // Convertir en fichier temporaire
                        wx.canvasToTempFilePath({
                            canvas: canvas,
                            success: (res) => {
                                callback(res.tempFilePath);
                            },
                            fail: (error) => {
                                console.error('Failed to resize image:', error);
                                callback(filePath); // Retourner l'original en cas d'erreur
                            }
                        });
                    };
                    image.src = filePath;
                }
                else {
                    callback(filePath); // Retourner l'original si pas de canvas
                }
            });
        }
        catch (error) {
            console.error('Error resizing image:', error);
            callback(filePath); // Retourner l'original en cas d'erreur
        }
    }
    /**
     * Compresser une image
     */
    compressImage(filePath, quality = 0.8, callback) {
        try {
            wx.compressImage({
                src: filePath,
                quality: quality,
                success: (res) => {
                    callback(res.tempFilePath);
                },
                fail: (error) => {
                    console.error('Failed to compress image:', error);
                    callback(filePath); // Retourner l'original en cas d'erreur
                }
            });
        }
        catch (error) {
            console.error('Error compressing image:', error);
            callback(filePath); // Retourner l'original en cas d'erreur
        }
    }
    /**
     * Obtenir les informations d'un média
     */
    getMediaInfo(filePath, callback) {
        try {
            wx.getImageInfo({
                src: filePath,
                success: (res) => {
                    callback({
                        width: res.width,
                        height: res.height,
                        path: res.path,
                        type: res.type || 'image'
                    });
                },
                fail: (error) => {
                    console.error('Failed to get media info:', error);
                    callback({
                        width: 0,
                        height: 0,
                        path: filePath,
                        type: 'unknown'
                    });
                }
            });
        }
        catch (error) {
            console.error('Error getting media info:', error);
            callback({
                width: 0,
                height: 0,
                path: filePath,
                type: 'unknown'
            });
        }
    }
}
exports.MediaService = MediaService;
// Instance singleton
exports.mediaService = new MediaService();
// Exports pour compatibilité
function addMediaTmp(lid, rid, type, filePath, mediaType, callback) {
    exports.mediaService.addMediaTmp(lid, rid, type, filePath, mediaType, callback);
}
function addOneMedia(lid, rid, type, filePath, mediaType, callback) {
    exports.mediaService.addOneMedia(lid, rid, type, filePath, mediaType, callback);
}
function queueAddMedia(lid, rid, type, medias, index, callback) {
    exports.mediaService.queueAddMedia(lid, rid, type, medias, index, callback);
}
function deletedMedia(mid, callback) {
    exports.mediaService.deletedMedia(mid, callback);
}
function getMediaList(lid, type, callback) {
    exports.mediaService.getMediaList(lid, type, callback);
}
function updateMedia(mediaId, data, callback) {
    exports.mediaService.updateMedia(mediaId, data, callback);
}
function resizeImage(filePath, width, height, callback) {
    exports.mediaService.resizeImage(filePath, width, height, callback);
}
function compressImage(filePath, quality, callback) {
    exports.mediaService.compressImage(filePath, quality, callback);
}
function getMediaInfo(filePath, callback) {
    exports.mediaService.getMediaInfo(filePath, callback);
}
