import { createContext, useContext, useEffect, useState } from 'react'
import { requete } from '../api.js'

// Ce contexte retient l'utilisateur connecte et son token.
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // On relit le token et l'utilisateur dans le localStorage au demarrage.
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [utilisateur, setUtilisateur] = useState(() => {
    const sauvegarde = localStorage.getItem('utilisateur')
    return sauvegarde ? JSON.parse(sauvegarde) : null
  })

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token)
    } else {
      localStorage.removeItem('token')
    }
  }, [token])

  useEffect(() => {
    if (utilisateur) {
      localStorage.setItem('utilisateur', JSON.stringify(utilisateur))
    } else {
      localStorage.removeItem('utilisateur')
    }
  }, [utilisateur])

  async function connexion(email, motDePasse) {
    const donnees = await requete('/connexion', {
      methode: 'POST',
      corps: { email, mot_de_passe: motDePasse },
    })
    setToken(donnees.token)
    setUtilisateur(donnees.utilisateur)
    return donnees.utilisateur
  }

  async function inscription(infos) {
    const donnees = await requete('/inscription', { methode: 'POST', corps: infos })
    setToken(donnees.token)
    setUtilisateur(donnees.utilisateur)
    return donnees.utilisateur
  }

  async function deconnexion() {
    try {
      await requete('/deconnexion', { methode: 'POST', token })
    } catch {
      // Si le serveur ne repond pas, on deconnecte quand meme le navigateur.
    }
    setToken(null)
    setUtilisateur(null)
  }

  const valeur = {
    token,
    utilisateur,
    estConnecte: Boolean(token),
    estAdmin: utilisateur?.role === 'admin',
    connexion,
    inscription,
    deconnexion,
  }

  return <AuthContext.Provider value={valeur}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
