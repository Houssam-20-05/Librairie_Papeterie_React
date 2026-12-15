# Librairie & Papeterie - API Laravel + site React

Nouvelle version du projet **Librairie_Papeterie**, coupee en deux morceaux separes :

- `backend/` : l'API Laravel. Elle ne fabrique aucune page HTML, elle renvoie uniquement du **JSON**.
- `frontend/` : le site en **React** (avec Vite). Il appelle l'API et affiche les pages.

La base de donnees est **la meme que l'ancien projet** : memes tables, memes colonnes,
memes relations. Rien n'a ete renomme, rien n'a ete supprime.

---

## 1. Structure du projet

```
Librairie_Papeterie_React/
├── backend/                 L'API Laravel
│   ├── app/Models/          Les 6 modeles (Produit, Categorie, Livre, Papeterie, Commande, Utilisateur)
│   ├── app/Http/Controllers/Api/        Les controleurs de l'API (public, client, admin)
│   ├── app/Http/Resources/  La mise en forme JSON des donnees
│   ├── database/migrations/ Les migrations (les memes tables que l'ancien projet)
│   ├── database/seeders/    Les donnees de depart (categories, produits, comptes)
│   └── routes/api.php       Toutes les adresses de l'API
├── frontend/                Le site React
│   ├── src/pages/           Les pages (accueil, catalogue, panier, admin...)
│   ├── src/composants/      Les morceaux reutilisables (entete, carte produit, pagination...)
│   ├── src/contexts/        Le panier et la connexion (partages par toutes les pages)
│   ├── src/styles/          La feuille de style du site
│   └── src/api.js           La petite fonction qui parle a l'API
└── README.md                Ce fichier
```

---

## 2. Ce qu'il faut installer sur le PC (Windows)

| Logiciel | Version conseillee | A quoi ca sert |
| --- | --- | --- |
| XAMPP | 8.2 ou plus | MySQL (la base de donnees) |
| PHP | 8.3 ou plus | Faire tourner Laravel |
| Composer | 2.x | Installer les bibliotheques PHP |
| Node.js | 20 ou plus | Faire tourner React |

Verification rapide dans le terminal :

```
php -v
composer -V
node -v
npm -v
```

---

## 3. Lancer le backend (API Laravel)

Ouvrir un terminal dans le dossier `backend`.

### 3.1 Installer les bibliotheques

```
composer install
```

### 3.2 Creer le fichier `.env`

Copier `.env.example` et le renommer en `.env`, puis verifier ces lignes :

```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=librairie_papeterie
DB_USERNAME=root
DB_PASSWORD=
```

(Sous XAMPP, l'utilisateur est `root` et il n'y a pas de mot de passe.)

### 3.3 Generer la cle de l'application

```
php artisan key:generate
```

### 3.4 Creer les tables

Deux cas :

