import { Link } from 'react-router-dom'

// Encadre affiche quand un compte administrateur arrive sur une page reservee
// aux clients (achat, panier, commandes). Un compte admin sert a gerer la
// boutique : on explique pourquoi, avec un lien vers l'administration.
// Le texte est modifiable pour chaque page (voir les proprietes titre et texte).
export default function BlocCompteAdmin({
  titre = 'Un compte administrateur ne peut pas commander',
  texte = "Ce compte sert a gerer la boutique : produits, categories et commandes des clients. Pour acheter, deconnectez-vous puis connectez-vous avec un compte client.",
}) {
  return (
    <div className="bloc-admin">
      <p className="bloc-admin__titre">{titre}</p>
      <p className="bloc-admin__texte">{texte}</p>
      <div className="bloc-admin__actions">
        <Link to="/admin" className="bouton bouton--contour bouton--petit">
          Aller a l'administration
        </Link>
        <Link to="/catalogue" className="bouton bouton--discret">
          Continuer la visite
        </Link>
      </div>
    </div>
  )
}
