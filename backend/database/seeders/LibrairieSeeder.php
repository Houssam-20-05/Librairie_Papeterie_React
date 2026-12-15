<?php

namespace Database\Seeders;

use App\Models\Categorie;
use App\Models\Commande;
use App\Models\Livre;
use App\Models\Papeterie;
use App\Models\Produit;
use App\Models\Utilisateur;
use Illuminate\Database\Seeder;

/**
 * Donnees de depart : categories, produits (livres et papeterie),
 * un administrateur, un client et une commande d'exemple.
 *
 * Lancement : php artisan migrate:fresh --seed
 */
class LibrairieSeeder extends Seeder
{
    public function run(): void
    {
        // 1) Categories
        $categories = [
            ['id_categorie' => 1, 'nom' => 'Livres', 'slug' => 'livres', 'description' => 'Tous les livres de la librairie.'],
            // Les trois rayons de livres sont ranges sous "Livres".
            ['id_categorie' => 2, 'nom' => 'Romans', 'slug' => 'romans', 'description' => 'Romans classiques et contemporains.', 'parent_id' => 1],
            ['id_categorie' => 3, 'nom' => 'Jeunesse', 'slug' => 'jeunesse', 'description' => 'Livres pour les enfants et les adolescents.', 'parent_id' => 1],
            ['id_categorie' => 4, 'nom' => 'Scolaire', 'slug' => 'scolaire', 'description' => 'Livres et manuels scolaires.', 'parent_id' => 1],
            ['id_categorie' => 6, 'nom' => 'Papeterie', 'slug' => 'papeterie', 'description' => 'Cahiers, classeurs et accessoires.'],
            // Et "Ecriture" sous "Papeterie".
            ['id_categorie' => 5, 'nom' => 'Ecriture', 'slug' => 'ecriture', 'description' => 'Stylos, feutres et surligneurs.', 'parent_id' => 6],
        ];

        foreach ($categories as $categorie) {
            Categorie::create($categorie);
        }

        // 2) Utilisateurs (admin et client)
        Utilisateur::create([
            'id_utilisateur' => 1,
            'nom' => 'Admin',
            'email' => 'admin@librairie.com',
            'mot_de_passe' => 'admin1234',
            'telephone' => '0600000000',
            'adresse' => 'Marrakech',
            'role' => 'admin',
        ]);

        Utilisateur::create([
            'id_utilisateur' => 2,
            'nom' => 'Ahmed Benali',
            'email' => 'ahmed@example.com',
            'mot_de_passe' => 'client1234',
            'telephone' => '0611111111',
            'adresse' => 'Avenue Mohammed V, Marrakech',
            'role' => 'client',
        ]);

        // 3) Produits : les livres...
        $livres = [
            ['titre' => 'Le Petit Prince', 'description' => 'Conte poetique et philosophique.', 'prix' => 80.00, 'stock' => 20, 'seuil_alerte' => 5, 'categorie_id' => 3, 'isbn' => '9782070612758', 'auteur' => 'Antoine de Saint-Exupery', 'editeur' => 'Gallimard', 'annee_publication' => 1943],
            ['titre' => "L'Etranger", 'description' => "Roman d'Albert Camus.", 'prix' => 65.00, 'stock' => 15, 'seuil_alerte' => 5, 'categorie_id' => 2, 'isbn' => '9782070360024', 'auteur' => 'Albert Camus', 'editeur' => 'Gallimard', 'annee_publication' => 1942],
            ['titre' => 'Les Miserables', 'description' => 'Roman de Victor Hugo.', 'prix' => 120.00, 'stock' => 8, 'seuil_alerte' => 3, 'categorie_id' => 2, 'isbn' => '9782253096337', 'auteur' => 'Victor Hugo', 'editeur' => 'LGF', 'annee_publication' => 2009],
            ['titre' => "Harry Potter a l'ecole des sorciers", 'description' => 'Tome 1 de la saga.', 'prix' => 110.00, 'stock' => 12, 'seuil_alerte' => 5, 'categorie_id' => 3, 'isbn' => '9782070584628', 'auteur' => 'J.K. Rowling', 'editeur' => 'Gallimard', 'annee_publication' => 2016],
            ['titre' => 'Le Comte de Monte-Cristo', 'description' => 'Roman d\'aventure d\'Alexandre Dumas.', 'prix' => 150.00, 'stock' => 6, 'seuil_alerte' => 3, 'categorie_id' => 2, 'isbn' => '9782253004226', 'auteur' => 'Alexandre Dumas', 'editeur' => 'LGF', 'annee_publication' => 1998],
            ['titre' => 'Bescherelle - La conjugaison', 'description' => 'Ouvrage de reference pour les eleves.', 'prix' => 55.00, 'stock' => 25, 'seuil_alerte' => 5, 'categorie_id' => 4, 'isbn' => '9782401074123', 'auteur' => 'Collectif', 'editeur' => 'Hatier', 'annee_publication' => 2019],
        ];

        // ... et les articles de papeterie.
        $papeteries = [
            ['titre' => 'Stylos bille bleus Bic (boite de 10)', 'description' => 'Pointe moyenne.', 'prix' => 25.00, 'stock' => 100, 'seuil_alerte' => 20, 'categorie_id' => 5, 'marque' => 'Bic'],
            ['titre' => 'Cahier 96 pages grands carreaux', 'description' => 'Couverture rigide.', 'prix' => 12.00, 'stock' => 200, 'seuil_alerte' => 30, 'categorie_id' => 6, 'marque' => 'Clairefontaine'],
            ['titre' => 'Surligneurs Stabilo Boss (4 couleurs)', 'description' => 'Pochette de 4.', 'prix' => 38.00, 'stock' => 60, 'seuil_alerte' => 10, 'categorie_id' => 5, 'marque' => 'Stabilo'],
            ['titre' => 'Classeur A4 4 anneaux', 'description' => 'Dos 40 mm.', 'prix' => 30.00, 'stock' => 40, 'seuil_alerte' => 10, 'categorie_id' => 6, 'marque' => 'Leitz'],
            ['titre' => 'Cahier de textes', 'description' => 'Pour noter les devoirs.', 'prix' => 20.00, 'stock' => 75, 'seuil_alerte' => 15, 'categorie_id' => 4, 'marque' => 'Oxford'],
            ['titre' => 'Agenda 2027', 'description' => 'Une page par jour.', 'prix' => 45.00, 'stock' => 50, 'seuil_alerte' => 10, 'categorie_id' => 6, 'marque' => 'Papeterie'],
            ['titre' => 'Stylos feutre pointe fine (12)', 'description' => 'Douze couleurs.', 'prix' => 32.00, 'stock' => 45, 'seuil_alerte' => 10, 'categorie_id' => 5, 'marque' => 'Faber-Castell'],
            ['titre' => 'Trousse 2 compartiments', 'description' => 'Tissu solide.', 'prix' => 40.00, 'stock' => 30, 'seuil_alerte' => 8, 'categorie_id' => 6, 'marque' => 'Maped'],
        ];

        foreach ($livres as $ligne) {
            $produit = Produit::create([
                'titre' => $ligne['titre'],
                'description' => $ligne['description'],
                'prix' => $ligne['prix'],
                'stock' => $ligne['stock'],
                'seuil_alerte' => $ligne['seuil_alerte'],
                'image' => null,
                'est_actif' => true,
                'categorie_id' => $ligne['categorie_id'],
            ]);

            Livre::create([
                'id_produit' => $produit->id_produit,
                'isbn' => $ligne['isbn'],
                'auteur' => $ligne['auteur'],
                'editeur' => $ligne['editeur'],
                'annee_publication' => $ligne['annee_publication'],
            ]);
        }

        foreach ($papeteries as $ligne) {
            $produit = Produit::create([
                'titre' => $ligne['titre'],
                'description' => $ligne['description'],
                'prix' => $ligne['prix'],
                'stock' => $ligne['stock'],
                'seuil_alerte' => $ligne['seuil_alerte'],
                'image' => null,
                'est_actif' => true,
                'categorie_id' => $ligne['categorie_id'],
            ]);

            Papeterie::create([
                'id_produit' => $produit->id_produit,
                'marque' => $ligne['marque'],
            ]);
        }

        // 4) Une commande d'exemple pour le client
        $commande = Commande::create([
            'utilisateur_id' => 2,
            'date_commande' => now(),
            'statut' => 'confirmee',
            'total' => 130.00,
            'nom_destinataire' => 'Ahmed Benali',
            'adresse_livraison' => 'Avenue Mohammed V',
            'ville' => 'Marrakech',
            'telephone' => '0611111111',
            'mode_paiement' => 'especes',
        ]);

        $commande->produits()->attach(1, ['quantite' => 1, 'prix_unitaire' => 80.00]);
        $commande->produits()->attach(7, ['quantite' => 2, 'prix_unitaire' => 25.00]);
    }
}
