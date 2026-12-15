<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\CommandeResource;
use App\Http\Resources\ProduitResource;
use App\Models\Commande;
use App\Models\Produit;
use App\Models\Utilisateur;

/**
 * Tableau de bord de l'administrateur : quelques chiffres et les dernieres commandes.
 */
class DashboardController extends Controller
{
    public function index()
    {
        return response()->json([
            'statistiques' => [
                'produits' => Produit::count(),
                'produits_actifs' => Produit::where('est_actif', true)->count(),
                'produits_stock_bas' => Produit::sousSeuilAlerte()->count(),
                'clients' => Utilisateur::where('role', 'client')->count(),
                'commandes' => Commande::count(),
                'commandes_en_attente' => Commande::where('statut', 'en_attente')->count(),
                'chiffre_affaires' => (float) Commande::where('statut', '!=', 'annulee')->sum('total'),
            ],
            'dernieres_commandes' => CommandeResource::collection(
                Commande::with(['utilisateur', 'produits'])
                    ->orderByDesc('date_commande')
                    ->orderByDesc('id_commande')
                    ->limit(5)
                    ->get()
            ),
            'produits_stock_bas' => ProduitResource::collection(
                Produit::with('categorie')
                    ->sousSeuilAlerte()
                    ->orderBy('stock')
                    ->limit(5)
                    ->get()
            ),
        ]);
    }
}
