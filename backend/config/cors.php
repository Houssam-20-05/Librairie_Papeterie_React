<?php

/*
 * Autorise le site React (http://localhost:5173) a appeler l'API.
 * Sans ce fichier, le navigateur bloque les requetes du front.
 */
return [
    'paths' => ['api/*', 'storage/*'],
    'allowed_methods' => ['*'],
    // Le site React tourne sur localhost:5173 (ou 127.0.0.1:5173).
    'allowed_origins' => [
        env('FRONTEND_URL', 'http://localhost:5173'),
        'http://localhost:5173',
        'http://127.0.0.1:5173',
    ],
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => false,
];
