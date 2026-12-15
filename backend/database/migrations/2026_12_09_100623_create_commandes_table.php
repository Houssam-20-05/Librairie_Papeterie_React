<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('commandes')) {
            return;
        }

        Schema::create('commandes', function (Blueprint $table) {
            $table->id('id_commande');
            $table->timestamp('date_commande')->useCurrent();
            $table->enum('statut', ['en_attente', 'confirmee', 'expediee', 'livree', 'annulee'])
                ->default('en_attente');
            $table->decimal('total', 10, 2)->default(0);
            $table->string('nom_destinataire');
            $table->string('adresse_livraison');
            $table->string('ville');
            $table->string('telephone', 20);
            $table->string('mode_paiement');

            $table->unsignedBigInteger('utilisateur_id');
            $table->foreign('utilisateur_id')
                ->references('id_utilisateur')->on('utilisateurs')
                ->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('commandes');
    }
};
