import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'

// Pied de page du site.
export default function PiedDePage() {
  const { estAdmin } = useAuth()

  return (
    <footer className="pied">
      <div className="pied__grille">
        <div>
          <h3 className="pied__titre">Librairie &amp; Papeterie</h3>
          <p className="pied__texte">
            Livres, cahiers et fournitures scolaires, choisis avec soin pour les eleves,
            les enseignants et les curieux.
          </p>
        </div>

        <div>
          <h3 className="pied__titre">La boutique</h3>
          <ul className="pied__liste">
            <li>
              <Link to="/catalogue">Catalogue</Link>
            </li>

            {/* Un administrateur ne doit trouver aucun chemin vers l'achat :
                son espace, c'est l'administration. */}
            {estAdmin ? (
              <li>
                <Link to="/admin">Administration</Link>
              </li>
            ) : (
              <>
                <li>
                  <Link to="/panier">Panier</Link>
                </li>
                <li>
                  <Link to="/mes-commandes">Mes commandes</Link>
                </li>
              </>
            )}
          </ul>
        </div>

        <div>
          <h3 className="pied__titre">Nous trouver</h3>
          <ul className="pied__liste">
            <li>Marrakech, Maroc</li>
            <li>Du lundi au samedi, 9h - 19h</li>
            <li>contact@librairie-papeterie.ma</li>
          </ul>
        </div>
      </div>

      <p className="pied__bas">Projet scolaire - EMSI Marrakech</p>
    </footer>
  )
}
