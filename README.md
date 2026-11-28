# MaBoutique : e-commerce (MySQL · Express · Node · HTML/JS)

Site e-commerce organisé en **MVC** :

- **Modèle** : tables SQL (MySQL) définies avec l'ORM **Sequelize**
- **Vue** : pages **HTML / CSS / JavaScript** classiques (aucun framework)
- **Contrôleur** : fonctions Express qui reçoivent les requêtes et utilisent les modèles

```
server/
  src/
    config/db.js            connexion à la base (MySQL ou SQLite)
    models/                 MODÈLES : User, Category, Product, Order, OrderItem (+ index.js = relations)
    controllers/            CONTRÔLEURS : authController, productController, orderController
    routes/                 URL -> contrôleur : authRoutes, productRoutes, orderRoutes
    middleware/auth.js      vérification du token JWT et du rôle admin
    app.js                  point d'entrée : Express, API et fichiers statiques
    seed.js                 données de démonstration
  public/                   VUES (servies par Express)
    index.html  product.html  cart.html  checkout.html
    login.html  register.html  orders.html  admin.html
    css/style.css
    js/
      api.js                fetch vers l'API + fonctions utilitaires
      auth.js               connexion / déconnexion / pages protégées
      cart.js               panier (localStorage)
      layout.js             barre de navigation commune
      pages/                un fichier JS par page HTML
  web.config                configuration IIS pour l'hébergement MonsterASP
build-deploy.ps1            crée le ZIP à envoyer sur MonsterASP
```

Chemin d'une requête : **page HTML → `fetch('/api/...')` → route → contrôleur → modèle (SQL) → JSON → la page met à jour le HTML.**

## Fonctionnalités

- Catalogue avec recherche et filtre par catégorie, fiche produit
- Panier (sauvegardé dans le navigateur)
- Inscription / connexion (JWT + mots de passe hachés avec bcrypt)
- Commande : le prix est recalculé côté serveur et le stock est décrémenté dans une **transaction SQL**
- Historique « Mes commandes »
- Espace **admin** : CRUD produits et changement du statut des commandes

## Schéma SQL

| Table        | Colonnes principales                                          |
|--------------|---------------------------------------------------------------|
| `Users`      | id, name, email (unique), password, isAdmin                    |
| `Categories` | id, name                                                       |
| `Products`   | id, name, description, price, image, stock, **categoryId → Categories** |
| `Orders`     | id, total, status, address, city, phone, **userId → Users**    |
| `OrderItems` | id, quantity, price, **orderId → Orders**, **productId → Products** |

Les tables sont créées automatiquement par `sequelize.sync()` au démarrage.

## Installation

### 1. Base MySQL

Installez MySQL (ou XAMPP/WAMP), puis créez la base :

```sql
CREATE DATABASE ecommerce;
```

### 2. Lancer le site

```powershell
cd server
npm install
copy .env.example .env   # puis renseignez DB_USER / DB_PASSWORD / JWT_SECRET
npm run seed             # crée les tables + données de démo (efface les données existantes !)
npm run dev              # http://localhost:5000
```

Un seul serveur sert à la fois l'API et les pages HTML : ouvrez **http://localhost:5000**.

> Pas de MySQL sous la main ? Mettez `DB_DIALECT=sqlite` dans `.env` : un fichier `database.sqlite` sera utilisé.

> Les pages utilisent des modules JavaScript (`<script type="module">`) : ouvrez-les via le serveur
> (http://localhost:5000), pas en double-cliquant sur le fichier HTML.

Compte admin de démo : **admin@shop.com / admin123**

## API

| Méthode | Route                       | Contrôleur                 | Accès   |
|---------|-----------------------------|----------------------------|---------|
| POST    | `/api/auth/register`        | `authController.register`  | public  |
| POST    | `/api/auth/login`           | `authController.login`     | public  |
| GET     | `/api/auth/me`              | `authController.me`        | connecté |
| GET     | `/api/products?search=&category=` | `productController.getProducts` | public |
| GET     | `/api/products/categories`  | `productController.getCategories` | public |
| GET     | `/api/products/:id`         | `productController.getProduct` | public |
| POST    | `/api/products`             | `productController.createProduct` | admin |
| PUT     | `/api/products/:id`         | `productController.updateProduct` | admin |
| DELETE  | `/api/products/:id`         | `productController.deleteProduct` | admin |
| POST    | `/api/orders`               | `orderController.createOrder` | connecté |
| GET     | `/api/orders/mine`          | `orderController.getMyOrders` | connecté |
| GET     | `/api/orders`               | `orderController.getAllOrders` | admin |
| PUT     | `/api/orders/:id/status`    | `orderController.updateOrderStatus` | admin |

## Mise en ligne

Voir [DEPLOIEMENT.md](DEPLOIEMENT.md) pour déployer le site sur MonsterASP.

## Pistes d'amélioration

- Paiement en ligne (Stripe, Konnect, Flouci…)
- Upload d'images (multer / Cloudinary)
- Pagination, avis clients, gestion des catégories dans l'admin
- Migrations Sequelize au lieu de `sync()` pour la production
