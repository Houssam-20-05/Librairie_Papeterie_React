<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CategorieResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id_categorie,
            'nom' => $this->nom,
            'slug' => $this->slug,
            'description' => $this->description,
            'parent_id' => $this->parent_id,
            // Nombre de produits de la categorie et de ses sous-categories.
            'produits_count' => $this->nombreProduitsTotal(),
            'produits' => ProduitResource::collection($this->whenLoaded('produits')),
            'enfants' => CategorieResource::collection($this->whenLoaded('enfants')),
        ];
    }
}
