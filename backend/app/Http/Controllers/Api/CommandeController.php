<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CommandeResource;
use App\Models\Commande;
use App\Models\Produit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Commandes du client connecte.
 *
 * Le panier n'est pas stocke en base : il vit dans le navigateur (React) et il
 * est envoye d'un seul coup ici quand le client valide sa commande.
 */
class CommandeController extends Controller
{
    public function mesCommandes(Request $request)
    {
        $commandes = Commande::query()
            ->where('utilisateur_id', $request->user()->id_utilisateur)
            ->with('produits')
            ->orderByDesc('date_commande')
            ->orderByDesc('id_commande')
            ->get();

        return CommandeResource::collection($commandes);
    }

    public function show(Request $request, int $id)
    {
        $commande = Commande::with(['produits', 'utilisateur'])->findOrFail($id);
        $utilisateur = $request->user();

        if ($commande->utilisateur_id !== $utilisateur->id_utilisateur && ! $utilisateur->estAdmin()) {
            return response()->json(['message' => 'Commande introuvable.'], 404);
        }

        return new CommandeResource($commande);
    }

    public function store(Request $request)
    {
        // Un compte administrateur ne commande pas. La regle est ici, cote
        // serveur : elle tient donc meme si on appelle l'API directement.
        if ($request->user()->estAdmin()) {
            return response()->json([
                'message' => "Un compte administrateur ne peut pas passer commande. Pour acheter, connectez-vous avec un compte client.",
            ], 403);
        }

        $donnees = $request->validate([
            'nom_destinataire' => ['required', 'string', 'max:255'],
            'adresse_livraison' => ['required', 'string', 'max:255'],
            'ville' => ['required', 'string', 'max:255'],
            'telephone' => ['required', 'string', 'max:20'],
            'mode_paiement' => ['required', 'in:especes,virement'],
            'articles' => ['required', 'array', 'min:1'],
            'articles.*.produit_id' => ['required', 'integer', 'exists:produits,id_produit'],
            'articles.*.quantite' => ['required', 'integer', 'min:1'],
        ], [
            'nom_destinataire.required' => 'Le nom du destinataire est obligatoire.',
            'adresse_livraison.required' => "L'adresse de livraison est obligatoire.",
            'ville.required' => 'La ville est obligatoire.',
            'telephone.required' => 'Le telephone est obligatoire.',
            'mode_paiement.in' => 'Le mode de paiement doit etre "especes" ou "virement".',
            'articles.required' => 'Le panier est vide.',
            'articles.min' => 'Le panier est vide.',
        ]);

        $utilisateur = $request->user();

        $commande = DB::transaction(function () use ($donnees, $utilisateur) {
            $total = 0;
            $lignes = [];

            foreach ($donnees['articles'] as $article) {
                $produit = Produit::lockForUpdate()->find($article['produit_id']);

                if (! $produit || ! $produit->est_actif) {
                    abort(422, "Un produit du panier n'est plus disponible.");
                }

                if ($produit->stock < $article['quantite']) {
                    abort(422, "Stock insuffisant pour « {$produit->titre} ».");
                }

                $total += $produit->prix * $article['quantite'];
                $lignes[] = ['produit' => $produit, 'quantite' => $article['quantite']];
            }

            $commande = Commande::create([
                'utilisateur_id' => $utilisateur->id_utilisateur,
                'date_commande' => now(),
                'statut' => 'en_attente',
                'total' => $total,
                'nom_destinataire' => $donnees['nom_destinataire'],
                'adresse_livraison' => $donnees['adresse_livraison'],
                'ville' => $donnees['ville'],
                'telephone' => $donnees['telephone'],
                'mode_paiement' => $donnees['mode_paiement'],
            ]);

            foreach ($lignes as $ligne) {
                $commande->produits()->attach($ligne['produit']->id_produit, [
                    'quantite' => $ligne['quantite'],
                    'prix_unitaire' => $ligne['produit']->prix,
                ]);

                $ligne['produit']->decrement('stock', $ligne['quantite']);
            }

            return $commande;
        });

        $commande->load(['produits', 'utilisateur']);

        return response()->json([
            'message' => 'Commande enregistree.',
            'commande' => new CommandeResource($commande),
        ], 201);
    }
}
