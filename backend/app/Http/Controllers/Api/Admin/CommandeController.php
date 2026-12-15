<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\CommandeResource;
use App\Models\Commande;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Suivi des commandes par l'administrateur : liste, filtre par statut, changement de statut.
 */
class CommandeController extends Controller
{
    public function index(Request $request)
    {
        $commandes = Commande::query()
            ->with(['utilisateur', 'produits'])
            ->when($request->query('statut'), fn ($query, $statut) => $query->where('statut', $statut))
            ->when($request->query('recherche'), function ($query, $terme) {
                $query->where(function ($q) use ($terme) {
                    $q->where('nom_destinataire', 'like', "%{$terme}%")
                        ->orWhere('ville', 'like', "%{$terme}%");
                });
            })
            ->orderByDesc('date_commande')
            ->orderByDesc('id_commande')
            ->paginate(15)
            ->withQueryString();

        return CommandeResource::collection($commandes);
    }

    public function changerStatut(Request $request, int $id)
    {
        $donnees = $request->validate([
            'statut' => ['required', Rule::in(Commande::STATUTS)],
        ], [
            'statut.required' => 'Le statut est obligatoire.',
            'statut.in' => 'Ce statut est inconnu.',
        ]);

        $commande = Commande::with('produits')->findOrFail($id);
        $ancienStatut = $commande->statut;

        $commande->update(['statut' => $donnees['statut']]);

        // Si on annule une commande, on remet les produits en stock.
        if ($donnees['statut'] === 'annulee' && $ancienStatut !== 'annulee') {
            foreach ($commande->produits as $produit) {
                $produit->increment('stock', $produit->pivot->quantite);
            }
        }

        return response()->json([
            'message' => 'Statut mis a jour.',
            'commande' => new CommandeResource($commande->fresh()->load(['utilisateur', 'produits'])),
        ]);
    }
}
