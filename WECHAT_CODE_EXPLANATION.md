# Explication : Pourquoi le code WeChat change-t-il ?

## Comportement normal de l'API WeChat

### Le `code` (temporaire)
- ✅ **Change à chaque `wx.login()`** - C'est normal !
- ⏰ **Expire en quelques minutes**
- 🔒 **Usage unique** - mesure de sécurité
- 🎯 **Sert uniquement à l'authentification initiale**

### L'`openid` (permanent)
- ✅ **Reste constant** pour un utilisateur sur votre app
- 🔑 **Vrai identifiant** de l'utilisateur
- 📝 **Obtenu en échangeant le `code` avec l'API WeChat**

## Le flux correct d'authentification WeChat

```
1. App → wx.login() → code temporaire (ex: "abc123")
2. App → Envoie code à votre API
3. API → Échange code avec WeChat → obtient openid permanent (ex: "user_xyz_permanent")
4. API → Utilise openid pour identifier/créer utilisateur
5. API → Retourne données utilisateur avec openid
```

## Votre situation actuelle

Votre code sauvegardait le `code` temporaire au lieu de l'`openid` permanent :

**Avant** (incorrect) :
```typescript
code: res.code  // Code temporaire qui change !
```

**Après** (corrigé) :
```typescript
code: userRes.data.wechatId || userRes.data.openid || res.code  // Openid permanent
```

## Pourquoi cette architecture ?

WeChat utilise cette architecture pour la sécurité :

1. **Le `code` temporaire** empêche les attaques de replay
2. **L'échange côté serveur** protège votre `secret` d'app
3. **L'`openid` permanent** permet d'identifier l'utilisateur de façon stable

## Vérification dans votre API

Dans `/objects/User.php`, votre API fait bien l'échange :

```php
// Ligne 1025 - Échange code → openid
$url = "https://api.weixin.qq.com/sns/jscode2session?appid=" . $appid . "&secret=" . $secret . "&js_code=" . $openId . "&grant_type=authorization_code";
$res = file_get_contents($url);
$json = json_decode($res);
```

## Conclusion

- ✅ **Le code qui change = Normal et sécurisé**
- ✅ **L'openid qui reste constant = Ce qui identifie vraiment l'utilisateur**
- ✅ **Votre API fait correctement l'échange**
- ✅ **Maintenant votre app utilise l'openid permanent**

Le changement de code n'est pas un bug, c'est une fonctionnalité de sécurité ! 🔒
