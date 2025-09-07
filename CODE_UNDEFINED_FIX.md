# Correction du paramètre code=undefined

## Problème identifié

L'application faisait bien l'appel à `user/get`, mais avec un paramètre `code=undefined` :
```
goexpats.com/api/user/get?code=undefined&session=&api=tianjin
```

## Cause du problème

Dans la méthode `callApi` de `app.ts`, le code automatiquement ajoute des paramètres utilisateur :

```typescript
// Ligne 241 dans app.ts
data.url = base + data.url + sym + 'code=' + userData.wechatId + '&session=' + app.globalData.session + '&api=' + api.api
```

Le problème : quand on appelle `user/get` pour récupérer les données utilisateur, on n'a pas encore d'utilisateur valide, donc `userData.wechatId` est `undefined`.

## Solution implémentée

Ajout du paramètre `noUser: true` aux appels `callApi` pour `user/get` :

### Dans la méthode `login()` :
```typescript
app.callApi({
  url: 'user/get',
  method: 'GET',
  success: (userRes: any) => { /* ... */ },
  fail: (error) => { /* ... */ }
}, true); // noUser = true pour éviter le paramètre code=undefined
```

### Dans la méthode `loginAsync()` :
```typescript
app.callApi({
  url: 'user/get',
  method: 'GET',
  success: resolve,
  fail: reject
}, true); // noUser = true pour éviter le paramètre code=undefined
```

## Comment fonctionne la correction

Quand `noUser = true` est passé à `callApi` :

1. **Avant** (ligne 232 dans app.ts) :
   ```typescript
   if (data.url.includes('content/getLanguage/?ln=') !== false || noUser) {
     // Utilise seulement session, pas de paramètres utilisateur
     data.url = base + data.url + sym + 'session=' + app.globalData.session
   }
   ```

2. **Résultat** : L'URL devient :
   ```
   goexpats.com/api/user/get?session=&api=tianjin
   ```
   (Plus de `code=undefined` !)

## Impact de la correction

✅ **Avant** : `user/get?code=undefined&session=&api=tianjin`
✅ **Après** : `user/get?session=&api=tianjin`

- Élimination du paramètre `code=undefined`
- L'API `user/get` peut maintenant fonctionner correctement
- Utilise l'authentification WeChat native via les cookies/sessions

## Tests recommandés

1. **Vérifier l'URL** : Plus de `code=undefined` dans les logs réseau
2. **Tester la récupération** : Les données utilisateur sont-elles correctement récupérées ?
3. **Vérifier les logs** : "User data loaded successfully from user/get"
