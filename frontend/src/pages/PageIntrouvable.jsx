import { Link } from 'react-router-dom'

// Page affichee quand l'adresse demandee n'existe pas.
export default function PageIntrouvable() {
  return (
    <div className="panier-vide">
      <h1>Page introuvable</h1>
      <p>Cette adresse n'existe pas ou n'existe plus.</p>
      <Link to="/" className="bouton bouton--principal">
        Retour a l'accueil
      </Link>
    </div>
  )
}
