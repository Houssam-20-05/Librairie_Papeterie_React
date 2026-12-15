<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\CategorieResource;
use App\Models\Categorie;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * Gestion des categories par l'administrateur.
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

    public function store(Request $request)
    {
        $donnees = $request->validate([
            'nom' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'unique:categories,slug'],
            'description' => ['nullable', 'string'],
            'parent_id' => ['nullable', 'integer', 'exists:categories,id_categorie'],
        ], [
            'nom.required' => 'Le nom est obligatoire.',
            'slug.unique' => 'Ce slug est deja utilise.',
            'parent_id.exists' => "La categorie parente n'existe pas.",
        ]);

        $donnees['slug'] = $donnees['slug'] ?? Str::slug($donnees['nom']);

        $categorie = Categorie::create($donnees);

        return response()->json([
            'message' => 'Categorie ajoutee.',
            'categorie' => new CategorieResource($categorie->load('enfants')),
        ], 201);
    }

    public function update(Request $request, int $id)
    {
        $categorie = Categorie::findOrFail($id);

        $donnees = $request->validate([
            'nom' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', Rule::unique('categories', 'slug')->ignore($id, 'id_categorie')],
            'description' => ['nullable', 'string'],
            'parent_id' => ['nullable', 'integer', 'exists:categories,id_categorie'],
        ]);

        if (! empty($donnees['parent_id']) && (int) $donnees['parent_id'] === $id) {
            return response()->json(['message' => 'Une categorie ne peut pas etre sa propre parente.'], 422);
        }

        $donnees['slug'] = $donnees['slug'] ?? Str::slug($donnees['nom']);
        $categorie->update($donnees);

        return response()->json([
            'message' => 'Categorie modifiee.',
            'categorie' => new CategorieResource($categorie->fresh()->load('enfants')),
        ]);
    }

    public function destroy(int $id)
    {
        $categorie = Categorie::findOrFail($id);

        if ($categorie->produits()->exists()) {
            return response()->json([
                'message' => 'Cette categorie contient des produits : impossible de la supprimer.',
            ], 422);
        }

        if ($categorie->enfants()->exists()) {
            return response()->json([
                'message' => 'Cette categorie contient des sous-categories : impossible de la supprimer.',
            ], 422);
        }

        $categorie->delete();

        return response()->json(['message' => 'Categorie supprimee.']);
    }
}
