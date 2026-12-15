<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Table "utilisateurs" : les comptes de la boutique (administrateur et clients).
 *
 * C'est la meme table que dans le projet Laravel + Blade. On garde les memes
 * colonnes, les memes noms et la meme cle primaire "id_utilisateur".
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('utilisateurs')) {
            return;
        }

        Schema::create('utilisateurs', function (Blueprint $table) {
            $table->id('id_utilisateur');
            $table->string('nom');
            $table->string('email')->unique();
            $table->string('mot_de_passe');
            $table->string('telephone', 20)->nullable();
            $table->string('adresse')->nullable();
            $table->enum('role', ['admin', 'client'])->default('client');
            $table->rememberToken();
            $table->timestamp('date_creation')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('utilisateurs');
    }
};
