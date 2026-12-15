<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('livres')) {
            return;
        }

        Schema::create('livres', function (Blueprint $table) {
            $table->unsignedBigInteger('id_produit')->primary();
            $table->string('isbn', 20)->unique();
            $table->string('auteur');
            $table->string('editeur')->nullable();
            $table->year('annee_publication')->nullable();

            $table->foreign('id_produit')
                ->references('id_produit')->on('produits')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('livres');
    }
};
