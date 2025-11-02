# Guide de Migration API - GoExpats App vers Laravel

## Structure des URLs

### Ancienne API (Joomla)
- Base: `https://api.goexpats.com/`
- Format: `classified/get/?id=123`

### Nouvelle API (Laravel)
- Base: `http://127.0.0.1:8000/api/`
- Format: `classifieds/123`

## Mapping des Routes

### Classifieds (Petites Annonces)

| Ancien | Nouveau | Méthode | Params |
|--------|---------|---------|--------|
| `classified/get/?id={id}` | `classifieds/{id}` | GET | - |
| `classified/getCategories/` | **À créer** | GET | - |
| `classified/getCharities/` | **À créer** | GET | - |
| `classified/prepaid/?id={id}` | **À créer** (paiement) | POST | - |
| `classified/sold/?id={id}` | `classifieds/{id}/mark-sold` | POST | - |
| `classified/getObjectSwap/` | **À créer** | GET | - |
| `classified/swap/` | **À créer** | POST | - |
| `classified/requestGive/` | **À créer** | POST | - |
| `classified/search/` | `classifieds?search={query}` | GET | filters |

### Events (Événements)

| Ancien | Nouveau | Méthode | Params |
|--------|---------|---------|--------|
| `event/get/?id={id}` | `events/{id}` | GET | - |
| `event/search/` | `events?search={query}` | GET | filters |

### Places (Lieux)

| Ancien | Nouveau | Méthode | Params |
|--------|---------|---------|--------|
| `place/get/?id={id}` | `places/{id}` | GET | - |
| `place/search/` | `places?search={query}` | GET | filters |

### Listings (Général)

| Ancien | Nouveau | Méthode | Params |
|--------|---------|---------|--------|
| `listing/get/?id={id}` | `listings/{id}` **ou** type spécifique | GET | - |
| `listing/search/` | `listings/search?q={query}` | GET | filters |
| `listing/getModeration/` | **À créer** | GET | - |
| `listing/claim/` | **À créer** | POST | - |
| `listing/moderateClaim/` | **À créer** | POST | - |
| `listing/moderation/` | **À créer** | POST | - |
| `listing/publish/` | **POST à type spécifique** | POST | data |
| `listing/getReviews/?id={id}` | `reviews?listing_id={id}` | GET | - |
| `listing/getReference/` | **À créer** | GET | - |
| `listing/getStats/` | `listings/stats` | GET | filters |

### Reviews (Avis)

| Ancien | Nouveau | Méthode | Params |
|--------|---------|---------|--------|
| `review/get/?id={id}` | `reviews/{id}` | GET | - |
| `review/create/` | `reviews` | POST | data |
| `review/vote/` | `reviews/{id}/vote` | POST | {type} |

### Messages

| Ancien | Nouveau | Méthode | Params |
|--------|---------|---------|--------|
| `message/get/` | `messages` | GET | filters |
| `message/send/` | `messages` | POST | data |
| `message/markRead/` | `messages/mark-read` **ou** `messages/{id}/mark-read` | POST | {id} |
| `message/getConversation/?user={id}` | `messages/conversation/{user_id}` | GET | - |

### Media

| Ancien | Nouveau | Méthode | Params |
|--------|---------|---------|--------|
| `media/upload/` | `media/upload` | POST | FormData |
| `media/delete/?id={id}` | `media/{id}` | DELETE | - |
| `media/setMain/?id={id}` | `media/{id}/set-main` | POST | - |

### User

| Ancien | Nouveau | Méthode | Params |
|--------|---------|---------|--------|
| `user/get/?code={wechat}` | `user?code={wechat}` **ou** `user/get?code={wechat}` | GET | - |
| `user/login/` | `user/login` | POST | credentials |
| `user/register/` | `user/register` | POST | data |
| `user/profile/` | `user/profile` | GET | Auth requis |
| `user/update/` | `user/update` | PUT | Auth requis |
| `user/favorites/` | `user/favorites` **ou** `listings/favorites` | GET | Auth requis |

## Format de Réponse

### Ancien (Joomla)
```json
{
  "success": true,
  "obj": {...},
  "message": "Success"
}
```

### Nouveau (Laravel)
```json
{
  "success": true,
  "data": {...},
  "message": "Success"
}
```

**⚠️ IMPORTANT**: Changer `obj` en `data` dans toutes les réponses!

## Authentication

### Ancien
- Paramètres `code` et `session` dans les requêtes

### Nouveau  
- Header `Authorization: Bearer {token}` pour routes protégées
- Sanctum pour session-based auth
- WeChat code toujours accepté via `?code={wechat_code}`

## Tâches Prioritaires

1. ✅ Mettre à jour `appConfigLocal.ts` - URL déjà configurée
2. 🔄 Créer adaptateur dans `apiService.ts` pour mapper anciennes routes → nouvelles
3. 🔄 Modifier les services pour utiliser nouvelles structures
4. ⚠️ Créer endpoints manquants dans Laravel:
   - Categories (classifieds)
   - Charities
   - Swap system
   - Moderation
   - Claims
5. 🔄 Adapter format réponses: `obj` → `data`
6. 🔄 Implémenter authentification Sanctum

## Notes

- L'API Laravel utilise des routes RESTful standard
- Préfixes pluriels: `classifieds`, `events`, `places`, `reviews`, `messages`
- ID dans l'URL plutôt que query params: `/classifieds/123` vs `?id=123`
- Méthodes HTTP appropriées: GET/POST/PUT/DELETE
