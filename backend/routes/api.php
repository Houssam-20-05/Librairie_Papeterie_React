<?php

use App\Http\Controllers\Api\Admin\CategorieController as AdminCategorieController;
use App\Http\Controllers\Api\Admin\CommandeController as AdminCommandeController;
use App\Http\Controllers\Api\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Api\Admin\ProduitController as AdminProduitController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategorieController;
use App\Http\Controllers\Api\CommandeController;
use App\Http\Controllers\Api\ProduitController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Routes de l'API (toutes en JSON, aucune vue Blade)
|--------------------------------------------------------------------------
*/

// 1. Catalogue public
Route::get('/produits', [ProduitController::class, 'index']);
Route::get('/produits/{id}', [ProduitController::class, 'show']);
Route::get('/categories', [CategorieController::class, 'index']);
Route::get('/categories/{id}', [CategorieController::class, 'show']);

// 2. Authentification
Route::post('/inscription', [AuthController::class, 'inscription']);
Route::post('/connexion', [AuthController::class, 'connexion']);

// 3. Routes qui demandent d'etre connecte (token Sanctum)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/moi', [AuthController::class, 'moi']);
    Route::post('/deconnexion', [AuthController::class, 'deconnexion']);

    // Espace client
    Route::get('/mes-commandes', [CommandeController::class, 'mesCommandes']);
    Route::post('/commandes', [CommandeController::class, 'store']);
    Route::get('/commandes/{id}', [CommandeController::class, 'show']);

    // Administration (il faut aussi etre admin)
    Route::middleware('admin')->prefix('admin')->group(function () {
        Route::get('/tableau-de-bord', [AdminDashboardController::class, 'index']);

        Route::get('/produits', [AdminProduitController::class, 'index']);
        Route::post('/produits', [AdminProduitController::class, 'store']);
        // PUT en JSON, ou POST quand le formulaire envoie un fichier image
        Route::match(['put', 'post'], '/produits/{id}', [AdminProduitController::class, 'update']);
        Route::delete('/produits/{id}', [AdminProduitController::class, 'destroy']);

        Route::get('/categories', [AdminCategorieController::class, 'index']);
        Route::post('/categories', [AdminCategorieController::class, 'store']);
        Route::put('/categories/{id}', [AdminCategorieController::class, 'update']);
        Route::delete('/categories/{id}', [AdminCategorieController::class, 'destroy']);

        Route::get('/commandes', [AdminCommandeController::class, 'index']);
        Route::put('/commandes/{id}/statut', [AdminCommandeController::class, 'changerStatut']);
    });
});
