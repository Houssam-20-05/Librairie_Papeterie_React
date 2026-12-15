import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import { usePanier } from '../contexts/PanierContext.jsx'
import { BoutonModeSombre } from '../mode-sombre'

// Bandeau du haut : logo, menu, panier et compte.
export default function Entete() {
  const { estConnecte, estAdmin, utilisateur, deconnexion } = useAuth()
  const { nombreArticles } = usePanier()
  const navigate = useNavigate()

  async function seDeconnecter() {
    await deconnexion()
    navigate('/')
  }

  return (
    <header className="entete">
      <div className="entete__barre">
        <Link to="/" className="logo">
          <span className="logo__marque" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15.5H6.5A2.5 2.5 0 0 0 4 21z" />
              <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H19" />
            </svg>
          </span>
          <span className="logo__texte">
            Librairie <em>&</em> Papeterie
          </span>
        </Link>

        <nav className="menu">
          <NavLink to="/" end>
            Accueil
          </NavLink>
          <NavLink to="/catalogue">Catalogue</NavLink>
          {estConnecte && <NavLink to="/mes-commandes">Mes commandes</NavLink>}
          {estAdmin && <NavLink to="/admin">Administration</NavLink>}
        </nav>

        <div className="entete__actions">
          {estConnecte ? (
            <div className="compte">
              <span className="compte__nom">Bonjour {utilisateur?.nom?.split(' ')[0]}</span>
              <button type="button" className="bouton bouton--discret" onClick={seDeconnecter}>
                Deconnexion
              </button>
            </div>
          ) : (
            <div className="compte">
              <Link to="/connexion" className="bouton bouton--discret">
                Connexion
              </Link>
              <Link to="/inscription" className="bouton bouton--contour">
                Creer un compte
              </Link>
            </div>
          )}

          {/* Bouton clair / sombre (voir src/mode-sombre) */}
          <BoutonModeSombre />

          <Link to="/panier" className="panier-lien" aria-label="Voir le panier">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M6 7h12l-1.2 12.2a1.8 1.8 0 0 1-1.8 1.6H9a1.8 1.8 0 0 1-1.8-1.6z" />
              <path d="M9 7a3 3 0 0 1 6 0" />
            </svg>
            {nombreArticles > 0 && <span className="panier-lien__badge">{nombreArticles}</span>}
          </Link>
        </div>
      </div>
    </header>
  )
}
