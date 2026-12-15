<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Papeterie extends Model
{
    protected $table = 'papeteries';

    protected $primaryKey = 'id_produit';

    public $incrementing = false;

    public $timestamps = false;

    protected $fillable = ['id_produit', 'marque'];

    public function produit()
    {
        return $this->belongsTo(Produit::class, 'id_produit', 'id_produit');
    }
}
