<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('commande_produit')) {
            return;
        }

        Schema::create('commande_produit', function (Blueprint $table) {
            $table->unsignedBigInteger('commande_id');
            $table->unsignedBigInteger('produit_id');
            $table->unsignedInteger('quantite');
            $table->decimal('prix_unitaire', 10, 2);

            $table->primary(['commande_id', 'produit_id']);

            $table->foreign('commande_id')
                ->references('id_commande')->on('commandes')
                ->cascadeOnDelete();
            $table->foreign('produit_id')
                ->references('id_produit')->on('produits')
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('commande_produit');
    }
};