- **La base `librairie_papeterie` existe deja** (celle de l'ancien projet) :
  ```
  php artisan migrate
  ```
  Les migrations sont protegees : si une table existe deja, elle n'est pas touchee.
  Les donnees reelles sont conservees.

- **La base est vide** (premiere installation) :
  ```
  php artisan migrate --seed
  ```
  Cela cree les tables **et** ajoute les donnees de depart (categories, produits, comptes de test).

### 3.5 Autoriser l'acces aux images

```
php artisan storage:link
```

### 3.6 Regler la taille des images envoyees (php.ini)

L'administration accepte les images jusqu'a **6 Mo** (JPG ou PNG). Attention :
par defaut PHP est souvent plus strict que l'application, et le fichier est
refuse **avant** d'arriver a Laravel. Deux cas, deux symptomes :

- l'image depasse `upload_max_filesize` : message "L'image n'a pas pu etre
  envoyee : elle depasse la limite de taille de PHP" ;
- l'image depasse `post_max_size` : la requete entiere est jetee, l'application
  ne voit aucun fichier, et le produit s'enregistre **sans image et sans
  message**. C'est le cas le plus deroutant.

Ouvrir `C:\xampp\php\php.ini`, chercher ces deux lignes et les mettre a :

```
upload_max_filesize = 8M
post_max_size = 12M
```

Puis fermer et relancer `php artisan serve` (ou redemarrer Apache dans XAMPP).

Pour verifier que le reglage est bien pris en compte, dans le dossier `backend` :

```
php -r "echo ini_get('upload_max_filesize'), ' / ', ini_get('post_max_size'), PHP_EOL;"
```

Il faut `upload_max_filesize` superieur a la taille de l'image (8M couvre 6 Mo)
et `post_max_size` plus grand que `upload_max_filesize` (12M).

### 3.7 Demarrer l'API

```
php artisan serve
```

L'API repond sur **http://127.0.0.1:8000**.
Test rapide dans le navigateur : http://127.0.0.1:8000/api/produits

---

## 4. Lancer le frontend (React)

Ouvrir **un deuxieme** terminal dans le dossier `frontend`.

### 4.1 Installer les bibliotheques

```
npm install
```

### 4.2 Verifier le fichier `.env`

```
VITE_API_URL=http://127.0.0.1:8000/api
```

### 4.3 Demarrer le site

```
npm run dev
```

Le site s'ouvre sur **http://localhost:5173**.

Important : le backend doit tourner en meme temps que le frontend.
Si le site affiche "Une erreur est survenue", c'est souvent que l'API est arretee.

---

## 5. Comptes de test

| Role | Email | Mot de passe |
| --- | --- | --- |
| Administrateur | `admin@librairie.com` | `admin1234` |
| Client | `ahmed@example.com` | `client1234` |

Ces comptes sont crees par `php artisan migrate --seed`.
Sur une base qui existe deja, ce sont vos vrais comptes qui servent.

---

## 6. Les adresses de l'API

### Public (sans connexion)

| Methode | Adresse | Ce que ca fait |
| --- | --- | --- |
| GET | `/api/produits` | Liste des produits (12 par page) |
| GET | `/api/produits/{id}` | Detail d'un produit |
| GET | `/api/categories` | Liste des categories |
| GET | `/api/categories/{id}` | Une categorie et ses produits |

Filtres de `/api/produits` : `recherche`, `categorie` (le slug), `prix_max`, `en_stock`,
`tri` (`prix_asc`, `prix_desc`, `titre`) et `page`.

### Authentification

| Methode | Adresse | Ce que ca fait |
| --- | --- | --- |
| POST | `/api/inscription` | Creer un compte client |
| POST | `/api/connexion` | Se connecter, renvoie un token |
| GET | `/api/moi` | Le compte connecte |
| POST | `/api/deconnexion` | Fermer la session |

### Client connecte

| Methode | Adresse | Ce que ca fait |
| --- | --- | --- |
| GET | `/api/mes-commandes` | Mes commandes |
| POST | `/api/commandes` | Valider une commande |
| GET | `/api/commandes/{id}` | Detail d'une de mes commandes |

### Administration (compte `admin` seulement)

| Methode | Adresse | Ce que ca fait |
| --- | --- | --- |
| GET | `/api/admin/tableau-de-bord` | Chiffres et dernieres commandes |
| GET | `/api/admin/produits` | Tous les produits |
| POST | `/api/admin/produits` | Ajouter un produit (avec image) |
| PUT ou POST | `/api/admin/produits/{id}` | Modifier un produit |
| DELETE | `/api/admin/produits/{id}` | Supprimer un produit |
| GET/POST | `/api/admin/categories` | Voir / ajouter une categorie |
| PUT/DELETE | `/api/admin/categories/{id}` | Modifier / supprimer une categorie |
| GET | `/api/admin/commandes` | Toutes les commandes |
| PUT | `/api/admin/commandes/{id}/statut` | Changer le statut d'une commande |

---

## 7. Comment ca marche (les 3 idees a retenir)

1. **Le token.** A la connexion, l'API renvoie un `token` (une longue chaine).
   React le garde dans le navigateur et l'envoie dans l'en-tete
   `Authorization: Bearer <token>` a chaque requete. L'API sait ainsi qui parle.
   Les tokens sont stockes dans la table technique `personal_access_tokens`.

2. **Le panier.** Il n'y a **aucune table panier**. Le panier vit dans le navigateur
   (localStorage). Quand le client valide sa commande, React envoie la liste des
   articles a `POST /api/commandes`, et c'est le serveur qui recalcule le total,
   verifie le stock, enregistre la commande et diminue le stock.

3. **CORS.** Le navigateur refuse par defaut qu'un site (`localhost:5173`) appelle
   une autre adresse (`127.0.0.1:8000`). Le fichier `backend/config/cors.php`
   autorise explicitement le site React. C'est pour cela que `FRONTEND_URL`
   figure dans le `.env` du backend.

---

## 8. Problemes frequents

| Message | Cause | Solution |
| --- | --- | --- |
| `SQLSTATE[HY000] [1049] Unknown database` | La base n'existe pas | Creer `librairie_papeterie` dans phpMyAdmin |
| `Access denied for user 'root'` | Mauvais mot de passe MySQL | Verifier `DB_PASSWORD` dans `.env` |
| `Vite` ne trouve pas l'API / erreur CORS | Backend arrete ou mauvaise adresse | Demarrer `php artisan serve` et verifier `VITE_API_URL` |
| Les images ne s'affichent pas | Lien `storage` absent | `php artisan storage:link` |
| "L'image n'a pas pu etre envoyee : elle depasse la limite de taille de PHP" | L'image depasse `upload_max_filesize` | Voir 3.6 : mettre `upload_max_filesize = 8M` dans `php.ini` |
| Le produit s'enregistre sans image et sans message | L'image depasse `post_max_size`, PHP jette toute la requete | Voir 3.6 : mettre `post_max_size = 12M` dans `php.ini` |
| `L'image ne doit pas depasser 6 Mo.` | Image plus lourde que la limite de l'application | Compresser l'image, ou augmenter `max:6144` dans `ProduitController` |
| `Class "App\Models\User" not found` | Ancien cache | `php artisan optimize:clear` |

---

## 9. Ce qui n'a pas change

Les tables et leurs relations sont identiques a l'ancien projet :

- `utilisateurs` (id_utilisateur, nom, email, mot_de_passe, telephone, adresse, role, date_creation)
- `categories` (id_categorie, nom, slug, description, parent_id)
- `produits` (id_produit, titre, description, prix, stock, seuil_alerte, image, est_actif, date_creation, categorie_id)
- `livres` (id_produit, isbn, auteur, editeur, annee_publication)
- `papeteries` (id_produit, marque)
- `commandes` (id_commande, date_commande, statut, total, nom_destinataire, adresse_livraison, ville, telephone, mode_paiement, utilisateur_id)
- `commande_produit` (commande_id, produit_id, quantite, prix_unitaire)

Une seule table technique a ete ajoutee, pour la connexion par token :
`personal_access_tokens`.
