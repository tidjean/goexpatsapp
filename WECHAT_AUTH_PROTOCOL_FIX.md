# Correction du protocole d'authentification WeChat

## Problème identifié

L'application ne suivait **pas le protocole d'authentification WeChat** correct :

1. ❌ **Code temporaire non envoyé à l'API**
2. ❌ **API ne pouvait pas faire l'échange avec WeChat**
3. ❌ **Utilisateur créé avec des champs vides** (`id: ""`, `openid: ""`, `wechatId: ""`)
4. ❌ **Sauvegarde du code temporaire** au lieu de l'openid permanent

## Le protocole WeChat correct

```
1. App → wx.login() → Code temporaire
2. App → Envoie code à API via paramètre ?code=...
3. API → Échange code avec WeChat → Obtient openid permanent
4. API → Trouve/crée utilisateur avec openid → Retourne données utilisateur
5. App → Sauvegarde données utilisateur avec openid permanent
```

## Corrections apportées

### 1. Stockage temporaire du code WeChat

**Dans `login()` et `loginAsync()` :**
```typescript
// Stocker temporairement le code WeChat pour que callApi puisse l'utiliser
const tempUser = {
  wechatId: res.code,  // Code temporaire WeChat
  code: res.code
};
wx.setStorageSync('user', tempUser);
```

### 2. Suppression du paramètre `noUser`

**Avant** (incorrect) :
```typescript
app.callApi({
  url: 'user/get',
  method: 'GET'
}, true); // noUser = true → Pas de code envoyé !
```

**Après** (correct) :
```typescript
app.callApi({
  url: 'user/get',
  method: 'GET'
}); // callApi va automatiquement ajouter ?code=...
```

### 3. Utilisation des données retournées par l'API

```typescript
code: userRes.data.wechatId || userRes.data.openid || userRes.data.code || ''
```

L'API retourne maintenant les bonnes données utilisateur avec l'openid permanent.

## Flux corrigé

### Maintenant l'URL devient :
```
goexpats.com/api/user/get?code=VRAI_CODE_WECHAT&session=&api=tianjin
```

### L'API peut maintenant :
1. **Recevoir le code WeChat** via `?code=...`
2. **Faire l'échange avec WeChat** pour obtenir l'openid
3. **Trouver l'utilisateur existant** ou créer un nouveau
4. **Retourner les vraies données utilisateur**

## Résultat attendu

Au lieu de recevoir un utilisateur vide :
```javascript
{
  id: "",
  openid: "",
  wechatId: "",
  nickname: "Utilisateur"
  // ...
}
```

Vous devriez maintenant recevoir un utilisateur réel :
```javascript
{
  id: "123",
  openid: "oXXX...permanent_openid",
  wechatId: "oXXX...permanent_openid", 
  nickname: "Vrai nom utilisateur",
  // ... autres données réelles
}
```

## Tests recommandés

1. **Vérifier l'URL** : `?code=` doit contenir un vrai code WeChat
2. **Vérifier les données** : L'utilisateur doit avoir un `id` et `openid` non vides
3. **Tester la persistance** : L'utilisateur doit rester le même entre les sessions
4. **Logs API** : Vérifier que l'API reçoit et traite le code correctement
