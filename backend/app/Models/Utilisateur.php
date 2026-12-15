<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class Utilisateur extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $table = 'utilisateurs';

    protected $primaryKey = 'id_utilisateur';

    public $timestamps = false;

    protected $fillable = [
        'nom', 'email', 'mot_de_passe', 'telephone', 'adresse', 'role',
    ];

    protected $hidden = ['mot_de_passe', 'remember_token'];

    protected function casts(): array
    {
        return [
            'mot_de_passe' => 'hashed',
            'date_creation' => 'datetime',
        ];
    }

    // Laravel doit savoir que le mot de passe est dans la colonne "mot_de_passe".
    public function getAuthPassword()
    {
        return $this->mot_de_passe;
    }

    public function estAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function commandes()
    {
        return $this->hasMany(Commande::class, 'utilisateur_id', 'id_utilisateur');
    }
}
