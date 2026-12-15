<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProduitResource;
use App\Models\Livre;
use App\Models\Papeterie;
use App\Models\Produit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

/**
 * Gestion des produits par l'administrateur : liste, ajout, modification, suppression.
 *
 * Un produit est SOIT un livre (table livres), SOIT un article de papeterie
 * (table papeteries). Le champ "type" du formulaire dit lequel.
 */
class ProduitController extends Controller
{
    public function index(Request $request)
    {
        $produits = Produit::query()
            ->with(['categorie', 'livre', 'papeterie'])
            ->recherche($request->query('recherche'))
            ->when($request->query('categorie_id'), fn ($query, $id) => $query->where('categorie_id', $id))
            ->when($request->query('stock_bas'), fn ($query) => $query->sousSeuilAlerte())
            ->orderByDesc('date_creation')
            ->orderBy('id_produit')
            ->paginate(15)
            ->withQueryString();

        return ProduitResource::collection($produits);
    }

    public function store(Request $request)
    {
        $donnees = $this->valider($request);

        if ($request->hasFile('image')) {
            $donnees['image'] = $request->file('image')->store('produits', 'public');
        }

        $produit = DB::transaction(function () use ($donnees, $request) {
            $produit = Produit::create($donnees);
            $this->enregistrerDetails($produit, $request);

            return $produit;
        });

        return response()->json([
            'message' => 'Produit ajoute.',
            'produit' => new ProduitResource($produit->load(['categorie', 'livre', 'papeterie'])),
        ], 201);
    }

    public function update(Request $request, int $id)
    {
        $produit = Produit::findOrFail($id);
        $donnees = $this->valider($request, $produit->id_produit);

        if ($request->hasFile('image')) {
            if ($produit->image && ! preg_match('#^https?://#i', $produit->image)) {
                Storage::disk('public')->delete($produit->image);
            }
            $donnees['image'] = $request->file('image')->store('produits', 'public');
        }

        DB::transaction(function () use ($produit, $donnees, $request) {
            $produit->update($donnees);
            $this->enregistrerDetails($produit, $request);
        });

        return response()->json([
            'message' => 'Produit modifie.',
            'produit' => new ProduitResource($produit->fresh()->load(['categorie', 'livre', 'papeterie'])),
        ]);
    }

    public function destroy(int $id)
    {
        $produit = Produit::findOrFail($id);

        if ($produit->commandes()->exists()) {
            return response()->json([
                'message' => 'Ce produit figure dans une commande : desactivez-le au lieu de le supprimer.',
            ], 422);
        }

        if ($produit->image && ! preg_match('#^https?://#i', $produit->image)) {
            Storage::disk('public')->delete($produit->image);
        }

        // Les lignes de "livres" et "papeteries" sont supprimees automatiquement (ON DELETE CASCADE).
        $produit->delete();

        return response()->json(['message' => 'Produit supprime.']);
    }

    /**
     * Regles de validation communes a l'ajout et a la modification.
     */
    private function valider(Request $request, ?int $idProduit = null): array
    {
        $regles = [
            'titre' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'prix' => ['required', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'seuil_alerte' => ['nullable', 'integer', 'min:0'],
            'categorie_id' => ['required', 'integer', 'exists:categories,id_categorie'],
            'est_actif' => ['nullable', 'boolean'],
            'image' => ['nullable', 'image', 'max:6144'],
            'type' => ['required', Rule::in(['livre', 'papeterie'])],
            'isbn' => ['nullable', 'string', 'max:20'],
            'auteur' => ['nullable', 'string', 'max:255'],
            'editeur' => ['nullable', 'string', 'max:255'],
            'annee_publication' => ['nullable', 'integer', 'min:1000', 'max:2100'],
            'marque' => ['nullable', 'string', 'max:255'],
        ];

        if ($request->input('type') === 'livre') {
            $regles['isbn'][] = 'required';
            $regles['auteur'][] = 'required';
            if ($idProduit) {
                $regles['isbn'][] = Rule::unique('livres', 'isbn')->ignore($idProduit, 'id_produit');
            } else {
                $regles['isbn'][] = 'unique:livres,isbn';
            }
        }

        $donnees = $request->validate($regles, [
            'titre.required' => 'Le titre est obligatoire.',
            'prix.required' => 'Le prix est obligatoire.',
            'prix.numeric' => 'Le prix doit etre un nombre.',
            'stock.required' => 'Le stock est obligatoire.',
            'categorie_id.required' => 'La categorie est obligatoire.',
            'categorie_id.exists' => "Cette categorie n'existe pas.",
            'type.required' => 'Le type est obligatoire (livre ou papeterie).',
            'type.in' => 'Le type doit etre "livre" ou "papeterie".',
            'isbn.required' => "L'ISBN est obligatoire pour un livre.",
            'isbn.unique' => 'Cet ISBN est deja utilise par un autre livre.',
            'auteur.required' => "L'auteur est obligatoire pour un livre.",
            'image.image' => "Le fichier envoye n'est pas une image.",
            'image.max' => "L'image ne doit pas depasser 6 Mo.",
            'image.uploaded' => "L'image n'a pas pu etre envoyee : elle depasse la limite de taille de PHP. Voir la section 3.6 du README (upload_max_filesize).",
        ]);

        $donnees['seuil_alerte'] = $donnees['seuil_alerte'] ?? 5;
        $donnees['est_actif'] = $request->boolean('est_actif', true);

        return $donnees;
    }

    /**
     * Cree ou met a jour la ligne "livres" ou "papeteries" liee au produit.
     */
    private function enregistrerDetails(Produit $produit, Request $request): void
    {
        if ($request->input('type') === 'livre') {
            Livre::updateOrCreate(
                ['id_produit' => $produit->id_produit],
                [
                    'isbn' => $request->input('isbn'),
                    'auteur' => $request->input('auteur'),
                    'editeur' => $request->input('editeur'),
                    'annee_publication' => $request->input('annee_publication'),
                ]
            );

            // Si le produit etait une papeterie, on enleve l'ancienne ligne.
            Papeterie::where('id_produit', $produit->id_produit)->delete();

            return;
        }

        Papeterie::updateOrCreate(
            ['id_produit' => $produit->id_produit],
            ['marque' => $request->input('marque')]
        );

        Livre::where('id_produit', $produit->id_produit)->delete();
    }
}
