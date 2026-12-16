import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext.jsx'
import { usePanier } from '../contexts/PanierContext.jsx'
import VisuelProduit from './VisuelProduit.jsx'
import { prix } from '../utils/format.js'

// Une carte de produit dans le catalogue.
export default function CarteProduit({ produit }) {
  const { ajouter } = usePanier()
  const { estAdmin } = useAuth()
  const disponible = produit.stock > 0

  return (
    <article className="carte">
      <Link to={`/produit/${produit.id}`} className="carte__image">
        <VisuelProduit produit={produit} />
        {produit.categorie && <span className="carte__etiquette">{produit.categorie.nom}</span>}
      </Link>

      <div className="carte__corps">
        <h3 className="carte__titre">
          <Link to={`/produit/${produit.id}`}>{produit.titre}</Link>
        </h3>

        {produit.livre && <p className="carte__auteur">{produit.livre.auteur}</p>}

        <div className="carte__bas">
          <span className="carte__prix">{prix(produit.prix)}</span>

          {/* Un administrateur ne peut pas acheter : pas de bouton pour lui. */}
          {!estAdmin && (
            <button
              type="button"
              className="bouton bouton--petit"
              onClick={() => ajouter(produit)}
              disabled={!disponible}
            >
              {disponible ? 'Ajouter' : 'Epuise'}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
