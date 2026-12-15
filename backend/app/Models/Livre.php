<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Livre extends Model
{
    protected $table = 'livres';

    protected $primaryKey = 'id_produit';

    public $incrementing = false;

    public $timestamps = false;

    protected $fillable = ['id_produit', 'isbn', 'auteur', 'editeur', 'annee_publication'];

    public function produit()
    {
        return $this->belongsTo(Produit::class, 'id_produit', 'id_produit');
    }
}
