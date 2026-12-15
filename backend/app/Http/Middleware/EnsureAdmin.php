<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Verifie que l'utilisateur connecte est un administrateur.
 * Utilise par les routes /api/admin/...
 */
class EnsureAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $utilisateur = $request->user();

        if (! $utilisateur || ! $utilisateur->estAdmin()) {
            return response()->json([
                'message' => "Acces reserve a l'administrateur.",
            ], 403);
        }

        return $next($request);
    }
}
