# MaBoutique : e-commerce (MySQL · Express · React · Node)

Une stack « MERN » où MongoDB est remplacé par une base **SQL (MySQL)** via l'ORM **Sequelize**.

```
server/   API REST Express + Sequelize (MySQL)
client/   Frontend React (Vite + React Router + Axios)
```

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

### 2. Serveur

```powershell
cd server
npm install
copy .env.example .env   # puis renseignez DB_USER / DB_PASSWORD / JWT_SECRET
npm run seed             # crée les tables + données de démo (efface les données existantes !)
npm run dev              # http://localhost:5000
```

> Pas de MySQL sous la main ? Mettez `DB_DIALECT=sqlite` dans `.env` : un fichier `database.sqlite` sera utilisé.

### 3. Client

```powershell
cd client
npm install
npm run dev              # http://localhost:5173
```

Compte admin de démo : **admin@shop.com / admin123**

## API

| Méthode | Route                       | Accès   |
|---------|-----------------------------|---------|
| POST    | `/api/auth/register`        | public  |
| POST    | `/api/auth/login`           | public  |
| GET     | `/api/auth/me`              | connecté |
| GET     | `/api/products?search=&category=` | public |
| GET     | `/api/products/categories`  | public  |
| GET     | `/api/products/:id`         | public  |
| POST/PUT/DELETE | `/api/products[/:id]` | admin |
| POST    | `/api/orders`               | connecté |
| GET     | `/api/orders/mine`          | connecté |
| GET     | `/api/orders`               | admin   |
| PUT     | `/api/orders/:id/status`    | admin   |

## Pistes d'amélioration

- Paiement en ligne (Stripe, Konnect, Flouci…)
- Upload d'images (multer / Cloudinary)
- Pagination, avis clients, gestion des catégories dans l'admin
- Migrations Sequelize au lieu de `sync()` pour la production
