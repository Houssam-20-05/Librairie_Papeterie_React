<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Produit extends Model
{
    protected $table = 'produits';

    protected $primaryKey = 'id_produit';

    public $timestamps = false;

    protected $fillable = [
        'titre', 'description', 'prix', 'stock', 'seuil_alerte',
        'image', 'est_actif', 'categorie_id',
    ];

    protected $casts = [
        'prix' => 'decimal:2',
        'est_actif' => 'boolean',
        'date_creation' => 'datetime',
    ];

    public function categorie()
    {
        return $this->belongsTo(Categorie::class, 'categorie_id', 'id_categorie');
    }

    // Heritage : un produit est SOIT un livre, SOIT un article de papeterie.
    public function livre()
    {
        return $this->hasOne(Livre::class, 'id_produit', 'id_produit');
    }

    public function papeterie()
    {
        return $this->hasOne(Papeterie::class, 'id_produit', 'id_produit');
    }

    public function commandes()
    {
        return $this->belongsToMany(
            Commande::class, 'commande_produit', 'produit_id', 'commande_id'
        )->withPivot('quantite', 'prix_unitaire');
    }

    public function stockBas(): bool
    {
        return $this->stock <= $this->seuil_alerte;
    }

    /**
     * Adresse complete de l'image du produit.
     * L'image est stockee dans storage/app/public/produits et servie par /storage/...
     */
    public function getImageUrlAttribute(): ?string
    {
        $image = $this->attributes['image'] ?? null;

        if (! $image) {
            return null;
        }

        if (preg_match('#^https?://#i', $image)) {
            return $image;
        }

        return url('storage/'.ltrim($image, '/'));
    }

    public function scopeActif($query)
    {
        return $query->where('est_actif', true);
    }

    public function scopeSousSeuilAlerte($query)
    {
        return $query->whereColumn('stock', '<=', 'seuil_alerte');
    }

    public function scopeRecherche($query, ?string $terme)
    {
        $terme = trim((string) $terme);

        if ($terme === '') {
            return $query;
        }

        return $query->where(function ($q) use ($terme) {
            $q->where('titre', 'like', "%{$terme}%")
                ->orWhere('description', 'like', "%{$terme}%");
        });
    }
}
