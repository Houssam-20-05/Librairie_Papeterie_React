<?php

namespace Tests\Feature;

use App\Models\Produit;
use App\Models\Utilisateur;
use Database\Seeders\LibrairieSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Quelques tests automatiques de l'API.
 * Lancement : php artisan test
 */
class ApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(LibrairieSeeder::class);
    }

    public function test_la_liste_des_produits_repond(): void
    {
        $this->getJson('/api/produits')
            ->assertOk()
            ->assertJsonStructure([
                'data' => [['id', 'titre', 'prix', 'stock', 'categorie']],
                'meta',
            ]);
    }

    public function test_on_peut_filtrer_par_categorie(): void
    {
        $reponse = $this->getJson('/api/produits?categorie=romans')->assertOk();

        foreach ($reponse->json('data') as $produit) {
            $this->assertSame('romans', $produit['categorie']['slug']);
        }
    }

    public function test_une_categorie_compte_les_produits_de_ses_sous_categories(): void
    {
        $categories = collect($this->getJson('/api/categories')->assertOk()->json('data'));

        $livres = $categories->firstWhere('slug', 'livres');
        $romans = $categories->firstWhere('slug', 'romans');

        // Romans contient 3 livres, et "Livres" doit compter romans + jeunesse + scolaire.
        $this->assertSame(3, $romans['produits_count']);
        $this->assertSame(7, $livres['produits_count']);
    }

    public function test_filtrer_sur_une_categorie_parente_renvoie_aussi_ses_sous_categories(): void
    {
        $reponse = $this->getJson('/api/produits?categorie=livres')->assertOk();

        $this->assertSame(7, $reponse->json('meta.total'));
    }

    public function test_une_commande_diminue_le_stock(): void
    {
        $client = Utilisateur::where('email', 'ahmed@example.com')->firstOrFail();
        $token = $client->createToken('test')->plainTextToken;
        $stockAvant = Produit::findOrFail(1)->stock;

        $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/commandes', [
                'nom_destinataire' => 'Ahmed Benali',
                'adresse_livraison' => 'Rue 12',
                'ville' => 'Marrakech',
                'telephone' => '0611111111',
                'mode_paiement' => 'especes',
                'articles' => [['produit_id' => 1, 'quantite' => 2]],
            ])
            ->assertCreated();

        $this->assertSame($stockAvant - 2, Produit::findOrFail(1)->stock);
    }

    public function test_un_client_ne_peut_pas_utiliser_l_administration(): void
    {
        $client = Utilisateur::where('email', 'ahmed@example.com')->firstOrFail();
        $token = $client->createToken('test')->plainTextToken;

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/admin/produits')
            ->assertForbidden();
    }

    public function test_un_administrateur_ne_peut_pas_passer_commande(): void
    {
        $admin = Utilisateur::where('email', 'admin@librairie.com')->firstOrFail();
        $token = $admin->createToken('test')->plainTextToken;
        $stockAvant = Produit::findOrFail(1)->stock;

        $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/commandes', [
                'nom_destinataire' => 'Administrateur',
                'adresse_livraison' => 'Rue 12',
                'ville' => 'Marrakech',
                'telephone' => '0611111111',
                'mode_paiement' => 'especes',
                'articles' => [['produit_id' => 1, 'quantite' => 1]],
            ])
            ->assertForbidden()
            ->assertJsonPath(
                'message',
                'Un compte administrateur ne peut pas passer commande. Pour acheter, connectez-vous avec un compte client.',
            );

        // Rien ne doit avoir bouge : ni commande, ni stock.
        $this->assertSame($stockAvant, Produit::findOrFail(1)->stock);
    }

    public function test_les_routes_privees_demandent_un_token(): void
    {
        $this->getJson('/api/mes-commandes')->assertUnauthorized();
    }
}
