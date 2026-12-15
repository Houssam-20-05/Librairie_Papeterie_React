// Petite aide pour parler a l'API Laravel.
// Toutes les requetes du site passent par la fonction "requete".

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

export async function requete(chemin, options = {}) {
  const { methode = 'GET', corps = null, token = null, formulaire = null } = options

  const entetes = { Accept: 'application/json' }
  if (token) {
    entetes.Authorization = `Bearer ${token}`
  }

  let body
  if (formulaire) {
    // Envoi d'un fichier (image) : on laisse le navigateur construire le formulaire.
    body = formulaire
  } else if (corps) {
    entetes['Content-Type'] = 'application/json'
    body = JSON.stringify(corps)
  }

  const reponse = await fetch(`${API_URL}${chemin}`, { method: methode, headers: entetes, body })

  let donnees = null
  try {
    donnees = await reponse.json()
  } catch {
    donnees = null
  }

  if (!reponse.ok) {
    const erreur = new Error(donnees?.message || 'Une erreur est survenue.')
    erreur.status = reponse.status
    erreur.erreurs = donnees?.errors || null
    throw erreur
  }

  return donnees
}

// Adresse complete d'une image produit (ou null s'il n'y en a pas).
export function urlImage(imageUrl) {
  if (!imageUrl) return null
  return imageUrl
}
