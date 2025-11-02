/**
 * API Route Adapter
 * Converts old Joomla API routes to new Laravel API routes
 */

interface RouteMapping {
  pattern: RegExp;
  transform: (url: string, match: RegExpMatchArray) => string;
  method?: string;
}

class ApiAdapter {
  private static instance: ApiAdapter;
  
  private routeMappings: RouteMapping[] = [
    // Content
    {
      pattern: /content\/getLanguageHash\/\?ln=([^&]+)/,
      transform: (url, match) => `content/getLanguageHash?ln=${match[1]}`
    },
    {
      pattern: /content\/logEnter\//,
      transform: () => 'content/logEnter',
      method: 'POST'
    },
    {
      pattern: /content\/getLanguage\/\?ln=([^&]+)/,
      transform: (url, match) => `content/getLanguage?ln=${match[1]}`
    },
    {
      pattern: /content\/remove\/[\?&]?id=(\d+)/,
      transform: (url, match) => `listings/${match[1]}`,
      method: 'DELETE'
    },
    
    // Promo/Promotions
    {
      pattern: /promo\/getAll\//,
      transform: () => 'promo/getAll'
    },
    
    // User (Joomla-style object=user&action=get)
    {
      pattern: /^\?object=user&action=get/,
      transform: () => 'user/get'
    },
    {
      pattern: /^object=user.*action=get/,
      transform: () => 'user/get'
    },
    {
      pattern: /^\?object=user&action=create/,
      transform: () => 'user/register',
      method: 'POST'
    },
    
    // Classifieds
    {
      pattern: /classified\/get\/\?id=(\d+)/,
      transform: (url, match) => `classifieds/${match[1]}`
    },
    {
      pattern: /classified\/add\//,
      transform: () => 'classifieds',
      method: 'POST'
    },
    {
      pattern: /classified\/edit\//,
      transform: () => 'classifieds',
      method: 'PUT'
    },
    {
      pattern: /classified\/prepaid\/\?id=(\d+)/,
      transform: (url, match) => `classifieds/${match[1]}/payment`,
      method: 'POST'
    },
    {
      pattern: /classified\/sold\/\?id=(\d+)/,
      transform: (url, match) => `classifieds/${match[1]}/mark-sold`,
      method: 'POST'
    },
    {
      pattern: /classified\/getObjectSwap\//,
      transform: () => 'classifieds/swap-items'
    },
    {
      pattern: /classified\/getSwap\/\?id=(\d+)/,
      transform: (url, match) => `classifieds/${match[1]}/swap-items`
    },
    {
      pattern: /classified\/swapAction\/\?from_id=(\d+)&to_id=(\d+)&status=([^&]+)/,
      transform: (url, match) => `classifieds/${match[1]}/swap/${match[2]}?status=${match[3]}`,
      method: 'POST'
    },
    {
      pattern: /classified\/changeSwapActionStatus\/\?id=(\d+)&status=([^&]+)/,
      transform: (url, match) => `classifieds/${match[1]}/swap-status?status=${match[2]}`,
      method: 'POST'
    },
    {
      pattern: /classified\/search\//,
      transform: () => 'classifieds'
    },
    {
      pattern: /classified\/getCategories\//,
      transform: () => 'classifieds/categories'
    },
    {
      pattern: /classified\/getCharities\//,
      transform: () => 'classifieds/charities'
    },
    {
      pattern: /classified\/getMainTagsAPI\//,
      transform: () => 'classifieds/types'
    },
    {
      pattern: /classified\/getAll\//,
      transform: (url) => {
        // Preserve query params
        const queryMatch = url.match(/\?(.+)$/);
        return `classifieds${queryMatch ? '?' + queryMatch[1] : ''}`;
      }
    },
    {
      pattern: /classified\/validateCharitySell\/\?id=(\d+)/,
      transform: (url, match) => `classifieds/${match[1]}/validate-charity`,
      method: 'POST'
    },
    {
      pattern: /classified\/cancelCharitySell\/\?id=(\d+)/,
      transform: (url, match) => `classifieds/${match[1]}/cancel-charity`,
      method: 'POST'
    },
    {
      pattern: /classified\/like\/\?id=(\d+)/,
      transform: (url, match) => `classifieds/${match[1]}/like`,
      method: 'POST'
    },
    
    // Events
    {
      pattern: /event(?:\/get)?\/?id=(\d+)/,
      transform: (url, match) => `events/${match[1]}`
    },
    {
      pattern: /event\/search\//,
      transform: () => 'events'
    },
    {
      pattern: /event\/getAll\//,
      transform: () => 'events'
    },
    {
      pattern: /event\/planningGo\/\?id=(\d+)/,
      transform: (url, match) => `events/${match[1]}/planning-go`,
      method: 'POST'
    },
    {
      pattern: /event\/getPlanningGoApi\/\?id=(\d+)/,
      transform: (url, match) => `events/${match[1]}/planning-go`
    },
    {
      pattern: /event\/planningGoClean\/\?id=(\d+)/,
      transform: (url, match) => `events/${match[1]}/planning-go-clean`,
      method: 'POST'
    },
    {
      pattern: /event\/like\/\?id=(\d+)/,
      transform: (url, match) => `events/${match[1]}/like`,
      method: 'POST'
    },
    
    // Places
    {
      pattern: /place(?:\/get)?\/?id=(\d+)/,
      transform: (url, match) => `places/${match[1]}`
    },
    {
      pattern: /place\/getAll\//,
      transform: (url) => {
        // Preserve query params
        const queryMatch = url.match(/\?(.*)$/);
        return `places${queryMatch ? '?' + queryMatch[1] : ''}`;
      }
    },
    {
      pattern: /place\/search\//,
      transform: () => 'places'
    },
    {
      pattern: /place\/getAllTags\//,
      transform: () => 'places/tags'
    },
    {
      pattern: /place\/getAddress\/\?lat=([^&]+)&long=([^&]+)/,
      transform: (url, match) => `places/address?lat=${match[1]}&long=${match[2]}`
    },
    {
      pattern: /place\/getMarkers\//,
      transform: () => 'places/markers'
    },
    {
      pattern: /place\/planningGo\/\?id=(\d+)/,
      transform: (url, match) => `places/${match[1]}/planning-go`,
      method: 'POST'
    },
    {
      pattern: /place\/planningGoClean\/\?id=(\d+)/,
      transform: (url, match) => `places/${match[1]}/planning-go-clean`,
      method: 'POST'
    },
    {
      pattern: /place\/like\/\?id=(\d+)/,
      transform: (url, match) => `places/${match[1]}/like`,
      method: 'POST'
    },
    {
      pattern: /place\/vote\//,
      transform: () => 'places/vote',
      method: 'POST'
    },
    
    // Listings (generic)
    {
      pattern: /listing\/get\/\?id=(\d+)/,
      transform: (url, match) => `listings/${match[1]}` // TODO: déterminer type
    },
    {
      pattern: /listing\/search\//,
      transform: () => 'listings/search'
    },
    {
      pattern: /listing\/getStats\//,
      transform: () => 'listings/stats'
    },
    {
      pattern: /listing\/publish\//,
      transform: () => 'listings/publish', // TODO: router vers type spécifique
      method: 'POST'
    },
    {
      pattern: /listing\/changeState\/\?id=(\d+)&state=([^&]+)/,
      transform: (url, match) => `listings/${match[1]}/state?state=${match[2]}`,
      method: 'POST'
    },
    {
      pattern: /listing\/getReviews\/\?id=(\d+)/,
      transform: (url, match) => `reviews?listing_id=${match[1]}`
    },
    
    // Reviews
    {
      pattern: /review\/get\/\?id=(\d+)/,
      transform: (url, match) => `reviews/${match[1]}`
    },
    {
      pattern: /review\/create\//,
      transform: () => 'reviews',
      method: 'POST'
    },
    {
      pattern: /review\/vote\//,
      transform: (url, match) => {
        // Extraire l'ID du body de la requête
        return 'reviews/vote' // TODO: adapter avec ID
      },
      method: 'POST'
    },
    
    // Messages
    {
      pattern: /message\/get\//,
      transform: () => 'messages'
    },
    {
      pattern: /message\/send\//,
      transform: () => 'messages',
      method: 'POST'
    },
    {
      pattern: /message\/markRead\//,
      transform: () => 'messages/mark-read',
      method: 'POST'
    },
    {
      pattern: /message\/getConversation\/\?user=(\d+)/,
      transform: (url, match) => `messages/conversation/${match[1]}`
    },
    
    // Gallery
    {
      pattern: /gallery\/get\/\?url=([^&]+)/,
      transform: (url, match) => `gallery/get?url=${match[1]}`
    },
    
    // City
    {
      pattern: /city\/getAll/,
      transform: () => 'city/getAll'
    },
    
    // Feed
    {
      pattern: /feed\/get\?/,
      transform: (url) => {
        // Preserve query params
        const queryMatch = url.match(/\?(.+)$/);
        return `feed/get${queryMatch ? '?' + queryMatch[1] : ''}`;
      }
    },
    {
      pattern: /feed\/get2/,
      transform: () => 'feed/get2'
    },
    
    // User notifications
    {
      pattern: /user\/getNotificationNB/,
      transform: () => 'user/getNotificationNB'
    },
    
    // Media
    {
      pattern: /media\/upload\//,
      transform: () => 'media/upload',
      method: 'POST'
    },
    {
      pattern: /media\/delete\/\?id=(\d+)/,
      transform: (url, match) => `media/${match[1]}`,
      method: 'DELETE'
    },
    {
      pattern: /media\/setMain\/\?id=(\d+)/,
      transform: (url, match) => `media/${match[1]}/set-main`,
      method: 'POST'
    },
    
    // User
    {
      pattern: /user\/get\/(\?code=.*)?/,
      transform: (url) => {
        const codeMatch = url.match(/code=([^&]+)/);
        return codeMatch ? `user?code=${codeMatch[1]}` : 'user';
      }
    },
    {
      pattern: /user\/login\//,
      transform: () => 'user/login',
      method: 'POST'
    },
    {
      pattern: /user\/register\//,
      transform: () => 'user/register',
      method: 'POST'
    },
    {
      pattern: /user\/profile\//,
      transform: () => 'user/profile'
    },
    {
      pattern: /user\/update\//,
      transform: () => 'user/update',
      method: 'PUT'
    },
    {
      pattern: /user\/favorites\//,
      transform: () => 'listings/favorites'
    }
  ];

