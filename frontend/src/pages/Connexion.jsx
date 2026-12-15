import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Message from '../composants/Message.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'

// Page de connexion.
export default function Connexion() {
  const { connexion } = useAuth()
  const navigate = useNavigate()
  const emplacement = useLocation()

  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [erreur, setErreur] = useState('')
  const [envoi, setEnvoi] = useState(false)

  async function valider(evenement) {
    evenement.preventDefault()
    setErreur('')
    setEnvoi(true)

    try {
      const utilisateur = await connexion(email, motDePasse)
      // On revient la ou le client voulait aller, sinon a l'accueil.
      const destination = emplacement.state?.depuis || (utilisateur.role === 'admin' ? '/admin' : '/')
      navigate(destination)
    } catch (probleme) {
      setErreur(probleme.message)
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="auth">
      <div className="auth__carte">
        <h1>Connexion</h1>
        <p className="auth__intro">Content de vous revoir.</p>

        <Message>{erreur}</Message>

        <form onSubmit={valider}>
          <label className="champ">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(evenement) => setEmail(evenement.target.value)}
              required
            />
          </label>

          <label className="champ">
            <span>Mot de passe</span>
            <input
              type="password"
              value={motDePasse}
              onChange={(evenement) => setMotDePasse(evenement.target.value)}
              required
            />
          </label>

          <button type="submit" className="bouton bouton--principal bouton--grand" disabled={envoi}>
            {envoi ? 'Connexion...' : 'Se connecter'}
          </button>
        </form>

        <p className="auth__pied">
          Pas encore de compte ? <Link to="/inscription">Creer un compte</Link>
        </p>
      </div>
    </div>
  )
}
