<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Transforme un Produit en JSON pour le front React.
 */
class ProduitResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id_produit,
            'titre' => $this->titre,
            'description' => $this->description,
            'prix' => (float) $this->prix,
            'stock' => (int) $this->stock,
            'seuil_alerte' => (int) $this->seuil_alerte,
            'image_url' => $this->image_url,
            'est_actif' => (bool) $this->est_actif,
            'stock_bas' => $this->stockBas(),
            'date_creation' => optional($this->date_creation)->toIso8601String(),
            'categorie' => $this->whenLoaded('categorie', fn () => [
                'id' => $this->categorie->id_categorie,
                'nom' => $this->categorie->nom,
                'slug' => $this->categorie->slug,
            ]),
            'livre' => $this->whenLoaded('livre', fn () => $this->livre ? [
                'isbn' => $this->livre->isbn,
                'auteur' => $this->livre->auteur,
                'editeur' => $this->livre->editeur,
                'annee_publication' => $this->livre->annee_publication,
            ] : null),
            'papeterie' => $this->whenLoaded('papeterie', fn () => $this->papeterie ? [
                'marque' => $this->papeterie->marque,
            ] : null),
        ];
    }
}
