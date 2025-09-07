# Correction de l'appel API - Version finale corrigée

## Problème principal identifié

L'application tentait d'appeler des endpoints qui **n'existent pas** dans l'API :

1. ❌ `auth/login` - **N'existe pas** (pas d'objet Auth dans l'API)
2. ❌ `user/get` via POST avec code WeChat - **Mauvaise méthode**

## Endpoints réellement disponibles

Après vérification du code API, les endpoints disponibles sont :

✅ **Objet User** (`/api/?object=user&action=X`) :
- `user/get` (GET) - Récupère les données utilisateur authentifié
- `user/save` (POST) - Sauvegarde les données utilisateur
- `user/create` (POST) - Crée un nouvel utilisateur
- `user/getNotificationNB` (GET) - Nombre de notifications
- ... autres méthodes

❌ **Objet Auth** - **N'existe pas dans l'API**

## Solution implementée

### Correction des méthodes `login()` et `loginAsync()`

**Fichier**: `/mnt/d/work/goexpatsapp/services/userService.ts`

**Avant** (incorrect) :
```typescript
app.callApi({
  url: 'auth/login',    // ❌ N'existe pas
  method: 'POST',
  data: { code: res.code }
});
```

**Après** (correct) :
```typescript
app.callApi({
  url: 'user/get',      // ✅ Existe
  method: 'GET'         // ✅ Pas besoin du code en POST
});
```

### Comment fonctionne `user/get`

L'endpoint `user/get` :
1. **Ne nécessite pas de code WeChat en POST**
2. Utilise `User::getUserUID()` et `User::getOpenId()` automatiquement
3. Retourne les données utilisateur si authentifié
4. Retourne un utilisateur anonyme si non authentifié

## Flux de démarrage corrigé

### Maintenant :
1. App démarre → `userService.initialize()`
2. Vérifie session WeChat → `wx.checkSession()`
3. Appelle `this.login()`
4. **`wx.login()` pour obtenir un code WeChat frais**
5. **`GET user/get` pour récupérer les données utilisateur**
6. Sauvegarde les données utilisateur

## Appels API générés

Maintenant, au démarrage de l'application, vous devriez voir :

1. **`GET /api/?object=user&action=get`** - Pour récupérer les données utilisateur
2. **Plus d'erreurs 404** sur des endpoints inexistants
3. Les logs de console :
   - "WeChat login code: [code]"
   - "User data loaded successfully from user/get"

## Avantages de cette correction

1. **Utilise des endpoints qui existent réellement** dans l'API
2. **Élimine les erreurs 404** sur `auth/login`
3. **Suit la logique de l'API** qui identifie automatiquement l'utilisateur
4. **Méthode plus simple** - pas besoin de passer le code WeChat à l'API

## Tests recommandés

1. **Vérifier les appels réseau** : Plus d'erreurs 404 sur auth/login
2. **Confirmer l'appel user/get** : Doit apparaître dans les logs réseau
3. **Tester les données utilisateur** : Vérifier que les bonnes données sont récupérées
4. **Session expirée** : Vérifier le renouvellement automatique
