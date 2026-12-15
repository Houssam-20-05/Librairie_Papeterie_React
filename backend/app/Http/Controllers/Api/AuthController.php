<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UtilisateurResource;
use App\Models\Utilisateur;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

/**
 * Inscription, connexion et deconnexion.
 *
 * La connexion renvoie un "token" (une longue chaine). Le front React le garde
 * et l'envoie dans l'en-tete "Authorization: Bearer <token>" a chaque requete.
 */
class AuthController extends Controller
{
    public function inscription(Request $request)
    {
        $donnees = $request->validate([
            'nom' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:utilisateurs,email'],
            'mot_de_passe' => ['required', 'string', 'min:6'],
            'telephone' => ['nullable', 'string', 'max:20'],
            'adresse' => ['nullable', 'string', 'max:255'],
        ], [
            'nom.required' => 'Le nom est obligatoire.',
            'email.required' => "L'email est obligatoire.",
            'email.email' => "L'email n'est pas valide.",
            'email.unique' => 'Cet email est deja utilise.',
            'mot_de_passe.required' => 'Le mot de passe est obligatoire.',
            'mot_de_passe.min' => 'Le mot de passe doit contenir au moins 6 caracteres.',
        ]);

        $utilisateur = Utilisateur::create([
            'nom' => $donnees['nom'],
            'email' => $donnees['email'],
            // Le modele "hashe" automatiquement la valeur (casts mot_de_passe => hashed).
            'mot_de_passe' => $donnees['mot_de_passe'],
            'telephone' => $donnees['telephone'] ?? null,
            'adresse' => $donnees['adresse'] ?? null,
            'role' => 'client',
        ]);

        $token = $utilisateur->createToken('react')->plainTextToken;

        return response()->json([
            'utilisateur' => new UtilisateurResource($utilisateur),
            'token' => $token,
        ], 201);
    }

    public function connexion(Request $request)
    {
        $donnees = $request->validate([
            'email' => ['required', 'email'],
            'mot_de_passe' => ['required', 'string'],
        ], [
            'email.required' => "L'email est obligatoire.",
            'email.email' => "L'email n'est pas valide.",
            'mot_de_passe.required' => 'Le mot de passe est obligatoire.',
        ]);

        $utilisateur = Utilisateur::where('email', $donnees['email'])->first();

        if (! $utilisateur || ! Hash::check($donnees['mot_de_passe'], $utilisateur->mot_de_passe)) {
            return response()->json([
                'message' => 'Email ou mot de passe incorrect.',
            ], 422);
        }

        $token = $utilisateur->createToken('react')->plainTextToken;

        return response()->json([
            'utilisateur' => new UtilisateurResource($utilisateur),
            'token' => $token,
        ]);
    }

    public function moi(Request $request)
    {
        return new UtilisateurResource($request->user());
    }

    public function deconnexion(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Vous etes deconnecte.']);
    }
}
