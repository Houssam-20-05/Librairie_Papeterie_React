import { Link, useNavigate } from 'react-router-dom'
import BlocCompteAdmin from '../composants/BlocCompteAdmin.jsx'
import { usePanier } from '../contexts/PanierContext.jsx'
import { useAuth } from '../contexts/AuthContext.jsx'
import { prix } from '../utils/format.js'

// Panier du client : il vit dans le navigateur, rien n'est enregistre en base
// tant que la commande n'est pas validee.
export default function Panier() {
  const { articles, total, changerQuantite, retirer, vider } = usePanier()
  const { estConnecte, estAdmin } = useAuth()
  const navigate = useNavigate()

  // Un compte administrateur n'a pas de panier : on explique pourquoi.
  if (estAdmin) {
    return (
      <div className="panier">
        <h1>Mon panier</h1>
        <BlocCompteAdmin />
      </div>
    )
  }

  if (articles.length === 0) {
    return (
      <div className="panier-vide">
        <h1>Votre panier est vide</h1>
        <p>Ajoutez des articles depuis le catalogue pour commencer.</p>
        <Link to="/catalogue" className="bouton bouton--principal">
          Voir le catalogue
        </Link>
      </div>
    )
  }

  return (
    <div className="panier">
      <h1>Mon panier</h1>

      <div className="panier__grille">
        <div className="panier__liste">
          {articles.map((article) => (
            <div className="ligne-panier" key={article.produit_id}>
              <div className="ligne-panier__image">
                {article.image_url ? (
                  <img src={article.image_url} alt={article.titre} />
                ) : (
                  <span>{article.titre.charAt(0)}</span>
                )}
              </div>

              <div className="ligne-panier__infos">
                <Link to={`/produit/${article.produit_id}`} className="ligne-panier__titre">
                  {article.titre}
                </Link>
                <span className="ligne-panier__prix">{prix(article.prix)} l'unite</span>
              </div>

              <div className="quantite">
                <button type="button" onClick={() => changerQuantite(article.produit_id, article.quantite - 1)}>
                  -
                </button>
                <span>{article.quantite}</span>
                <button type="button" onClick={() => changerQuantite(article.produit_id, article.quantite + 1)}>
                  +
                </button>
              </div>

              <span className="ligne-panier__total">{prix(article.prix * article.quantite)}</span>

              <button
                type="button"
                className="bouton bouton--discret"
                onClick={() => retirer(article.produit_id)}
              >
                Retirer
              </button>
            </div>
          ))}

          <button type="button" className="bouton bouton--discret" onClick={vider}>
            Vider le panier
          </button>
        </div>

        <aside className="recapitulatif">
          <h2>Recapitulatif</h2>
          <div className="recapitulatif__ligne">
            <span>Sous-total</span>
            <span>{prix(total)}</span>
          </div>
          <div className="recapitulatif__ligne">
            <span>Livraison</span>
            <span>Offerte</span>
          </div>
          <div className="recapitulatif__ligne recapitulatif__ligne--total">
            <span>Total</span>
            <span>{prix(total)}</span>
          </div>

          <button
            type="button"
            className="bouton bouton--principal bouton--grand"
            onClick={() => navigate(estConnecte ? '/commande' : '/connexion')}
          >
            {estConnecte ? 'Passer la commande' : 'Se connecter pour commander'}
          </button>

          <p className="recapitulatif__note">
            Paiement a la livraison ou par virement. Aucun paiement en ligne.
          </p>
        </aside>
      </div>
    </div>
  )
}
