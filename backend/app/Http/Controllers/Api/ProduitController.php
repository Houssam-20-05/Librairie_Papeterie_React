<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProduitResource;
use App\Models\Categorie;
use App\Models\Produit;
use Illuminate\Http\Request;

/**
 * Catalogue public : liste des produits et fiche produit.
 * Ces routes ne demandent pas d'authentification.
 */
class ProduitController extends Controller
{
    public function index(Request $request)
    {
        $produits = Produit::query()
            ->actif()
            ->with(['categorie', 'livre', 'papeterie'])
            ->recherche($request->query('recherche'))
            ->when($request->query('categorie'), function ($query, $slug) {
                // On cherche la categorie demandee, puis on garde aussi ses sous-categories.
                $categorie = Categorie::where('slug', $slug)->first();

                if (! $categorie) {
                    $query->whereRaw('1 = 0');

                    return;
                }

                $query->whereIn('categorie_id', $categorie->idsAvecSousCategories());
            })
            ->when($request->query('prix_max'), function ($query, $prixMax) {
                $query->where('prix', '<=', (float) $prixMax);
            })
            ->when($request->query('en_stock'), function ($query) {
                $query->where('stock', '>', 0);
            });

        switch ($request->query('tri')) {
            case 'prix_asc':
                $produits->orderBy('prix');
                break;
            case 'prix_desc':
                $produits->orderByDesc('prix');
                break;
            case 'titre':
                $produits->orderBy('titre');
                break;
            default:
                $produits->orderByDesc('date_creation')->orderBy('id_produit');
        }

        return ProduitResource::collection(
            $produits->paginate(12)->withQueryString()
        );
    }

    public function show(int $id)
    {
        $produit = Produit::with(['categorie', 'livre', 'papeterie'])->findOrFail($id);

        return new ProduitResource($produit);
    }
}
