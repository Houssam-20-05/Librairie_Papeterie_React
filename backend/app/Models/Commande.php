<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Commande extends Model
{
    /** Les statuts autorises par la colonne ENUM de la table commandes. */
    public const STATUTS = ['en_attente', 'confirmee', 'expediee', 'livree', 'annulee'];

    public const LIBELLES_STATUTS = [
        'en_attente' => 'En attente',
        'confirmee' => 'Confirmee',
        'expediee' => 'Expediee',
        'livree' => 'Livree',
        'annulee' => 'Annulee',
    ];

    protected $table = 'commandes';

    protected $primaryKey = 'id_commande';

    public $timestamps = false;

    protected $fillable = [
        'utilisateur_id', 'date_commande', 'statut', 'total',
        'nom_destinataire', 'adresse_livraison', 'ville',
        'telephone', 'mode_paiement',
    ];

    protected $casts = [
        'date_commande' => 'datetime',
        'total' => 'decimal:2',
    ];

    public function utilisateur()
    {
        return $this->belongsTo(Utilisateur::class, 'utilisateur_id', 'id_utilisateur');
    }

    public function produits()
    {
        return $this->belongsToMany(
            Produit::class, 'commande_produit', 'commande_id', 'produit_id'
        )->withPivot('quantite', 'prix_unitaire');
    }

    public function libelleStatut(): string
    {
        return self::LIBELLES_STATUTS[$this->statut] ?? $this->statut;
    }
}
