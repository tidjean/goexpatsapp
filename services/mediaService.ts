import { userService } from './userService';
import { apiService } from './apiService';

export class MediaService {
	/**
	 * Ajouter un média temporaire
	 */
	addMediaTmp(lid: number, rid: number, type: string, filePath: string, mediaType: string, callback: (result: any) => void): void {
		try {
			const app = getApp<IAppOption>();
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
		} catch (error) {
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
	deletedMedia(mid: number, fnExec = function () { }): void {
		const app = getApp<IAppOption>();
		app.loading && app.loading();

		// Simuler la suppression
		app.callApi({
			url: 'media/' + mid,
			method: 'DELETE',
			success: () => {
				fnExec();
			},
		});
	}

	/**
	 * Approuver un média
	 */
	approved(id: number, callback: () => void): void {
		const app = getApp<IAppOption>();
		app.loading && app.loading();

		app.callApi({
			url: 'media/approved',
			method: 'POST',
			data: { id },
			success: () => {
				app.loading && app.loading(false);
				callback();
			},
			fail: (error) => {
				console.error('Failed to approve media:', error);
				app.loading && app.loading(false);
				callback();
			}
		});
	}

	/**
	 * Ajouter un média
	 */
	addOneMedia(lid: number, rid: number, type: string, filePath: string, mediaType: string, callback: (result: any) => void): void {
		try {
			const app = getApp<IAppOption>();
			app.loading && app.loading();

			// Get user authentication data like callApi does
			const userService = require('./userService');
			userService.getUser((userData: any) => {
				if (!userData) {
					userData = { wechatId: '' };
				}

				const api = wx.getStorageSync('api') || { api: 'none' };

				const formData = {
					lid: lid.toString(),
					rid: rid.toString(),
					type: type,
					mediaType: mediaType,
					code: userData.wechatId,
					session: app.globalData.session,
					api: api.api
				};

				// Upload du média
				console.log('Uploading media with formData:', formData);
				wx.uploadFile({
					url: app.globalData.urlApi + 'media/add',
					filePath: filePath,
					name: 'media',
					formData: formData,
					success: (res) => {
						try {
							const data = JSON.parse(res.data);
							callback(data);
						} catch (parseError) {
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
			});
		} catch (error) {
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
	queueAddMedia(lid: number, rid: number, type: string, medias: string[], index: number, callback: () => void): void {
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
				} else {
					console.error('Failed to upload media:', result.error);
					// Continuer même en cas d'erreur
					this.queueAddMedia(lid, rid, type, medias, index + 1, callback);
				}
			});
		} catch (error) {
			console.error('Error in queueAddMedia:', error);
			callback();
		}
	}

	/**
	 * Obtenir la liste des médias
	 */
	getMediaList(lid: number, rid: number, callback: (medias: any[]) => void): void {
		try {
			const app = getApp<IAppOption>();

			app.loading()

			app.callApi({
				url: 'media/getList/?id=' + lid + '&rid=' + rid,
				success(res: resGoexpatsApi) {
					app.loading(false)
					const medias = res.data.obj || [];
					callback(medias);
				},
				fail() {
					app.loading(false)
					callback([]);
				},
				complete() {
					app.loading(false)
				},
			})
		} catch (error) {
			console.error('Error getting media list:', error);
			callback([]);
		}
	}

	/**
	 * Mettre à jour un média
	 */
	updateMedia(mediaId: number, data: any, callback: (result: any) => void): void {
		try {
			const app = getApp<IAppOption>();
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
		} catch (error) {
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
	resizeImage(filePath: string, width: number, height: number, callback: (resizedPath: string) => void): void {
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
				} else {
					callback(filePath); // Retourner l'original si pas de canvas
				}
			});
		} catch (error) {
			console.error('Error resizing image:', error);
			callback(filePath); // Retourner l'original en cas d'erreur
		}
	}

	/**
	 * Compresser une image
	 */
	compressImage(filePath: string, quality: number = 0.8, callback: (compressedPath: string) => void): void {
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
		} catch (error) {
			console.error('Error compressing image:', error);
			callback(filePath); // Retourner l'original en cas d'erreur
		}
	}

	/**
	 * Obtenir les informations d'un média
	 */
	getMediaInfo(filePath: string, callback: (info: any) => void): void {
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
		} catch (error) {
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

// Instance singleton
export const mediaService = new MediaService();

// Exports pour compatibilité
export function addMediaTmp(lid: number, rid: number, type: string, filePath: string, mediaType: string, callback: (result: any) => void): void {
	mediaService.addMediaTmp(lid, rid, type, filePath, mediaType, callback);
}

export function addOneMedia(lid: number, rid: number, type: string, filePath: string, mediaType: string, callback: (result: any) => void): void {
	mediaService.addOneMedia(lid, rid, type, filePath, mediaType, callback);
}

export function queueAddMedia(lid: number, rid: number, type: string, medias: string[], index: number, callback: () => void): void {
	mediaService.queueAddMedia(lid, rid, type, medias, index, callback);
}

export function deletedMedia(mid: number, callback?: () => void): void {
	mediaService.deletedMedia(mid, callback);
}

export function updateMedia(mediaId: number, data: any, callback: (result: any) => void): void {
	mediaService.updateMedia(mediaId, data, callback);
}

export function resizeImage(filePath: string, width: number, height: number, callback: (resizedPath: string) => void): void {
	mediaService.resizeImage(filePath, width, height, callback);
}

export function compressImage(filePath: string, quality: number, callback: (compressedPath: string) => void): void {
	mediaService.compressImage(filePath, quality, callback);
}

export function getMediaInfo(filePath: string, callback: (info: any) => void): void {
	mediaService.getMediaInfo(filePath, callback);
}

export function getMediaList(lid: number, rid: number, callback: (medias: any[]) => void): void {
	mediaService.getMediaList(lid, rid, callback);
}

export function approved(id: number, callback: () => void): void {
	mediaService.approved(id, callback);
}