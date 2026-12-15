<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Routes web
|--------------------------------------------------------------------------
| Ce projet est une API : il n'affiche aucune page HTML.
| Le site (React) tourne separement et appelle /api/...
*/

Route::get('/', function () {
    return response()->json([
        'application' => 'Librairie Papeterie - API',
        'message' => 'API Laravel. Le site React appelle les routes /api/...',
        'exemple' => url('/api/produits'),
    ]);
});
