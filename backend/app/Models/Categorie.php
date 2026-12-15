<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Categorie extends Model
{
    protected $table = 'categories';

    protected $primaryKey = 'id_categorie';

    public $timestamps = false;

    protected $fillable = ['nom', 'slug', 'description', 'parent_id'];

    public function parent()
    {
        return $this->belongsTo(Categorie::class, 'parent_id', 'id_categorie');
    }

    public function enfants()
    {
        return $this->hasMany(Categorie::class, 'parent_id', 'id_categorie');
    }

    public function produits()
    {
        return $this->hasMany(Produit::class, 'categorie_id', 'id_categorie');
    }

    /**
     * Nombre total de produits : ceux ranges directement dans la categorie
     * PLUS ceux de ses sous-categories (et de leurs sous-categories).
     * Exemple : "Livres" compte aussi les romans et la jeunesse.
     */
    public function nombreProduitsTotal(): int
    {
        $total = $this->produits()->count();

        foreach ($this->enfants as $enfant) {
            $total += $enfant->nombreProduitsTotal();
        }

        return $total;
    }

    /**
     * La liste des identifiants de la categorie et de toutes ses sous-categories.
     * Sert a afficher les produits d'un rayon complet (ex : "Livres").
     */
    public function idsAvecSousCategories(): array
    {
        $ids = [$this->id_categorie];

        foreach ($this->enfants as $enfant) {
            $ids = array_merge($ids, $enfant->idsAvecSousCategories());
        }

        return $ids;
    }
}
