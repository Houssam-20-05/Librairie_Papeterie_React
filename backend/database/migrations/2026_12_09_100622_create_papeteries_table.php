<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('papeteries')) {
            return;
        }

        Schema::create('papeteries', function (Blueprint $table) {
            $table->unsignedBigInteger('id_produit')->primary();
            $table->string('marque')->nullable();

            $table->foreign('id_produit')
                ->references('id_produit')->on('produits')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('papeteries');
    }
};
