<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('produits')) {
            return;
        }

        Schema::create('produits', function (Blueprint $table) {
            $table->id('id_produit');
            $table->string('titre');
            $table->text('description')->nullable();
            $table->decimal('prix', 10, 2);
            $table->unsignedInteger('stock')->default(0);
            $table->unsignedInteger('seuil_alerte')->default(5);
            $table->string('image')->nullable();
            $table->boolean('est_actif')->default(true);
            $table->timestamp('date_creation')->useCurrent();

            $table->unsignedBigInteger('categorie_id');
            $table->foreign('categorie_id')
                ->references('id_categorie')->on('categories')
                ->cascadeOnUpdate()->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('produits');
    }
};
