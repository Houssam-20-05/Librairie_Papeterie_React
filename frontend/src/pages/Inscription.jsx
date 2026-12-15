import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Message from '../composants/Message.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'

// Page de creation de compte client.
export default function Inscription() {
  const { inscription } = useAuth()
  const navigate = useNavigate()

  const [formulaire, setFormulaire] = useState({
    nom: '',
    email: '',
    mot_de_passe: '',
    telephone: '',
    adresse: '',
  })
  const [erreur, setErreur] = useState('')
  const [details, setDetails] = useState({})
  const [envoi, setEnvoi] = useState(false)

  function changer(nom, valeur) {
    setFormulaire({ ...formulaire, [nom]: valeur })
  }

  async function valider(evenement) {
    evenement.preventDefault()
    setErreur('')
    setDetails({})
    setEnvoi(true)

    try {
      await inscription(formulaire)
      navigate('/')
    } catch (probleme) {
      setErreur(probleme.message)
      setDetails(probleme.erreurs || {})
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <div className="auth">
      <div className="auth__carte">
        <h1>Creer un compte</h1>
        <p className="auth__intro">Quelques informations et c'est parti.</p>

        <Message>{erreur}</Message>

        <form onSubmit={valider}>
          <label className="champ">
            <span>Nom complet</span>
            <input value={formulaire.nom} onChange={(e) => changer('nom', e.target.value)} required />
            {details.nom && <small className="champ__erreur">{details.nom[0]}</small>}
          </label>

          <label className="champ">
            <span>Email</span>
            <input
              type="email"
              value={formulaire.email}
              onChange={(e) => changer('email', e.target.value)}
              required
            />
            {details.email && <small className="champ__erreur">{details.email[0]}</small>}
          </label>

          <label className="champ">
            <span>Mot de passe (6 caracteres minimum)</span>
            <input
              type="password"
              value={formulaire.mot_de_passe}
              onChange={(e) => changer('mot_de_passe', e.target.value)}
              required
            />
            {details.mot_de_passe && <small className="champ__erreur">{details.mot_de_passe[0]}</small>}
          </label>

          <label className="champ">
            <span>Telephone (optionnel)</span>
            <input value={formulaire.telephone} onChange={(e) => changer('telephone', e.target.value)} />
          </label>

          <label className="champ">
            <span>Adresse (optionnel)</span>
            <input value={formulaire.adresse} onChange={(e) => changer('adresse', e.target.value)} />
          </label>

          <button type="submit" className="bouton bouton--principal bouton--grand" disabled={envoi}>
            {envoi ? 'Creation...' : 'Creer mon compte'}
          </button>
        </form>

        <p className="auth__pied">
          Deja inscrit ? <Link to="/connexion">Se connecter</Link>
        </p>
      </div>
    </div>
  )
}
