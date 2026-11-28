# Déployer MaBoutique sur MonsterASP

MonsterASP héberge les applications Node.js sous Windows / IIS. IIS démarre Node grâce au fichier
[`server/web.config`](server/web.config). On ne peut pas lancer `npm install` sur le serveur, donc on
envoie le site **avec** son dossier `node_modules` sous forme de ZIP.

## 1. Créer le site

1. Connectez-vous au panneau de contrôle MonsterASP.
2. Créez un site web (offre gratuite possible). Notez son adresse, par exemple `monsite.runasp.net`.

## 2. Créer la base MySQL

1. **Databases → Add database** → Free → **MySQL 8.0** → Create Database.
   (MonsterASP utilise MariaDB 10.10, compatible MySQL 8.0 : rien à changer dans le code.)
2. Notez :
   - le **nom de la base** et l'**utilisateur** (de la forme `dbXXXX`) ;
   - le **mot de passe** ;
   - le **nom du serveur local** (onglet *Local access*). Le site s'y connecte, sur le port 3306.

## 3. Définir les variables d'environnement

Dans **votre site → Scripting → Environment variables**, ajoutez :

| Nom           | Valeur                                         |
|---------------|------------------------------------------------|
| `DB_DIALECT`  | `mysql`                                        |
| `DB_HOST`     | le nom du serveur local (onglet *Local access*) |
| `DB_PORT`     | `3306`                                         |
| `DB_NAME`     | `dbXXXX`                                       |
| `DB_USER`     | `dbXXXX`                                       |
| `DB_PASSWORD` | votre mot de passe                             |
| `JWT_SECRET`  | une longue chaîne aléatoire (voir ci-dessous)  |

Pour générer un `JWT_SECRET`, lancez cette commande dans PowerShell :

```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }) -as [byte[]])
```

> Ne mettez pas ces valeurs dans un fichier envoyé sur le serveur ni sur GitHub.

## 4. Créer les tables et le compte admin

Le serveur crée les tables tout seul au démarrage, mais il faut lancer le *seed* une fois pour avoir
le compte admin et les produits de démonstration. On le lance **depuis votre PC**, connecté à la base distante.

1. **Changez d'abord le mot de passe admin** dans [`server/src/seed.js`](server/src/seed.js) (`admin123` est public sur GitHub).
2. Dans MonsterASP, activez l'**accès distant** de la base (onglet *Remote access*).
3. Dans PowerShell, en remplaçant les valeurs :

```powershell
cd C:\Users\moham\dev\ma-boutique\server
$env:DB_DIALECT='mysql'; $env:DB_HOST='dbXXXX.public.databaseasp.net'; $env:DB_PORT='3306'; $env:DB_NAME='dbXXXX'; $env:DB_USER='dbXXXX'; $env:DB_PASSWORD='votre-mot-de-passe'; $env:DB_SSL='true'
npm run seed
```

   ⚠️ `npm run seed` **efface toutes les données** de la base. Ne le relancez pas une fois le site en service.

4. Fermez cette fenêtre PowerShell (les variables disparaissent), puis **désactivez l'accès distant**.

## 5. Préparer et envoyer le site

1. Créez le ZIP :

   ```powershell
   cd C:\Users\moham\dev\ma-boutique
   powershell -ExecutionPolicy Bypass -File .\build-deploy.ps1
   ```

   Le fichier `deploy\ma-boutique.zip` contient `src/`, `public/`, `node_modules/`, `logs/` et `web.config`.

2. Dans MonsterASP, ouvrez le **gestionnaire de fichiers** du site (ou le déploiement par ZIP),
   envoyez le ZIP dans **`wwwroot`** et décompressez-le **directement dans `wwwroot`**
   (`web.config` doit être à la racine de `wwwroot`, pas dans un sous-dossier).
3. Redémarrez l'application (bouton *Restart*), puis ouvrez `https://monsite.runasp.net`.

Pour une mise à jour : relancez `build-deploy.ps1`, renvoyez le ZIP, décompressez en remplaçant les fichiers, redémarrez.

## En cas de problème

- **Erreur 500 / page blanche** : lisez le dossier `wwwroot/logs/`, où Node écrit ses messages d'erreur.
  - `Connexion à la base impossible` : vérifiez les variables `DB_*` de l'étape 3.
  - `SyntaxError` sur `import` ou erreur au chargement d'Express : la version de Node du serveur est trop ancienne
    (il faut **Node 18 ou plus**). Le journal affiche la version utilisée ; contactez le support MonsterASP si besoin.
- **Le premier chargement est lent** : sur l'offre gratuite, le site s'arrête quand il n'est pas utilisé
  et redémarre à la première visite.
- **HTTPS** : sur l'offre gratuite, il s'active sur demande auprès du support, après l'envoi du site.
- Une fois que tout fonctionne, vous pouvez passer `stdoutLogEnabled="false"` dans `web.config`.

## Limites de l'offre gratuite (à la date de rédaction)

256 Mo de mémoire par site, 5 Go de disque, base de données de 1 Go (Europe uniquement, sans sauvegarde
automatique), services inactifs archivés après 6 mois.
