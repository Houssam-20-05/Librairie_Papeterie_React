<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategorieResource;
use App\Models\Categorie;

/**
 * Liste des categories et detail d'une categorie avec ses produits.
 */
class CategorieController extends Controller
{
    public function index()
    {
        $categories = Categorie::query()
            ->with('enfants')
            ->orderBy('nom')
            ->get();

        return CategorieResource::collection($categories);
    }

    public function show(int $id)
    {
        $categorie = Categorie::query()
            ->with([
                'produits' => fn ($query) => $query->where('est_actif', true)->with(['livre', 'papeterie']),
                'enfants',
            ])
            ->findOrFail($id);

        return new CategorieResource($categorie);
    }
}
