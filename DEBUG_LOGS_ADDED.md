# 🔍 Logs de débogage ajoutés au UserService

## Objectif
Comprendre pourquoi l'application identifie l'utilisateur comme "anonymous" au lieu de l'utilisateur réel.

## Logs ajoutés

### 1. **Initialisation (initialize)**
- 🔵 Début/fin d'initialisation
- 📦 Affichage de l'utilisateur en cache (nickname, account, uid)
- 🔑 Code WeChat obtenu
- ✅ Détection si utilisateur valide en cache
- 🔄 Indication si authentification en arrière-plan ou immédiate

### 2. **Authentification (authenticateUser)**
- 🔐 Début/fin d'authentification
- 📡 Appel API et réponse
- ✅ Validation de la réponse API
- 👤 Données utilisateur serveur traitées
- 🔄 Décision de mise à jour du cache
- 💾 Sauvegarde ou utilisation du cache

### 3. **Traitement utilisateur serveur (processServerUser)**
- 🔍 Affichage des données brutes du serveur
- ✅ Affichage des données traitées

### 4. **Cache (getCachedUser)**
- 📦 Affichage de l'utilisateur récupéré du cache
- ❌ Erreurs de lecture du cache

### 5. **Sauvegarde (saveUser)**
- 💾 Données de l'utilisateur sauvegardé
- ✅ Confirmation de sauvegarde
- ❌ Erreurs de sauvegarde

### 6. **Utilisateur anonyme (createAnonymousUser)**
- 👤 Création d'un utilisateur anonyme
- ✅ Confirmation de création

## Comment utiliser

1. **Ouvrir la console WeChat Developer Tools**
2. **Redémarrer l'application** (ou la compiler)
3. **Observer les logs** avec les émojis suivants :
   - 🔵 = Étapes principales
   - 📦 = Cache
   - 🔑 = WeChat
   - �� = API
   - 👤 = Utilisateur
   - ✅ = Succès
   - ❌ = Erreur
   - 🔄 = Processus
   - 💾 = Sauvegarde

## Scénarios à vérifier

### ✅ Utilisateur connecté
```
🔵 === DÉBUT INITIALISATION ===
📦 Utilisateur en cache: {nickname: "John", account: "registered", uid: "12345"}
🔑 Code WeChat obtenu: abc123...
✅ Utilisateur valide en cache, utilisation immédiate
✅ userReady = true (utilisateur en cache)
🔄 Authentification en arrière-plan lancée
🔵 === FIN INITIALISATION ===
```

### ⚠️ Premier lancement (pas de cache)
```
🔵 === DÉBUT INITIALISATION ===
📦 Aucun utilisateur en cache
🔑 Code WeChat obtenu: abc123...
⚠️ Pas d'utilisateur valide en cache, authentification requise
🔐 === DÉBUT AUTHENTIFICATION ===
📡 Appel API user/get...
...
```

### ❌ Utilisateur anonymous (problème)
Si vous voyez "anonymous" partout, cherchez dans les logs :
- Est-ce que le cache contient "anonymous" ?
- Est-ce que l'API retourne "anonymous" ?
- À quel moment l'utilisateur devient "anonymous" ?

## Prochaines étapes

Une fois les logs analysés, on pourra :
1. Identifier le point exact où l'utilisateur devient "anonymous"
2. Vérifier si c'est un problème de cache, d'API ou de traitement
3. Corriger le problème à la source
