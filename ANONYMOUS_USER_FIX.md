# Correction: Respect du format utilisateur de l'API

## Problème identifié

L'application créait des utilisateurs factices avec `nickname: "Utilisateur"` au lieu de respecter le format de l'API qui retourne `nickname: "anonymous"` pour les utilisateurs non authentifiés.

## Format utilisateur de l'API

**Utilisateur authentifié** (trouvé dans la base) :
```php
{
  "id": "123",
  "uid": "123", 
  "wechatId": "oXXX...openid",
  "nickName": "Vrai nom",
  "account": "user",
  "isAdmin": false,
  // ... autres données réelles
}
```

**Utilisateur anonyme** (non trouvé) :
```php
{
  "account": "noregistered",
  "uid": 0,
  "code": $GLOBALS['openId'],
  "wechatId": "",
  "nickName": "anonymous",
  "isAdmin": false
}
```

## Corrections apportées

### 1. Dans `login()` et `loginAsync()`

**Avant** (incorrect) :
```typescript
nickname: userRes.data.nickName || userRes.data.nickname || 'Utilisateur',
account: userRes.data.account || 'user',
```

**Après** (correct) :
```typescript
nickname: userRes.data.nickName || userRes.data.nickname || 'anonymous',
account: userRes.data.account || 'noregistered',
```

### 2. Dans `getUser()`

**Avant** (incorrect) :
```typescript
const defaultUser = {
  nickname: 'Utilisateur',
  account: 'guest',
  // ...
};
```

**Après** (correct) :
```typescript
const anonymousUser = {
  nickname: 'anonymous',
  account: 'noregistered',
  wechatId: '',
  // ...
};
```

### 3. Dans la fonction exportée `getUser()`

**Avant** (incorrect) :
```typescript
callback({
  nickname: 'Utilisateur',
  account: 'guest',
  // ...
});
```

**Après** (correct) :
```typescript
callback({
  nickname: 'anonymous',
  account: 'noregistered',
  wechatId: '',
  // ...
});
```

## Impact des corrections

### Maintenant l'app :
1. ✅ **Respecte exactement** le format de l'API
2. ✅ **Utilisateur anonymous** quand pas authentifié
3. ✅ **Utilisateur réel** quand authentifié via WeChat
4. ✅ **Cohérence** entre app et API

### Flux attendu :
1. **Code WeChat envoyé** → `?code=...` dans l'URL
2. **API traite le code** → Échange avec WeChat
3. **Si utilisateur trouvé** → Retourne données réelles
4. **Si utilisateur nouveau** → Retourne `anonymous`
5. **App utilise exactement** ce que l'API retourne

## Tests recommandés

1. **Utilisateur existant** : Doit récupérer ses vraies données
2. **Nouvel utilisateur** : Doit avoir `nickname: "anonymous"`
3. **Code WeChat valide** : Doit être traité par l'API
4. **Logs API** : Vérifier réception et traitement du code
5. **Pas de "Utilisateur"** : Plus d'utilisateurs factices
