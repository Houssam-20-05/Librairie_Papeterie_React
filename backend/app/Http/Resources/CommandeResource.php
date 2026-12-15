<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CommandeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id_commande,
            'date_commande' => optional($this->date_commande)->toIso8601String(),
            'statut' => $this->statut,
            'statut_libelle' => $this->libelleStatut(),
            'total' => (float) $this->total,
            'nom_destinataire' => $this->nom_destinataire,
            'adresse_livraison' => $this->adresse_livraison,
            'ville' => $this->ville,
            'telephone' => $this->telephone,
            'mode_paiement' => $this->mode_paiement,
            'client' => $this->whenLoaded('utilisateur', fn () => [
                'id' => $this->utilisateur->id_utilisateur,
                'nom' => $this->utilisateur->nom,
                'email' => $this->utilisateur->email,
            ]),
            'articles' => $this->whenLoaded('produits', fn () => $this->produits->map(fn ($produit) => [
                'produit_id' => $produit->id_produit,
                'titre' => $produit->titre,
                'quantite' => (int) $produit->pivot->quantite,
                'prix_unitaire' => (float) $produit->pivot->prix_unitaire,
                'sous_total' => round($produit->pivot->quantite * $produit->pivot->prix_unitaire, 2),
            ])),
        ];
    }
}