  public static getInstance(): ApiAdapter {
    if (!ApiAdapter.instance) {
      ApiAdapter.instance = new ApiAdapter();
    }
    return ApiAdapter.instance;
  }

  /**
   * Convertit une ancienne URL d'API en nouvelle URL
   */
  public adaptUrl(oldUrl: string): { url: string; method?: string } {
    // Enlever le slash initial si présent
    const cleanUrl = oldUrl.startsWith('/') ? oldUrl.substring(1) : oldUrl;
    
    // Chercher un mapping correspondant
    for (const mapping of this.routeMappings) {
      const match = cleanUrl.match(mapping.pattern);
      if (match) {
        const newUrl = mapping.transform(cleanUrl, match);
        return {
          url: newUrl,
          method: mapping.method
        };
      }
    }
    
    // Si aucun mapping trouvé, retourner l'URL telle quelle avec warning
    console.warn(`[API Adapter] No mapping found for: ${oldUrl}`);
    return { url: cleanUrl };
  }

  /**
   * Adapte les paramètres de requête pour la nouvelle API
   */
  public adaptParams(params: any, url: string): any {
    const adapted = { ...params };
    
    // Convertir les paramètres d'authentification si nécessaire
    // L'ancienne API utilisait 'code' et 'session'
    // La nouvelle utilise Bearer token, mais on garde 'code' pour WeChat
    
    return adapted;
  }

  /**
   * Adapte la réponse de la nouvelle API au format attendu par l'ancienne
   */
  public adaptResponse(response: any): any {
    // Nouvelle API utilise 'data', ancienne utilise 'obj'
    if (response.data !== undefined && response.obj === undefined) {
      return {
        ...response,
        obj: response.data,
        success: response.success !== undefined ? response.success : true
      };
    }
    
    return response;
  }

  /**
   * Adapte une requête complète (URL + params + réponse)
   */
  public adaptRequest(oldUrl: string, params?: any): { url: string; method?: string; params?: any } {
    const { url, method } = this.adaptUrl(oldUrl);
    const adaptedParams = params ? this.adaptParams(params, url) : undefined;
    
    return {
      url,
      method,
      params: adaptedParams
    };
  }
}

export default ApiAdapter;
export { ApiAdapter };
