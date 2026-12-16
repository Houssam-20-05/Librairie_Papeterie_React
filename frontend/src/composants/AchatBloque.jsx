import { Link } from 'react-router-dom'

// Message affiche a la place des boutons d'achat quand c'est un compte
// administrateur qui est connecte. Un compte admin sert a gerer la boutique,
// il ne peut pas passer commande (le serveur le refuse aussi).
export default function AchatBloque() {
  return (
    <div className="achat-bloque">
      <p className="achat-bloque__titre">Un compte administrateur ne peut pas commander</p>
      <p className="achat-bloque__texte">
        Ce compte sert a gerer la boutique : produits, categories et commandes des
        clients. Pour acheter, deconnectez-vous puis connectez-vous avec un compte
        client.
      </p>
      <div className="achat-bloque__actions">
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
